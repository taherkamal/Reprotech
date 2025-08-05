import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import GenomicPrediction from './pages/GenomicPrediction'
import BreedingIndexDashboard from './pages/BreedingIndexDashboard'
import BreedingOptimization from './pages/BreedingOptimization'
import GeneticMeritBuilder from './pages/GeneticMeritBuilder'
import GeneticTrendDashboard from './pages/GeneticTrendDashboard'
import GenomicDiversityDashboard from './pages/GenomicDiversityDashboard'
import GenomicDiversityMatrix from './pages/GenomicDiversityMatrix'
import GenomicPhenotypeConcordance from './pages/GenomicPhenotypeConcordance'
import GenomicTraceability from './pages/GenomicTraceability'
import GenomicTraitExplorer from './pages/GenomicTraitExplorer'
import GRMBuilder from './pages/GRMBuilder'
import GWASAnalysis from './pages/GWASAnalysis'
import HeritabilityEstimator from './pages/HeritabilityEstimator'
import InbreedingAnalysis from './pages/InbreedingAnalysis'
import MarkerEffectSimulator from './pages/MarkerEffectSimulator'
import PhenotypeCatalog from './pages/PhenotypeCatalog'
import PhenotypeGenotypeExplorer from './pages/PhenotypeGenotypeExplorer'
import PopulationPCA from './pages/PopulationPCA'
import QualityControlDashboard from './pages/QualityControlDashboard'
import SNPPanelDatasets from './pages/SNPPanelDatasets'
import SNPPanelOptimizer from './pages/SNPPanelOptimizer'
import AIGenomicModel from './pages/AIGenomicModel'

const GenomicsModule: React.FC = () => {
  const { user } = useAuth()
  const userRole = (user?.role as 'admin' | 'researcher' | 'viewer') || 'viewer'

  return (
    <Routes>
      <Route index element={<GenomicPrediction />} />
      <Route path="prediction" element={<GenomicPrediction />} />
      <Route path="breeding-index" element={<BreedingIndexDashboard />} />
      <Route path="breeding-optimization" element={<BreedingOptimization />} />
      <Route path="genetic-merit" element={<GeneticMeritBuilder />} />
      <Route path="genetic-trends" element={<GeneticTrendDashboard />} />
      <Route path="diversity-dashboard" element={<GenomicDiversityDashboard />} />
      <Route path="diversity-matrix" element={<GenomicDiversityMatrix />} />
      <Route path="phenotype-concordance" element={<GenomicPhenotypeConcordance />} />
      <Route path="traceability" element={<GenomicTraceability />} />
      <Route path="trait-explorer" element={<GenomicTraitExplorer />} />
      <Route path="grm-builder" element={<GRMBuilder />} />
      <Route path="gwas" element={<GWASAnalysis />} />
      <Route path="heritability" element={<HeritabilityEstimator />} />
      <Route path="inbreeding" element={<InbreedingAnalysis />} />
      <Route path="marker-effects" element={<MarkerEffectSimulator userRole={userRole} />} />
      <Route path="phenotype-catalog" element={<PhenotypeCatalog />} />
      <Route path="phenotype-genotype" element={<PhenotypeGenotypeExplorer />} />
      <Route path="population-pca" element={<PopulationPCA />} />
      <Route path="quality-control" element={<QualityControlDashboard />} />
      <Route path="snp-datasets" element={<SNPPanelDatasets />} />
      <Route path="snp-optimizer" element={<SNPPanelOptimizer />} />
      <Route path="ai-model" element={<AIGenomicModel />} />
    </Routes>
  )
}

export default GenomicsModule
