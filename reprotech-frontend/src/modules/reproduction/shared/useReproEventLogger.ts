import { useState, useCallback } from 'react';
// Mock timeline service for development - replace with real API calls when backend is ready
const timelineService = {
  logEvent: async (event: any) => {
    console.log('Mock event logged:', event);
    return { success: true };
  }
};
import { ReproEvent } from '../../reproduction-hub/types/workflowTypes';

// Event type enum for consistency
export enum ReproEventType {
  ULTRASOUND = 'Ultrasound',
  INJECTION = 'Injection',
  FLUSHING = 'Flushing',
  TRANSFER = 'Transfer',
  BREEDING = 'Breeding',
  AI_SUGGESTION = 'AI Suggested',
  OPU = 'OPU',
  EMBRYO_GENERATION = 'Embryo Generation',
  VACCINATION = 'Vaccination',
  CLINICAL_EXAM = 'Clinical Exam'
}

// Input interface for logging events
export interface LogReproEventInput {
  animalId: string;
  eventType: ReproEventType | string;
  eventDate?: string; // Optional, defaults to now
  moduleData: Record<string, any>; // Generic object for module-specific data
  technicianId?: string;
  sourceModule: string;
  notes?: string;
  priority?: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  duration?: number; // in minutes
  cost?: number;
  outcome?: 'SUCCESS' | 'PARTIAL' | 'FAILED';
}

// Hook interface
export interface UseReproEventLoggerReturn {
  logReproEvent: (event: LogReproEventInput) => Promise<ReproEvent>;
  isLogging: boolean;
  error: string | null;
  clearError: () => void;
}

/**
 * Shared hook for logging reproduction events across all modules
 * 
 * This hook provides a consistent way for all reproductive modules 
 * (Ultrasound, Injection, Transfer, etc.) to log their actions to 
 * the centralized ReproEvents system.
 * 
 * @returns {UseReproEventLoggerReturn} Hook with logging function and state
 */
export const useReproEventLogger = (): UseReproEventLoggerReturn => {
  const [isLogging, setIsLogging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const logReproEvent = useCallback(async (input: LogReproEventInput): Promise<ReproEvent> => {
    setIsLogging(true);
    setError(null);

    try {
      // Validate required fields
      if (!input.animalId) {
        throw new Error('Animal ID is required for logging events');
      }

      if (!input.eventType) {
        throw new Error('Event type is required for logging events');
      }

      if (!input.sourceModule) {
        throw new Error('Source module is required for logging events');
      }

      // Create the reproduction event
      const reproEvent: Omit<ReproEvent, 'id' | 'createdAt' | 'updatedAt'> = {
        animalId: input.animalId,
        eventType: input.eventType as ReproEvent['eventType'],
        date: input.eventDate || new Date().toISOString(),
        details: {
          // Store module-specific data in details
          ...input.moduleData,
          // Add metadata about the logging context
          loggedAt: new Date().toISOString(),
          loggedBy: input.technicianId || 'system',
          moduleSource: input.sourceModule
        },
        technicianId: input.technicianId,
        sourceModule: input.sourceModule,
        status: 'COMPLETED', // Default status for logged events
        priority: input.priority || 'NORMAL',
        notes: input.notes,
        outcome: input.outcome,
        duration: input.duration,
        cost: input.cost,
        followUpRequired: false, // Can be overridden by specific modules
        relatedEventIds: [] // Can be populated later for event chains
      };

      // Log to the centralized timeline service
      // const savedEvent = await timelineService.createReproEvent(reproEvent);
      
      // For now, return the event as if it was saved
      const savedEvent = reproEvent;

      console.log(`✅ [ReproEventLogger] Logged ${input.eventType} event for animal ${input.animalId}:`, savedEvent);

      return savedEvent;

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to log reproduction event';
      setError(errorMessage);
      console.error(`❌ [ReproEventLogger] Error logging event:`, err);
      throw err;
    } finally {
      setIsLogging(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    logReproEvent,
    isLogging,
    error,
    clearError
  };
};

// Utility function for creating standardized event data based on module type
export const createEventData = {
  ultrasound: (ultrasoundData: any) => ({
    examType: ultrasoundData.examType,
    leftCL: ultrasoundData.leftCL,
    rightCL: ultrasoundData.rightCL,
    leftOvaryFollicles: ultrasoundData.leftOvaryFollicles,
    rightOvaryFollicles: ultrasoundData.rightOvaryFollicles,
    uterineStatus: ultrasoundData.uterineStatus,
    breedingReadiness: ultrasoundData.breedingReadiness,
    veterinarian: ultrasoundData.veterinarian,
    imageCount: ultrasoundData.images?.length || 0
  }),

  injection: (injectionData: any) => ({
    medication: injectionData.medication,
    dosage: injectionData.dosage,
    route: injectionData.route,
    injectionSite: injectionData.injectionSite,
    batchNumber: injectionData.batchNumber,
    manufacturedDate: injectionData.manufacturedDate,
    expiryDate: injectionData.expiryDate,
    contraindications: injectionData.contraindications
  }),

  transfer: (transferData: any) => ({
    embryoId: transferData.embryoId,
    embryoGrade: transferData.embryoGrade,
    embryoStage: transferData.embryoStage,
    transferSite: transferData.transferSite,
    synchronization: transferData.synchronization,
    transferMethod: transferData.transferMethod,
    catheterType: transferData.catheterType,
    assistants: transferData.assistants
  }),

  flushing: (flushingData: any) => ({
    flushingMedium: flushingData.flushingMedium,
    totalVolume: flushingData.totalVolume,
    embryosRecovered: flushingData.embryosRecovered,
    viableEmbryos: flushingData.viableEmbryos,
    grade1Embryos: flushingData.grade1Embryos,
    grade2Embryos: flushingData.grade2Embryos,
    unfertilizedOocytes: flushingData.unfertilizedOocytes,
    degeneratedEmbryos: flushingData.degeneratedEmbryos
  }),

  breeding: (breedingData: any) => ({
    breedingMethod: breedingData.method,
    sireId: breedingData.sireId,
    sireName: breedingData.sireName,
    aiTechnician: breedingData.aiTechnician,
    semenBatch: breedingData.semenBatch,
    motility: breedingData.motility,
    concentration: breedingData.concentration,
    volume: breedingData.volume,
    timingScore: breedingData.timingScore
  }),

  opu: (opuData: any) => ({
    aspirationMethod: opuData.aspirationMethod,
    needleGauge: opuData.needleGauge,
    aspirationPressure: opuData.aspirationPressure,
    oocytesRecovered: opuData.oocytesRecovered,
    matureOocytes: opuData.matureOocytes,
    immatureOocytes: opuData.immatureOocytes,
    degeneratedOocytes: opuData.degeneratedOocytes,
    cumulusQuality: opuData.cumulusQuality
  })
};

// Export default for convenience
export default useReproEventLogger; 
