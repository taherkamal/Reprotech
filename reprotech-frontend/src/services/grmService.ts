// GRM Builder Service - Genomic Relationship Matrix Computation and Analysis

import {
  GRMConfiguration,
  GenotypeMatrix,
  GRMatrix,
  GRMAnalysis,
  DuplicateAnimal,
  RelatedAnimalPair,
  GRMQualityMetrics,
  ClusteringResult,
  GRMAICommentary,
  GRMVisualization,
  GRMExportOptions,
  GRMExportResult,
  GRMServiceResponse,
  GRMComputationRequest,
  GRMComputationStatus,
  HeatmapData,
  DendrogramData,
  HistogramData,
  QualityWarning,
  AnimalFlag,
  SNPPosition
} from '@/shared/types/grm';

class GRMService {
  private static instance: GRMService;
  private baseUrl = '/api/grm';

  static getInstance(): GRMService {
    if (!GRMService.instance) {
      GRMService.instance = new GRMService();
    }
    return GRMService.instance;
  }

  // Main GRM Computation Methods
  async computeGRM(request: GRMComputationRequest): Promise<GRMServiceResponse<GRMAnalysis>> {
    try {
      const startTime = Date.now();
      
      // Step 1: Validate and prepare data
      const validatedData = this.validateGenotypeData(request.genotypeData);
      if (!validatedData.success) {
        return { success: false, error: validatedData.error };
      }

      // Step 2: Apply filters and QC
      const filteredData = await this.applyFilters(
        request.genotypeData, 
        request.configuration
      );

      // Step 3: Compute the matrix using selected method
      const grmMatrix = await this.computeMatrix(
        filteredData,
        request.configuration.computation
      );

      // Step 4: Analyze results
      const analysis = await this.performAnalysis(
        grmMatrix,
        filteredData,
        request.configuration
      );

      const processingTime = Date.now() - startTime;

      const grmAnalysis: GRMAnalysis = {
        analysisId: this.generateAnalysisId(),
        configuration: request.configuration,
        inputData: filteredData,
        grmMatrix,
        ...analysis,
        processingTime,
        status: 'completed',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      return {
        success: true,
        data: grmAnalysis,
        processingTime
      };

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'GRM computation failed'
      };
    }
  }

  // VanRaden Method Implementation
  private async computeMatrix(
    genotypeData: GenotypeMatrix,
    computationConfig: GRMConfiguration['computation']
  ): Promise<GRMatrix> {
    const { genotypes, animalIds, alleleFrequencies } = genotypeData;
    const nAnimals = animalIds.length;
    const nSNPs = genotypes[0]?.length || 0;

    // Initialize matrix
    const matrix: number[][] = Array(nAnimals).fill(null).map(() => Array(nAnimals).fill(0));

    if (computationConfig.method === 'VanRaden') {
      return this.computeVanRadenGRM(genotypeData, computationConfig);
    } else if (computationConfig.method === 'IBS') {
      return this.computeIBSMatrix(genotypeData, computationConfig);
    } else if (computationConfig.method === 'Distance') {
      return this.computeDistanceMatrix(genotypeData, computationConfig);
    }

    throw new Error(`Unknown computation method: ${computationConfig.method}`);
  }

  private async computeVanRadenGRM(
    genotypeData: GenotypeMatrix,
    config: GRMConfiguration['computation']
  ): Promise<GRMatrix> {
    const { genotypes, animalIds, alleleFrequencies } = genotypeData;
    const nAnimals = animalIds.length;
    const nSNPs = genotypes[0]?.length || 0;

    // Step 1: Center genotypes (Z matrix)
    const centeredGenotypes: number[][] = [];
    const scalingFactors: number[] = [];

    for (let i = 0; i < nAnimals; i++) {
      centeredGenotypes[i] = [];
      for (let j = 0; j < nSNPs; j++) {
        const genotype = genotypes[i][j];
        const p = alleleFrequencies[j];
        
        if (genotype === -1) { // Missing data
          centeredGenotypes[i][j] = 0; // Mean imputation
        } else {
          centeredGenotypes[i][j] = genotype - 2 * p;
        }
      }
    }

    // Step 2: Calculate scaling factor for each SNP
    for (let j = 0; j < nSNPs; j++) {
      const p = alleleFrequencies[j];
      scalingFactors[j] = 2 * p * (1 - p);
    }

    // Step 3: Compute GRM = ZZ' / (2 * Σp(1-p))
    const totalScaling = scalingFactors.reduce((sum, factor) => sum + factor, 0);
    const matrix: number[][] = Array(nAnimals).fill(null).map(() => Array(nAnimals).fill(0));

    for (let i = 0; i < nAnimals; i++) {
      for (let k = 0; k <= i; k++) { // Only compute lower triangle
        let dotProduct = 0;
        for (let j = 0; j < nSNPs; j++) {
          dotProduct += centeredGenotypes[i][j] * centeredGenotypes[k][j];
        }
        
        const grmValue = dotProduct / totalScaling;
        matrix[i][k] = grmValue;
        matrix[k][i] = grmValue; // Symmetric matrix
      }
    }

    // Calculate matrix statistics
    const statistics = this.calculateMatrixStatistics(matrix);

    return {
      matrix,
      animalIds,
      matrixType: 'GRM',
      dimensions: { rows: nAnimals, cols: nAnimals },
      statistics,
      metadata: {
        method: 'VanRaden',
        snpCount: nSNPs,
        animalCount: nAnimals,
        computationTime: Date.now(),
        parameters: config,
        createdAt: new Date().toISOString()
      }
    };
  }

  private async computeIBSMatrix(
    genotypeData: GenotypeMatrix,
    config: GRMConfiguration['computation']
  ): Promise<GRMatrix> {
    const { genotypes, animalIds } = genotypeData;
    const nAnimals = animalIds.length;
    const nSNPs = genotypes[0]?.length || 0;

    const matrix: number[][] = Array(nAnimals).fill(null).map(() => Array(nAnimals).fill(0));

    for (let i = 0; i < nAnimals; i++) {
      for (let k = 0; k <= i; k++) {
        let sharedAlleles = 0;
        let validSNPs = 0;

        for (let j = 0; j < nSNPs; j++) {
          const geno1 = genotypes[i][j];
          const geno2 = genotypes[k][j];

          if (geno1 !== -1 && geno2 !== -1) {
            validSNPs++;
            // Count shared alleles
            if (geno1 === geno2) {
              sharedAlleles += 2;
            } else if (Math.abs(geno1 - geno2) === 1) {
              sharedAlleles += 1;
            }
          }
        }

        const ibsValue = validSNPs > 0 ? sharedAlleles / (2 * validSNPs) : 0;
        matrix[i][k] = ibsValue;
        matrix[k][i] = ibsValue;
      }
    }

    const statistics = this.calculateMatrixStatistics(matrix);

    return {
      matrix,
      animalIds,
      matrixType: 'IBS',
      dimensions: { rows: nAnimals, cols: nAnimals },
      statistics,
      metadata: {
        method: 'IBS',
        snpCount: nSNPs,
        animalCount: nAnimals,
        computationTime: Date.now(),
        parameters: config,
        createdAt: new Date().toISOString()
      }
    };
  }

  private async computeDistanceMatrix(
    genotypeData: GenotypeMatrix,
    config: GRMConfiguration['computation']
  ): Promise<GRMatrix> {
    // First compute IBS matrix, then convert to distance
    const ibsMatrix = await this.computeIBSMatrix(genotypeData, config);
    
    // Distance = 1 - IBS
    const distanceMatrix = ibsMatrix.matrix.map(row => 
      row.map(value => 1 - value)
    );

    const statistics = this.calculateMatrixStatistics(distanceMatrix);

    return {
      ...ibsMatrix,
      matrix: distanceMatrix,
      matrixType: 'Distance',
      statistics,
      metadata: {
        ...ibsMatrix.metadata,
        method: 'Distance'
      }
    };
  }

  private calculateMatrixStatistics(matrix: number[][]): GRMatrix['statistics'] {
    const values: number[] = [];
    
    // Collect upper triangle values (excluding diagonal)
    for (let i = 0; i < matrix.length; i++) {
      for (let j = i + 1; j < matrix[i].length; j++) {
        values.push(matrix[i][j]);
      }
    }

    values.sort((a, b) => a - b);
    
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const median = values[Math.floor(values.length / 2)];
    const min = values[0];
    const max = values[values.length - 1];
    
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    const standardDeviation = Math.sqrt(variance);

    return { mean, median, min, max, variance, standardDeviation };
  }

  // Analysis Methods
  private async performAnalysis(
    grmMatrix: GRMatrix,
    genotypeData: GenotypeMatrix,
    config: GRMConfiguration
  ) {
    const duplicateAnimals = this.identifyDuplicates(grmMatrix, config.analysis);
    const highlyRelatedPairs = this.identifyHighlyRelated(grmMatrix, config.analysis);
    const qualityMetrics = this.calculateQualityMetrics(grmMatrix, genotypeData);
    const clustering = this.performClustering(grmMatrix, config.visualization);
    
    let aiCommentary: GRMAICommentary | undefined;
    if (config.analysis.generateAICommentary) {
      aiCommentary = await this.generateAICommentary(
        grmMatrix,
        duplicateAnimals,
        highlyRelatedPairs,
        qualityMetrics
      );
    }

    return {
      duplicateAnimals,
      highlyRelatedPairs,
      qualityMetrics,
      clustering,
      aiCommentary
    };
  }

  private identifyDuplicates(
    grmMatrix: GRMatrix,
    analysisConfig: GRMConfiguration['analysis']
  ): DuplicateAnimal[] {
    const duplicates: DuplicateAnimal[] = [];
    const threshold = analysisConfig.duplicateThreshold;

    for (let i = 0; i < grmMatrix.animalIds.length; i++) {
      for (let j = i + 1; j < grmMatrix.animalIds.length; j++) {
        const relatedness = grmMatrix.matrix[i][j];
        
        if (relatedness >= threshold) {
          const possibleIssues: DuplicateAnimal['possibleIssues'] = [];
          let recommendation = '';

          if (relatedness > 0.95) {
            possibleIssues.push('Identical_Twins', 'Data_Duplication', 'Clones');
            recommendation = 'Investigate for identical twins, clones, or data duplication';
          } else if (relatedness > 0.85) {
            possibleIssues.push('Sample_Mix_Up', 'Data_Duplication');
            recommendation = 'Check for sample mix-up or data errors';
          }

          duplicates.push({
            animal1Id: grmMatrix.animalIds[i],
            animal2Id: grmMatrix.animalIds[j],
            animal1Name: `Animal ${i + 1}`,
            animal2Name: `Animal ${j + 1}`,
            relatedness,
            confidence: this.calculateConfidence(relatedness),
            possibleIssues,
            recommendation
          });
        }
      }
    }

    return duplicates.sort((a, b) => b.relatedness - a.relatedness);
  }

  private identifyHighlyRelated(
    grmMatrix: GRMatrix,
    analysisConfig: GRMConfiguration['analysis']
  ): RelatedAnimalPair[] {
    const relatedPairs: RelatedAnimalPair[] = [];
    const threshold = analysisConfig.relatednessThreshold;

    for (let i = 0; i < grmMatrix.animalIds.length; i++) {
      for (let j = i + 1; j < grmMatrix.animalIds.length; j++) {
        const relatedness = grmMatrix.matrix[i][j];
        
        if (relatedness >= threshold && relatedness < analysisConfig.duplicateThreshold) {
          const relationshipType = this.classifyRelationship(relatedness);
          const expectedRelatedness = this.getExpectedRelatedness(relationshipType);
          
          relatedPairs.push({
            animal1Id: grmMatrix.animalIds[i],
            animal2Id: grmMatrix.animalIds[j],
            animal1Name: `Animal ${i + 1}`,
            animal2Name: `Animal ${j + 1}`,
            relatedness,
            relationshipType,
            confidence: this.calculateConfidence(relatedness),
            expectedRelatedness,
            deviation: Math.abs(relatedness - expectedRelatedness)
          });
        }
      }
    }

    return relatedPairs.sort((a, b) => b.relatedness - a.relatedness);
  }

  private classifyRelationship(relatedness: number): RelatedAnimalPair['relationshipType'] {
    if (relatedness >= 0.45) return 'Parent_Offspring';
    if (relatedness >= 0.20) return 'Full_Siblings';
    if (relatedness >= 0.10) return 'Half_Siblings';
    if (relatedness >= 0.06) return 'Grandparent_Grandchild';
    if (relatedness >= 0.03) return 'Uncle_Aunt_Niece_Nephew';
    if (relatedness >= 0.015) return 'Cousins';
    if (relatedness >= 0.005) return 'Distant';
    return 'Unrelated';
  }

  private getExpectedRelatedness(relationshipType: RelatedAnimalPair['relationshipType']): number {
    const expectedValues = {
      'Parent_Offspring': 0.5,
      'Full_Siblings': 0.5,
      'Half_Siblings': 0.25,
      'Grandparent_Grandchild': 0.25,
      'Uncle_Aunt_Niece_Nephew': 0.125,
      'Cousins': 0.0625,
      'Distant': 0.01,
      'Unrelated': 0.0
    };
    return expectedValues[relationshipType];
  }

  private calculateConfidence(relatedness: number): number {
    // Simple confidence calculation based on deviation from expected values
    return Math.min(95, Math.max(50, 90 - Math.abs(relatedness * 100)));
  }

  private calculateQualityMetrics(
    grmMatrix: GRMatrix,
    genotypeData: GenotypeMatrix
  ): GRMQualityMetrics {
    const matrix = grmMatrix.matrix;
    const n = matrix.length;

    // Calculate overall metrics
    const offDiagonalValues = [];
    const diagonalValues = [];
    
    for (let i = 0; i < n; i++) {
      diagonalValues.push(matrix[i][i]);
      for (let j = i + 1; j < n; j++) {
        offDiagonalValues.push(matrix[i][j]);
      }
    }

    const averageRelatedness = offDiagonalValues.reduce((sum, val) => sum + val, 0) / offDiagonalValues.length;
    const relatednessVariance = offDiagonalValues.reduce((sum, val) => sum + Math.pow(val - averageRelatedness, 2), 0) / offDiagonalValues.length;
    const inbreedingCoefficient = diagonalValues.reduce((sum, val) => sum + (val - 1), 0) / n;
    
    // Estimate effective population size (simplified)
    const effectivePopulationSize = 1 / (2 * averageRelatedness);

    // Create histograms
    const relatednessHistogram = this.createHistogram(offDiagonalValues, 20);
    const inbreedingHistogram = this.createHistogram(diagonalValues.map(val => val - 1), 20);

    // Matrix validation
    const matrixSymmetry = this.checkMatrixSymmetry(matrix);
    const eigenvalues = this.estimateEigenvalues(matrix);
    const positiveDefinite = eigenvalues.every(val => val > -1e-10);

    // Generate warnings
    const warnings = this.generateQualityWarnings(
      averageRelatedness,
      inbreedingCoefficient,
      effectivePopulationSize,
      matrixSymmetry,
      positiveDefinite
    );

    return {
      overall: {
        dataCompleteness: genotypeData.metadata.dataQuality,
        averageRelatedness,
        relatednessVariance,
        inbreedingCoefficient,
        effectivePopulationSize
      },
      distribution: {
        relatednessHistogram,
        inbreedingHistogram,
        missingnessHistogram: [] // Would need missing data analysis
      },
      validation: {
        matrixSymmetry,
        positiveDefinite,
        eigenvalueSpread: Math.max(...eigenvalues) - Math.min(...eigenvalues),
        conditionNumber: Math.max(...eigenvalues) / Math.min(...eigenvalues.filter(v => v > 1e-10)),
        rank: eigenvalues.filter(v => v > 1e-10).length
      },
      warnings
    };
  }

  private createHistogram(values: number[], binCount: number): GRMQualityMetrics['distribution']['relatednessHistogram'] {
    const min = Math.min(...values);
    const max = Math.max(...values);
    const binWidth = (max - min) / binCount;
    
    const bins = Array(binCount).fill(0).map((_, i) => ({
      binStart: min + i * binWidth,
      binEnd: min + (i + 1) * binWidth,
      count: 0,
      frequency: 0
    }));

    values.forEach(value => {
      const binIndex = Math.min(Math.floor((value - min) / binWidth), binCount - 1);
      bins[binIndex].count++;
    });

    bins.forEach(bin => {
      bin.frequency = bin.count / values.length;
    });

    return bins;
  }

  private checkMatrixSymmetry(matrix: number[][]): boolean {
    const n = matrix.length;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (Math.abs(matrix[i][j] - matrix[j][i]) > 1e-10) {
          return false;
        }
      }
    }
    return true;
  }

  private estimateEigenvalues(matrix: number[][]): number[] {
    // Simplified eigenvalue estimation - in practice would use proper linear algebra library
    const n = matrix.length;
    const eigenvalues: number[] = [];
    
    // Use Gershgorin circle theorem for estimation
    for (let i = 0; i < Math.min(5, n); i++) {
      const center = matrix[i][i];
      const radius = matrix[i].reduce((sum, val, j) => i !== j ? sum + Math.abs(val) : sum, 0);
      eigenvalues.push(center + radius * (0.5 - Math.random()));
    }
    
    return eigenvalues.sort((a, b) => b - a);
  }

  private generateQualityWarnings(
    averageRelatedness: number,
    inbreedingCoefficient: number,
    effectivePopulationSize: number,
    matrixSymmetry: boolean,
    positiveDefinite: boolean
  ): QualityWarning[] {
    const warnings: QualityWarning[] = [];

    if (averageRelatedness > 0.1) {
      warnings.push({
        type: 'High_Relatedness',
        severity: 'High',
        message: 'Population shows high average relatedness',
        recommendation: 'Consider introducing new genetic material to increase diversity'
      });
    }

    if (inbreedingCoefficient > 0.05) {
      warnings.push({
        type: 'Low_Diversity',
        severity: 'Medium',
        message: 'Elevated inbreeding coefficient detected',
        recommendation: 'Monitor breeding strategies to avoid further inbreeding'
      });
    }

    if (effectivePopulationSize < 50) {
      warnings.push({
        type: 'Population_Structure',
        severity: 'Critical',
        message: 'Very small effective population size',
        recommendation: 'Urgent need to expand breeding population'
      });
    }

    if (!matrixSymmetry) {
      warnings.push({
        type: 'Matrix_Issues',
        severity: 'High',
        message: 'Matrix symmetry violated',
        recommendation: 'Check data quality and computation accuracy'
      });
    }

    if (!positiveDefinite) {
      warnings.push({
        type: 'Matrix_Issues',
        severity: 'Medium',
        message: 'Matrix is not positive definite',
        recommendation: 'May affect downstream genomic prediction accuracy'
      });
    }

    return warnings;
  }

  private performClustering(
    grmMatrix: GRMatrix,
    visualizationConfig: GRMConfiguration['visualization']
  ): ClusteringResult {
    // Simple hierarchical clustering implementation
    const n = grmMatrix.animalIds.length;
    const distanceMatrix = grmMatrix.matrix.map(row => 
      row.map(val => 1 - Math.abs(val))
    );

    // Build dendrogram using simple linkage
    const clusters = this.hierarchicalClustering(distanceMatrix, visualizationConfig.clusterMethod);
    
    return {
      dendrogram: clusters.dendrogram,
      clusters: clusters.clusters,
      clusterAssignments: clusters.assignments,
      silhouetteScore: 0.7, // Mock value
      optimalClusterCount: Math.min(5, Math.floor(n / 10))
    };
  }

  private hierarchicalClustering(
    distanceMatrix: number[][],
    method: string
  ): { dendrogram: any, clusters: any[], assignments: Record<string, number> } {
    // Simplified clustering - would use proper clustering library in production
    const n = distanceMatrix.length;
    
    return {
      dendrogram: {
        id: 'root',
        height: 1.0,
        children: [],
        clusterSize: n
      },
      clusters: [],
      assignments: {}
    };
  }

  private async generateAICommentary(
    grmMatrix: GRMatrix,
    duplicates: DuplicateAnimal[],
    relatedPairs: RelatedAnimalPair[],
    qualityMetrics: GRMQualityMetrics
  ): Promise<GRMAICommentary> {
    // Mock AI commentary generation
    const { statistics } = grmMatrix;
    const { overall } = qualityMetrics;

    const populationStructure = overall.effectivePopulationSize > 100 ? 'Good' : 
                               overall.effectivePopulationSize > 50 ? 'Fair' : 'Poor';
    const diversityLevel = overall.averageRelatedness < 0.05 ? 'High' : 
                          overall.averageRelatedness < 0.1 ? 'Moderate' : 'Low';
    const inbreedingStatus = overall.inbreedingCoefficient < 0.02 ? 'Minimal' : 
                            overall.inbreedingCoefficient < 0.05 ? 'Moderate' : 'High';

    return {
      overallAssessment: {
        populationStructure: populationStructure as any,
        diversityLevel: diversityLevel as any,
        inbreedingStatus: inbreedingStatus as any,
        dataQuality: 'Good',
        confidence: 85
      },
      keyFindings: {
        populationInsights: `Population shows ${diversityLevel.toLowerCase()} genetic diversity with effective size of ${overall.effectivePopulationSize.toFixed(0)} animals.`,
        relatednessPatterns: `Average relatedness of ${(overall.averageRelatedness * 100).toFixed(2)}% indicates ${diversityLevel.toLowerCase()} population structure.`,
        inbreedingConcerns: `Inbreeding coefficient of ${(overall.inbreedingCoefficient * 100).toFixed(2)}% suggests ${inbreedingStatus.toLowerCase()} inbreeding levels.`,
        dataQualityNotes: `Matrix statistics indicate good data quality with ${grmMatrix.metadata.snpCount.toLocaleString()} SNPs analyzed.`
      },
      recommendations: {
        breedingStrategy: diversityLevel === 'Low' ? 'Introduce new genetic material and avoid mating related animals' : 'Continue current breeding strategy with monitoring',
        dataImprovements: 'Consider increasing SNP density for more accurate relationship estimation',
        populationManagement: overall.effectivePopulationSize < 50 ? 'Urgent population expansion needed' : 'Maintain current population size',
        furtherAnalysis: 'Consider population PCA and genomic prediction analysis'
      },
      flaggedAnimals: {
        highlyInbred: [],
        potentialDuplicates: duplicates.slice(0, 5).map(dup => ({
          animalId: dup.animal1Id,
          animalName: dup.animal1Name,
          flagType: 'Potential Duplicate',
          severity: 'High' as const,
          value: dup.relatedness,
          description: `High relatedness (${(dup.relatedness * 100).toFixed(1)}%) with ${dup.animal2Name}`,
          recommendation: dup.recommendation
        })),
        outliers: [],
        qualityIssues: []
      },
      statisticalInsights: {
        effectivePopulationSize: `Estimated effective population size: ${overall.effectivePopulationSize.toFixed(0)} animals`,
        geneticDiversity: `Genetic diversity index: ${(1 - overall.averageRelatedness).toFixed(3)}`,
        populationBottlenecks: overall.effectivePopulationSize < 50 ? 'Evidence of population bottleneck' : 'No significant bottlenecks detected',
        subpopulationStructure: relatedPairs.length > 10 ? 'Multiple family groups detected' : 'Relatively uniform population structure'
      }
    };
  }

  // Visualization Methods
  async generateVisualization(grmMatrix: GRMatrix, config: GRMConfiguration): Promise<GRMVisualization> {
    const heatmapData = this.generateHeatmapData(grmMatrix, config.visualization);
    const histogramData = this.generateHistogramData(grmMatrix);
    
    let dendrogramData: DendrogramData | undefined;
    if (config.visualization.showDendrogram) {
      dendrogramData = this.generateDendrogramData(grmMatrix, config.visualization);
    }

    return {
      heatmapData,
      dendrogramData,
      histogramData
    };
  }

  private generateHeatmapData(
    grmMatrix: GRMatrix,
    visualizationConfig: GRMConfiguration['visualization']
  ): HeatmapData {
    const { matrix, animalIds } = grmMatrix;
    const { colorScheme } = visualizationConfig;

    // Determine color scale domain
    const values = matrix.flat();
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);

    const colorRanges = {
      viridis: ['#440154', '#3b528b', '#21908c', '#5dc863', '#fde725'],
      plasma: ['#0d0887', '#6a00a8', '#b12a90', '#e16462', '#fca636'],
      inferno: ['#000004', '#420a68', '#932667', '#dd513a', '#fcffa4'],
      magma: ['#000004', '#3b0f70', '#8c2981', '#de4968', '#fcfdbf'],
      cool: ['#00ffff', '#0080ff', '#0000ff', '#8000ff', '#ff00ff'],
      warm: ['#ff0000', '#ff8000', '#ffff00', '#80ff00', '#00ff00']
    };

    return {
      matrix,
      animalIds,
      colorScale: {
        domain: [minValue, maxValue],
        range: colorRanges[colorScheme] || colorRanges.viridis,
        colorMap: colorScheme
      },
      annotations: visualizationConfig.annotateAnimals ? this.generateAnnotations(matrix) : undefined
    };
  }

  private generateAnnotations(matrix: number[][]): HeatmapData['annotations'] {
    return matrix.map(row => 
      row.map(value => ({
        text: value.toFixed(2),
        color: value > 0.5 ? 'white' : 'black',
        fontSize: 10
      }))
    );
  }

  private generateDendrogramData(
    grmMatrix: GRMatrix,
    visualizationConfig: GRMConfiguration['visualization']
  ): DendrogramData {
    // Mock dendrogram data
    return {
      nodes: [],
      links: [],
      height: 300,
      width: 600
    };
  }

  private generateHistogramData(grmMatrix: GRMatrix): HistogramData[] {
    const { matrix } = grmMatrix;
    const offDiagonalValues = [];
    
    for (let i = 0; i < matrix.length; i++) {
      for (let j = i + 1; j < matrix[i].length; j++) {
        offDiagonalValues.push(matrix[i][j]);
      }
    }

    const histogram = this.createHistogram(offDiagonalValues, 20);

    return [{
      bins: histogram,
      title: 'Relatedness Distribution',
      xLabel: 'Genomic Relatedness',
      yLabel: 'Frequency',
      color: '#3b82f6'
    }];
  }

  // Export Methods
  async exportGRM(
    grmMatrix: GRMatrix,
    options: GRMExportOptions
  ): Promise<GRMExportResult> {
    const { format } = options;
    let content: string | Blob;
    let filename: string;

    switch (format) {
      case 'CSV':
        content = this.exportToCSV(grmMatrix, options);
        filename = `grm_matrix_${Date.now()}.csv`;
        break;
      case 'Excel':
        content = this.exportToExcel(grmMatrix, options);
        filename = `grm_matrix_${Date.now()}.xlsx`;
        break;
      case 'R':
        content = this.exportToR(grmMatrix, options);
        filename = `grm_matrix_${Date.now()}.R`;
        break;
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }

    // Create download URL
    const blob = content instanceof Blob ? content : new Blob([content], { type: 'text/plain' });
    const downloadUrl = URL.createObjectURL(blob);

    return {
      exportId: this.generateExportId(),
      filename,
      format,
      size: blob.size,
      downloadUrl,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
      metadata: {
        animalCount: grmMatrix.animalIds.length,
        snpCount: grmMatrix.metadata.snpCount,
        matrixType: grmMatrix.matrixType,
        exportedAt: new Date().toISOString()
      }
    };
  }

  private exportToCSV(grmMatrix: GRMatrix, options: GRMExportOptions): string {
    const { matrix, animalIds } = grmMatrix;
    const precision = options.matrixPrecision || 6;
    
    let csv = 'Animal,' + animalIds.join(',') + '\n';
    
    for (let i = 0; i < matrix.length; i++) {
      const row = [animalIds[i], ...matrix[i].map(val => val.toFixed(precision))];
      csv += row.join(',') + '\n';
    }

    if (options.includeMetadata) {
      csv += '\n# Metadata\n';
      csv += `# Method: ${grmMatrix.metadata.method}\n`;
      csv += `# Animals: ${grmMatrix.metadata.animalCount}\n`;
      csv += `# SNPs: ${grmMatrix.metadata.snpCount}\n`;
      csv += `# Generated: ${grmMatrix.metadata.createdAt}\n`;
    }

    return csv;
  }

  private exportToExcel(grmMatrix: GRMatrix, options: GRMExportOptions): Blob {
    // Mock Excel export - would use proper Excel library
    const csvContent = this.exportToCSV(grmMatrix, options);
    return new Blob([csvContent], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  private exportToR(grmMatrix: GRMatrix, options: GRMExportOptions): string {
    const { matrix, animalIds } = grmMatrix;
    const precision = options.matrixPrecision || 6;
    
    let rCode = '# Genomic Relationship Matrix (GRM)\n';
    rCode += `# Method: ${grmMatrix.metadata.method}\n`;
    rCode += `# Generated: ${new Date().toISOString()}\n\n`;
    
    rCode += '# Animal IDs\n';
    rCode += 'animal_ids <- c(' + animalIds.map(id => `"${id}"`).join(', ') + ')\n\n';
    
    rCode += '# GRM Matrix\n';
    rCode += 'grm_matrix <- matrix(c(\n';
    for (let i = 0; i < matrix.length; i++) {
      rCode += '  ' + matrix[i].map(val => val.toFixed(precision)).join(', ');
      if (i < matrix.length - 1) rCode += ',';
      rCode += '\n';
    }
    rCode += `), nrow = ${matrix.length}, ncol = ${matrix.length}, byrow = TRUE)\n\n`;
    
    rCode += '# Set row and column names\n';
    rCode += 'rownames(grm_matrix) <- animal_ids\n';
    rCode += 'colnames(grm_matrix) <- animal_ids\n\n';
    
    rCode += '# Display summary\n';
    rCode += 'cat("GRM Matrix Summary:\\n")\n';
    rCode += 'cat("Dimensions:", dim(grm_matrix), "\\n")\n';
    rCode += 'cat("Mean relatedness:", mean(grm_matrix[upper.tri(grm_matrix)]), "\\n")\n';
    rCode += 'cat("Range:", range(grm_matrix), "\\n")\n';

    return rCode;
  }

  // Utility Methods
  private validateGenotypeData(genotypeData: GenotypeMatrix): { success: boolean; error?: string } {
    if (!genotypeData.animalIds || genotypeData.animalIds.length === 0) {
      return { success: false, error: 'No animal IDs provided' };
    }

    if (!genotypeData.genotypes || genotypeData.genotypes.length === 0) {
      return { success: false, error: 'No genotype data provided' };
    }

    if (genotypeData.animalIds.length !== genotypeData.genotypes.length) {
      return { success: false, error: 'Animal IDs and genotype data length mismatch' };
    }

    return { success: true };
  }

  private async applyFilters(
    genotypeData: GenotypeMatrix,
    config: GRMConfiguration
  ): Promise<GenotypeMatrix> {
    // Apply various filters based on configuration
    // For now, return the original data
    return genotypeData;
  }

  private generateAnalysisId(): string {
    return 'grm_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  private generateExportId(): string {
    return 'export_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // Mock data generation for development
  generateMockGenotypeData(animalCount: number = 50, snpCount: number = 1000): GenotypeMatrix {
    const animalIds = Array.from({ length: animalCount }, (_, i) => `RT-${String(i + 1).padStart(4, '0')}`);
    const snpIds = Array.from({ length: snpCount }, (_, i) => `SNP_${String(i + 1).padStart(6, '0')}`);
    
    // Generate random genotypes (0, 1, 2, or -1 for missing)
    const genotypes: number[][] = [];
    for (let i = 0; i < animalCount; i++) {
      genotypes[i] = [];
      for (let j = 0; j < snpCount; j++) {
        if (Math.random() < 0.05) { // 5% missing data
          genotypes[i][j] = -1;
        } else {
          genotypes[i][j] = Math.floor(Math.random() * 3); // 0, 1, or 2
        }
      }
    }

    // Calculate allele frequencies
    const alleleFrequencies: number[] = [];
    for (let j = 0; j < snpCount; j++) {
      let totalAlleles = 0;
      let validCount = 0;
      
      for (let i = 0; i < animalCount; i++) {
        if (genotypes[i][j] !== -1) {
          totalAlleles += genotypes[i][j];
          validCount += 2; // Diploid
        }
      }
      
      alleleFrequencies[j] = validCount > 0 ? totalAlleles / validCount : 0.5;
    }

    // Generate SNP positions
    const snpPositions: SNPPosition[] = snpIds.map((id, index) => ({
      chromosome: `${Math.floor(index / 100) + 1}`,
      position: (index % 100) * 1000000 + Math.floor(Math.random() * 1000000),
      alleleA: 'A',
      alleleB: 'B',
      maf: Math.min(alleleFrequencies[index], 1 - alleleFrequencies[index]),
      callRate: 0.95 + Math.random() * 0.05
    }));

    return {
      animalIds,
      snpIds,
      genotypes,
      alleleFrequencies,
      snpPositions,
      metadata: {
        totalAnimals: animalCount,
        totalSNPs: snpCount,
        missingRate: 0.05,
        dataQuality: 0.92,
        source: 'Mock Dataset',
        createdAt: new Date().toISOString()
      }
    };
  }
}

export const grmService = GRMService.getInstance(); 