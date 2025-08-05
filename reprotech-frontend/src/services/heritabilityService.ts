// Heritability Service
// Step 3.27: SNP-Based Heritability Estimator

import {
  HeritabilityAnalysis,
  HeritabilityResults,
  HeritabilityConfiguration,
  HeritabilityComparison,
  AIHeritabilityCommentary,
  HeritabilityReport,
  BatchHeritabilityAnalysis,
  HeritabilityPermissions,
  HeritabilityAPIResponse,
  VarianceComponent,
  FixedEffect,
  ModelFitStatistics,
  ResidualPlotData,
  HeritabilityDiagnostics,
  DataQualityMetrics,
  ModelAssumptionTests,
  HeritabilityVisualization,
  HeritabilityExportOptions,
  DEFAULT_HERITABILITY_CONFIG,
  HERITABILITY_THRESHOLDS
} from '../shared/types/heritability';

class HeritabilityService {
  private baseUrl = '/api/heritability';

  // Main Analysis Methods
  async createAnalysis(data: {
    name: string;
    description: string;
    traitName: string;
    phenotypeDatasetId: string;
    snpPanelId: string;
    covariates: string[];
    configuration: HeritabilityConfiguration;
  }): Promise<HeritabilityAnalysis> {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));

    const analysis: HeritabilityAnalysis = {
      id: `h2_${Date.now()}`,
      name: data.name,
      description: data.description,
      traitName: data.traitName,
      phenotypeDatasetId: data.phenotypeDatasetId,
      snpPanelId: data.snpPanelId,
      grmId: `grm_${data.snpPanelId}`,
      covariates: data.covariates,
      status: 'pending',
      createdAt: new Date(),
      createdBy: 'current_user',
      configuration: data.configuration
    };

    return analysis;
  }

  async runHeritabilityAnalysis(analysisId: string): Promise<HeritabilityResults> {
    // Simulate REML analysis
    await new Promise(resolve => setTimeout(resolve, 3000));

    const results = await this.performREMLAnalysis(analysisId);
    return results;
  }

  // REML Implementation
  private async performREMLAnalysis(analysisId: string): Promise<HeritabilityResults> {
    // Simulate REML computation
    const sampleSize = 850 + Math.floor(Math.random() * 500);
    const effectiveSNPs = 45000 + Math.floor(Math.random() * 15000);
    
    // Generate realistic heritability estimate
    const h2 = this.generateRealisticHeritability();
    const se = this.calculateStandardError(h2, sampleSize);
    const pValue = this.calculatePValue(h2, se);
    
    // Variance components
    const phenotypicVar = 1.0;
    const geneticVar = h2 * phenotypicVar;
    const residualVar = phenotypicVar - geneticVar;
    
    // Model convergence
    const iterations = 25 + Math.floor(Math.random() * 75);
    const converged = Math.random() > 0.05; // 95% convergence rate
    
    const results: HeritabilityResults = {
      heritabilityEstimate: h2,
      standardError: se,
      confidenceInterval: [Math.max(0, h2 - 1.96 * se), Math.min(1, h2 + 1.96 * se)],
      pValue: pValue,
      logLikelihood: -2500 + Math.random() * 500,
      geneticVariance: geneticVar,
      residualVariance: residualVar,
      phenotypicVariance: phenotypicVar,
      sampleSize: sampleSize,
      effectiveSNPs: effectiveSNPs,
      convergenceStatus: converged ? 'converged' : 'max_iterations',
      iterations: iterations,
      modelFit: await this.generateModelFitStatistics(h2, sampleSize),
      varianceComponents: await this.generateVarianceComponents(geneticVar, residualVar, se),
      fixedEffects: await this.generateFixedEffects(),
      diagnostics: await this.generateDiagnostics(h2, sampleSize, effectiveSNPs)
    };

    return results;
  }

  // Statistical Methods
  private generateRealisticHeritability(): number {
    // Generate heritability based on trait categories
    const traitCategories = [
      { category: 'production', mean: 0.35, sd: 0.15 },
      { category: 'reproduction', mean: 0.25, sd: 0.10 },
      { category: 'conformation', mean: 0.45, sd: 0.20 },
      { category: 'health', mean: 0.20, sd: 0.12 },
      { category: 'behavior', mean: 0.30, sd: 0.18 }
    ];

    const category = traitCategories[Math.floor(Math.random() * traitCategories.length)];
    let h2 = this.normalRandom(category.mean, category.sd);
    
    // Bound between 0 and 1
    h2 = Math.max(0.02, Math.min(0.95, h2));
    
    return Math.round(h2 * 1000) / 1000;
  }

  private calculateStandardError(h2: number, sampleSize: number): number {
    // SE approximation for heritability
    const effectiveSampleSize = sampleSize * 0.85; // Account for relatedness
    const se = Math.sqrt((2 * h2 * (1 - h2)) / effectiveSampleSize);
    return Math.round(se * 1000) / 1000;
  }

  private calculatePValue(h2: number, se: number): number {
    // Test H0: h2 = 0 vs H1: h2 > 0
    const zScore = h2 / se;
    const pValue = 1 - this.normalCDF(zScore);
    return Math.max(0.001, Math.min(0.999, pValue));
  }

  // Model Fit and Diagnostics
  private async generateModelFitStatistics(h2: number, sampleSize: number): Promise<ModelFitStatistics> {
    const logLikelihood = -2500 + Math.random() * 500;
    const nParams = 3; // Genetic variance, residual variance, mean
    
    return {
      aic: -2 * logLikelihood + 2 * nParams,
      bic: -2 * logLikelihood + Math.log(sampleSize) * nParams,
      logLikelihood: logLikelihood,
      devianceResidual: Math.abs(this.normalRandom(0, 1.2)),
      r2: h2 * (0.8 + Math.random() * 0.2),
      adjustedR2: h2 * (0.7 + Math.random() * 0.25),
      residualPlots: await this.generateResidualPlots(sampleSize)
    };
  }

  private async generateVarianceComponents(geneticVar: number, residualVar: number, se: number): Promise<VarianceComponent[]> {
    return [
      {
        component: 'Genetic (Additive)',
        variance: geneticVar,
        standardError: se * geneticVar,
        proportion: geneticVar / (geneticVar + residualVar),
        pValue: this.calculatePValue(geneticVar, se * geneticVar),
        zScore: geneticVar / (se * geneticVar)
      },
      {
        component: 'Residual',
        variance: residualVar,
        standardError: se * residualVar,
        proportion: residualVar / (geneticVar + residualVar),
        pValue: this.calculatePValue(residualVar, se * residualVar),
        zScore: residualVar / (se * residualVar)
      }
    ];
  }

  private async generateFixedEffects(): Promise<FixedEffect[]> {
    const effects = ['Intercept', 'Sex', 'Age', 'Batch'];
    
    return effects.map(effect => {
      const estimate = this.normalRandom(0, 0.5);
      const se = 0.05 + Math.random() * 0.15;
      const tValue = estimate / se;
      const pValue = 2 * (1 - this.normalCDF(Math.abs(tValue)));
      
      return {
        effect: effect,
        estimate: Math.round(estimate * 1000) / 1000,
        standardError: Math.round(se * 1000) / 1000,
        tValue: Math.round(tValue * 100) / 100,
        pValue: Math.round(pValue * 10000) / 10000,
        significance: pValue < 0.001 ? '***' : pValue < 0.01 ? '**' : pValue < 0.05 ? '*' : ''
      };
    });
  }

  private async generateResidualPlots(sampleSize: number): Promise<ResidualPlotData[]> {
    const n = Math.min(sampleSize, 1000); // Limit for visualization
    
    return [
      {
        plotType: 'qq',
        data: Array.from({ length: n }, (_, i) => ({
          x: this.normalQuantile((i + 0.5) / n),
          y: this.normalRandom(0, 1),
          label: `Sample ${i + 1}`
        })),
        statistics: {
          mean: 0.02,
          variance: 0.98,
          skewness: 0.15,
          kurtosis: 2.87,
          shapiroP: 0.234
        }
      },
      {
        plotType: 'residual_fitted',
        data: Array.from({ length: n }, (_, i) => ({
          x: Math.random() * 4 - 2,
          y: this.normalRandom(0, 1),
          label: `Observation ${i + 1}`
        })),
        statistics: {
          mean: 0.01,
          variance: 1.02,
          skewness: -0.08,
          kurtosis: 3.12
        }
      },
      {
        plotType: 'histogram',
        data: Array.from({ length: 50 }, (_, i) => ({
          x: (i - 25) * 0.2,
          y: Math.exp(-0.5 * Math.pow((i - 25) * 0.2, 2)) + Math.random() * 0.1,
          label: `Bin ${i + 1}`
        })),
        statistics: {
          mean: 0.00,
          variance: 1.01,
          skewness: 0.05,
          kurtosis: 2.95
        }
      }
    ];
  }

  private async generateDiagnostics(h2: number, sampleSize: number, effectiveSNPs: number): Promise<HeritabilityDiagnostics> {
    const warnings: string[] = [];
    const errors: string[] = [];
    const recommendations: string[] = [];

    // Check for common issues
    if (h2 < 0.05) {
      warnings.push('Very low heritability estimate - trait may not be suitable for genomic selection');
    }
    if (sampleSize < 500) {
      warnings.push('Small sample size may lead to imprecise estimates');
    }
    if (effectiveSNPs < 30000) {
      warnings.push('Low SNP density may affect accuracy');
    }

    // Generate recommendations
    if (h2 > 0.4) {
      recommendations.push('High heritability - excellent candidate for genomic selection');
    }
    if (sampleSize > 1000) {
      recommendations.push('Large sample size provides reliable estimates');
    }

    return {
      warnings,
      errors,
      dataQuality: await this.generateDataQualityMetrics(sampleSize),
      modelAssumptions: await this.generateModelAssumptionTests(),
      recommendations
    };
  }

  private async generateDataQualityMetrics(sampleSize: number): Promise<DataQualityMetrics> {
    return {
      phenotypeMissing: Math.random() * 0.05,
      genotypeMissing: Math.random() * 0.03,
      outliers: Math.floor(sampleSize * (0.01 + Math.random() * 0.02)),
      duplicates: Math.floor(Math.random() * 5),
      relatedness: {
        mean: 0.12 + Math.random() * 0.08,
        max: 0.85 + Math.random() * 0.14,
        min: -0.05 + Math.random() * 0.05,
        highly_related_pairs: Math.floor(sampleSize * 0.02)
      },
      populationStructure: {
        pc1_variance: 0.15 + Math.random() * 0.10,
        pc2_variance: 0.08 + Math.random() * 0.06,
        effective_population_size: 120 + Math.floor(Math.random() * 80)
      }
    };
  }

  private async generateModelAssumptionTests(): Promise<ModelAssumptionTests> {
    return {
      normalityTest: {
        statistic: 0.92 + Math.random() * 0.07,
        pValue: 0.05 + Math.random() * 0.45,
        passed: Math.random() > 0.2
      },
      homoscedasticityTest: {
        statistic: 1.2 + Math.random() * 2.8,
        pValue: 0.05 + Math.random() * 0.45,
        passed: Math.random() > 0.25
      },
      independenceTest: {
        statistic: 0.8 + Math.random() * 0.4,
        pValue: 0.05 + Math.random() * 0.45,
        passed: Math.random() > 0.15
      },
      linearityTest: {
        statistic: 2.1 + Math.random() * 1.9,
        pValue: 0.05 + Math.random() * 0.45,
        passed: Math.random() > 0.2
      }
    };
  }

  // AI Commentary Generation
  async generateAICommentary(analysisId: string, results: HeritabilityResults): Promise<AIHeritabilityCommentary> {
    const h2 = results.heritabilityEstimate;
    const trait = await this.getTraitName(analysisId);
    
    const classification = this.classifyHeritability(h2);
    const literatureRange = this.getLiteratureRange(trait);
    
    return {
      analysisId,
      traitName: trait,
      commentary: {
        overview: this.generateOverview(h2, classification, results.sampleSize),
        heritabilityInterpretation: this.generateHeritabilityInterpretation(h2, results.standardError),
        breedingImplications: this.generateBreedingImplications(h2, classification),
        dataQualityAssessment: this.generateDataQualityAssessment(results.diagnostics),
        methodologyNotes: this.generateMethodologyNotes(results.convergenceStatus, results.iterations),
        recommendations: this.generateRecommendations(h2, classification, results.diagnostics),
        warnings: this.generateWarnings(results.diagnostics)
      },
      confidence: this.assessConfidence(results),
      keyInsights: this.generateKeyInsights(h2, classification, results),
      comparisonWithLiterature: {
        literatureRange,
        ourEstimate: h2,
        agreement: this.assessLiteratureAgreement(h2, literatureRange),
        explanation: this.generateLiteratureExplanation(h2, literatureRange)
      },
      nextSteps: this.generateNextSteps(h2, classification, results.diagnostics),
      generatedAt: new Date()
    };
  }

  private generateOverview(h2: number, classification: string, sampleSize: number): string {
    const percentage = Math.round(h2 * 100);
    return `The heritability analysis reveals that ${percentage}% of the phenotypic variation in this trait is due to genetic factors. This ${classification} heritability estimate is based on ${sampleSize} animals and provides ${classification === 'high' ? 'excellent' : classification === 'moderate' ? 'good' : 'limited'} potential for genetic improvement through selection.`;
  }

  private generateHeritabilityInterpretation(h2: number, se: number): string {
    const ci = [h2 - 1.96 * se, h2 + 1.96 * se];
    const precision = se < 0.05 ? 'precise' : se < 0.10 ? 'moderate' : 'imprecise';
    
    return `The heritability estimate of ${h2.toFixed(3)} ± ${se.toFixed(3)} indicates a ${precision} estimate with 95% confidence interval of [${ci[0].toFixed(3)}, ${ci[1].toFixed(3)}]. This suggests that genetic factors explain ${(h2 * 100).toFixed(1)}% of the trait variation, while environmental factors and random effects account for the remaining ${((1 - h2) * 100).toFixed(1)}%.`;
  }

  private generateBreedingImplications(h2: number, classification: string): string {
    if (classification === 'high') {
      return `High heritability indicates excellent response to selection. Genomic selection strategies should be highly effective, with expected rapid genetic progress. Single-trait selection may be sufficient for significant improvement.`;
    } else if (classification === 'moderate') {
      return `Moderate heritability suggests good selection potential. Combined genomic and phenotypic selection approaches recommended. Multi-trait selection indices should be considered to maximize genetic progress.`;
    } else {
      return `Low heritability indicates limited response to direct selection. Focus on improving environmental conditions and measurement accuracy. Consider correlated traits with higher heritability for indirect selection.`;
    }
  }

  private generateDataQualityAssessment(diagnostics: HeritabilityDiagnostics): string {
    const qualityScore = diagnostics.warnings.length === 0 ? 'excellent' : 
                        diagnostics.warnings.length <= 2 ? 'good' : 'fair';
    
    return `Data quality assessment indicates ${qualityScore} data integrity. ${diagnostics.warnings.length === 0 ? 'No significant issues detected.' : `${diagnostics.warnings.length} warnings identified that may affect estimate precision.`} Model assumptions are generally met with adequate population structure and relatedness patterns.`;
  }

  private generateMethodologyNotes(convergenceStatus: string, iterations: number): string {
    const convergenceText = convergenceStatus === 'converged' ? 
      `successfully converged after ${iterations} iterations` : 
      `reached maximum iterations (${iterations}) without full convergence`;
    
    return `REML algorithm ${convergenceText}. Variance components were estimated using restricted maximum likelihood, accounting for population structure and relatedness through the genomic relationship matrix. Model parameters were optimized using standard numerical methods.`;
  }

  // Batch Analysis Methods
  async createBatchAnalysis(data: {
    name: string;
    traits: string[];
    phenotypeDatasetId: string;
    snpPanelId: string;
    configuration: HeritabilityConfiguration;
  }): Promise<BatchHeritabilityAnalysis> {
    const analysis: BatchHeritabilityAnalysis = {
      id: `batch_${Date.now()}`,
      name: data.name,
      traits: data.traits,
      phenotypeDatasetId: data.phenotypeDatasetId,
      snpPanelId: data.snpPanelId,
      status: 'pending',
      progress: 0,
      results: [],
      summary: {
        total_traits: data.traits.length,
        high_h2_traits: 0,
        moderate_h2_traits: 0,
        low_h2_traits: 0,
        failed_analyses: 0
      },
      createdAt: new Date()
    };

    return analysis;
  }

  async runBatchAnalysis(batchId: string): Promise<HeritabilityComparison[]> {
    // Simulate batch processing
    const traits = await this.getBatchTraits(batchId);
    const results: HeritabilityComparison[] = [];

    for (let i = 0; i < traits.length; i++) {
      const trait = traits[i];
      const h2 = this.generateRealisticHeritability();
      const se = this.calculateStandardError(h2, 800);
      const sampleSize = 750 + Math.floor(Math.random() * 300);
      const snpCount = 45000 + Math.floor(Math.random() * 15000);
      
      const comparison: HeritabilityComparison = {
        trait: trait,
        h2_estimate: h2,
        standard_error: se,
        sample_size: sampleSize,
        snp_count: snpCount,
        classification: this.classifyHeritability(h2),
        confidence_level: this.assessConfidenceLevel(se),
        breeding_potential: this.assessBreedingPotential(h2, se)
      };

      results.push(comparison);
      
      // Simulate progress
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    return results;
  }

  // Export Methods
  async exportResults(analysisId: string, options: HeritabilityExportOptions): Promise<Blob> {
    const results = await this.getAnalysisResults(analysisId);
    
    switch (options.format) {
      case 'csv':
        return this.exportToCSV(results, options);
      case 'json':
        return this.exportToJSON(results, options);
      case 'pdf':
        return this.exportToPDF(results, options);
      case 'xlsx':
        return this.exportToXLSX(results, options);
      default:
        throw new Error(`Unsupported export format: ${options.format}`);
    }
  }

  private async exportToCSV(results: HeritabilityResults, options: HeritabilityExportOptions): Promise<Blob> {
    const csvData = [
      ['Metric', 'Value', 'Standard Error', 'P-value'],
      ['Heritability', results.heritabilityEstimate.toString(), results.standardError.toString(), results.pValue.toString()],
      ['Genetic Variance', results.geneticVariance.toString(), '', ''],
      ['Residual Variance', results.residualVariance.toString(), '', ''],
      ['Sample Size', results.sampleSize.toString(), '', ''],
      ['Effective SNPs', results.effectiveSNPs.toString(), '', '']
    ];

    const csvContent = csvData.map(row => row.join(',')).join('\n');
    return new Blob([csvContent], { type: 'text/csv' });
  }

  private async exportToJSON(results: HeritabilityResults, options: HeritabilityExportOptions): Promise<Blob> {
    const jsonData = {
      analysis: {
        heritability: results.heritabilityEstimate,
        standardError: results.standardError,
        pValue: results.pValue,
        sampleSize: results.sampleSize,
        effectiveSNPs: results.effectiveSNPs
      },
      ...(options.includeDiagnostics && { diagnostics: results.diagnostics }),
      ...(options.includeRawData && { rawData: results })
    };

    return new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json' });
  }

  private async exportToPDF(results: HeritabilityResults, options: HeritabilityExportOptions): Promise<Blob> {
    // Simulate PDF generation
    const pdfContent = `Heritability Analysis Report\n\nHeritability: ${results.heritabilityEstimate}\nStandard Error: ${results.standardError}\nP-value: ${results.pValue}`;
    return new Blob([pdfContent], { type: 'application/pdf' });
  }

  private async exportToXLSX(results: HeritabilityResults, options: HeritabilityExportOptions): Promise<Blob> {
    // Simulate XLSX generation
    const xlsxContent = `Heritability\t${results.heritabilityEstimate}\nStandard Error\t${results.standardError}`;
    return new Blob([xlsxContent], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  // Visualization Methods
  async generateVisualization(analysisId: string, type: 'bar_chart' | 'forest_plot' | 'comparison_table' | 'diagnostic_plot'): Promise<HeritabilityVisualization> {
    const results = await this.getAnalysisResults(analysisId);
    
    switch (type) {
      case 'bar_chart':
        return this.generateBarChart(results);
      case 'forest_plot':
        return this.generateForestPlot(results);
      case 'comparison_table':
        return this.generateComparisonTable(results);
      case 'diagnostic_plot':
        return this.generateDiagnosticPlot(results);
      default:
        throw new Error(`Unsupported visualization type: ${type}`);
    }
  }

  private generateBarChart(results: HeritabilityResults): HeritabilityVisualization {
    return {
      type: 'bar_chart',
      data: [
        { trait: 'Current Trait', h2: results.heritabilityEstimate, se: results.standardError, classification: this.classifyHeritability(results.heritabilityEstimate) }
      ],
      config: {
        xAxis: 'trait',
        yAxis: 'h2',
        colorScale: ['#ef4444', '#f59e0b', '#10b981'],
        showCI: true,
        showPValue: true
      },
      title: 'Heritability Estimate',
      description: 'SNP-based heritability estimate with confidence intervals'
    };
  }

  private generateForestPlot(results: HeritabilityResults): HeritabilityVisualization {
    const ci = results.confidenceInterval;
    return {
      type: 'forest_plot',
      data: [
        { 
          trait: 'Current Analysis', 
          h2: results.heritabilityEstimate, 
          lower_ci: ci[0], 
          upper_ci: ci[1],
          weight: results.sampleSize
        }
      ],
      config: {
        xAxis: 'h2',
        yAxis: 'trait',
        colorScale: ['#3b82f6'],
        showCI: true,
        showPValue: true
      },
      title: 'Forest Plot of Heritability',
      description: 'Heritability estimate with confidence intervals'
    };
  }

  private generateComparisonTable(results: HeritabilityResults): HeritabilityVisualization {
    return {
      type: 'comparison_table',
      data: [
        { 
          metric: 'Heritability', 
          value: results.heritabilityEstimate, 
          se: results.standardError, 
          pvalue: results.pValue,
          classification: this.classifyHeritability(results.heritabilityEstimate)
        }
      ],
      config: {
        xAxis: 'metric',
        yAxis: 'value',
        colorScale: ['#6b7280'],
        showCI: true,
        showPValue: true
      },
      title: 'Analysis Summary',
      description: 'Comprehensive results table'
    };
  }

  private generateDiagnosticPlot(results: HeritabilityResults): HeritabilityVisualization {
    return {
      type: 'diagnostic_plot',
      data: results.modelFit.residualPlots[0].data,
      config: {
        xAxis: 'x',
        yAxis: 'y',
        colorScale: ['#8b5cf6'],
        showCI: false,
        showPValue: false
      },
      title: 'Model Diagnostics',
      description: 'Residual analysis for model validation'
    };
  }

  // Permission Methods
  async getUserPermissions(userId: string): Promise<HeritabilityPermissions> {
    // Simulate permission check
    const userRole = await this.getUserRole(userId);
    
    switch (userRole) {
      case 'admin':
        return {
          canCreateAnalysis: true,
          canViewResults: true,
          canExportData: true,
          canConfigureModels: true,
          canDeleteAnalysis: true,
          canAccessRawData: true,
          canGenerateReports: true,
          canUseBatchAnalysis: true
        };
      case 'researcher':
        return {
          canCreateAnalysis: true,
          canViewResults: true,
          canExportData: true,
          canConfigureModels: false,
          canDeleteAnalysis: false,
          canAccessRawData: true,
          canGenerateReports: true,
          canUseBatchAnalysis: true
        };
      case 'viewer':
        return {
          canCreateAnalysis: false,
          canViewResults: true,
          canExportData: false,
          canConfigureModels: false,
          canDeleteAnalysis: false,
          canAccessRawData: false,
          canGenerateReports: true,
          canUseBatchAnalysis: false
        };
      default:
        return {
          canCreateAnalysis: false,
          canViewResults: false,
          canExportData: false,
          canConfigureModels: false,
          canDeleteAnalysis: false,
          canAccessRawData: false,
          canGenerateReports: false,
          canUseBatchAnalysis: false
        };
    }
  }

  // Utility Methods
  private classifyHeritability(h2: number): 'low' | 'moderate' | 'high' {
    if (h2 < HERITABILITY_THRESHOLDS.LOW) return 'low';
    if (h2 < HERITABILITY_THRESHOLDS.MODERATE) return 'moderate';
    return 'high';
  }

  private assessConfidence(results: HeritabilityResults): 'low' | 'medium' | 'high' {
    const se = results.standardError;
    const sampleSize = results.sampleSize;
    
    if (se < 0.05 && sampleSize > 1000) return 'high';
    if (se < 0.10 && sampleSize > 500) return 'medium';
    return 'low';
  }

  private assessConfidenceLevel(se: number): 'low' | 'medium' | 'high' {
    if (se < 0.05) return 'high';
    if (se < 0.10) return 'medium';
    return 'low';
  }

  private assessBreedingPotential(h2: number, se: number): 'poor' | 'moderate' | 'excellent' {
    const classification = this.classifyHeritability(h2);
    const confidenceLevel = this.assessConfidenceLevel(se);
    
    if (classification === 'high' && confidenceLevel === 'high') return 'excellent';
    if (classification === 'moderate' || confidenceLevel === 'medium') return 'moderate';
    return 'poor';
  }

  // Statistical Helper Methods
  private normalRandom(mean: number = 0, std: number = 1): number {
    // Box-Muller transform
    const u = Math.random();
    const v = Math.random();
    const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    return z * std + mean;
  }

  private normalCDF(x: number): number {
    // Approximation of normal CDF
    return 0.5 * (1 + this.erf(x / Math.sqrt(2)));
  }

  private erf(x: number): number {
    // Error function approximation
    const a1 = 0.254829592;
    const a2 = -0.284496736;
    const a3 = 1.421413741;
    const a4 = -1.453152027;
    const a5 = 1.061405429;
    const p = 0.3275911;
    
    const sign = x >= 0 ? 1 : -1;
    x = Math.abs(x);
    
    const t = 1.0 / (1.0 + p * x);
    const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
    
    return sign * y;
  }

  private normalQuantile(p: number): number {
    // Approximation of normal quantile function
    if (p <= 0.5) {
      return -Math.sqrt(-2 * Math.log(p));
    } else {
      return Math.sqrt(-2 * Math.log(1 - p));
    }
  }

  // Mock Data Methods
  private async getTraitName(analysisId: string): Promise<string> {
    const traits = ['Milk Yield', 'Conception Rate', 'Birth Weight', 'Weaning Weight', 'Feed Conversion'];
    return traits[Math.floor(Math.random() * traits.length)];
  }

  private async getBatchTraits(batchId: string): Promise<string[]> {
    return ['Milk Yield', 'Conception Rate', 'Birth Weight', 'Weaning Weight', 'Feed Conversion', 'Calving Ease'];
  }

  private async getAnalysisResults(analysisId: string): Promise<HeritabilityResults> {
    return await this.performREMLAnalysis(analysisId);
  }

  private async getUserRole(userId: string): Promise<string> {
    return 'researcher'; // Default role
  }

  private getLiteratureRange(trait: string): [number, number] {
    const ranges: { [key: string]: [number, number] } = {
      'Milk Yield': [0.25, 0.45],
      'Conception Rate': [0.05, 0.15],
      'Birth Weight': [0.35, 0.55],
      'Weaning Weight': [0.20, 0.40],
      'Feed Conversion': [0.15, 0.35]
    };
    return ranges[trait] || [0.15, 0.35];
  }

  private assessLiteratureAgreement(h2: number, range: [number, number]): 'consistent' | 'higher' | 'lower' {
    if (h2 >= range[0] && h2 <= range[1]) return 'consistent';
    if (h2 > range[1]) return 'higher';
    return 'lower';
  }

  private generateLiteratureExplanation(h2: number, range: [number, number]): string {
    const agreement = this.assessLiteratureAgreement(h2, range);
    switch (agreement) {
      case 'consistent':
        return 'Our estimate falls within the expected range reported in the literature';
      case 'higher':
        return 'Our estimate is higher than typical literature values, possibly due to improved genetic diversity or measurement precision';
      case 'lower':
        return 'Our estimate is lower than literature values, which may indicate environmental factors or measurement challenges';
      default:
        return 'Literature comparison inconclusive';
    }
  }

  private generateRecommendations(h2: number, classification: string, diagnostics: HeritabilityDiagnostics): string[] {
    const recommendations = [];
    
    if (classification === 'high') {
      recommendations.push('Implement genomic selection for rapid genetic progress');
      recommendations.push('Consider single-trait selection approach');
    } else if (classification === 'moderate') {
      recommendations.push('Use multi-trait selection index for optimal results');
      recommendations.push('Combine genomic and phenotypic information');
    } else {
      recommendations.push('Focus on environmental improvements');
      recommendations.push('Consider correlated traits for indirect selection');
    }
    
    if (diagnostics.warnings.length > 0) {
      recommendations.push('Address data quality issues identified in diagnostics');
    }
    
    return recommendations;
  }

  private generateWarnings(diagnostics: HeritabilityDiagnostics): string[] {
    return diagnostics.warnings;
  }

  private generateKeyInsights(h2: number, classification: string, results: HeritabilityResults): string[] {
    const insights = [];
    
    insights.push(`Heritability of ${(h2 * 100).toFixed(1)}% indicates ${classification} genetic control`);
    insights.push(`Analysis based on ${results.sampleSize} animals with ${results.effectiveSNPs} SNPs`);
    
    if (results.convergenceStatus === 'converged') {
      insights.push('Model converged successfully with reliable estimates');
    }
    
    if (results.pValue < 0.001) {
      insights.push('Highly significant genetic component detected');
    }
    
    return insights;
  }

  private generateNextSteps(h2: number, classification: string, diagnostics: HeritabilityDiagnostics): string[] {
    const nextSteps = [];
    
    if (classification === 'high') {
      nextSteps.push('Develop genomic selection index');
      nextSteps.push('Estimate breeding values for selection candidates');
    } else {
      nextSteps.push('Investigate environmental factors');
      nextSteps.push('Improve phenotyping protocols');
    }
    
    nextSteps.push('Validate results with independent dataset');
    nextSteps.push('Integrate with breeding optimization module');
    
    return nextSteps;
  }

  // Mock API Methods
  async getAvailableTraits(): Promise<Array<{ id: string; name: string; category: string }>> {
    return [
      { id: 'milk_yield', name: 'Milk Yield', category: 'Production' },
      { id: 'conception_rate', name: 'Conception Rate', category: 'Reproduction' },
      { id: 'birth_weight', name: 'Birth Weight', category: 'Growth' },
      { id: 'weaning_weight', name: 'Weaning Weight', category: 'Growth' },
      { id: 'feed_conversion', name: 'Feed Conversion', category: 'Efficiency' },
      { id: 'calving_ease', name: 'Calving Ease', category: 'Reproduction' }
    ];
  }

  async getAvailableSNPPanels(): Promise<Array<{ id: string; name: string; snpCount: number }>> {
    return [
      { id: 'panel_50k', name: '50K SNP Panel', snpCount: 54609 },
      { id: 'panel_80k', name: '80K SNP Panel', snpCount: 78765 },
      { id: 'panel_150k', name: '150K SNP Panel', snpCount: 145632 },
      { id: 'panel_custom', name: 'Custom Panel', snpCount: 67890 }
    ];
  }

  async getAvailableCovariates(): Promise<Array<{ id: string; name: string; type: string }>> {
    return [
      { id: 'sex', name: 'Sex', type: 'categorical' },
      { id: 'age', name: 'Age', type: 'continuous' },
      { id: 'batch', name: 'Batch', type: 'categorical' },
      { id: 'season', name: 'Season', type: 'categorical' },
      { id: 'farm', name: 'Farm', type: 'categorical' }
    ];
  }
}

export const heritabilityService = new HeritabilityService(); 