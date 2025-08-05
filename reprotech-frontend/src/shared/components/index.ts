// Shared Components Index
// Centralized exports for all shared components to avoid duplication

export { default as AnimalReproTimeline } from './AnimalReproTimeline';
export { default as WorkflowTemplateCreator } from './WorkflowTemplateCreator';
export { default as EnhancedWorkflowTemplateCreator } from './EnhancedWorkflowTemplateCreator';

// Re-export types for components
export type { AnimalReproTimelineProps } from './AnimalReproTimeline';
export type { WorkflowTemplateCreatorProps } from './WorkflowTemplateCreator';
export type { EnhancedWorkflowTemplateCreatorProps } from './EnhancedWorkflowTemplateCreator';

// Re-export workflow types for consistency
// Export workflow types from the reproduction hub types instead
export type { WorkflowTemplate, WorkflowStep, WorkflowAction } from '@/modules/reproduction-hub/types/workflowTypes'; 
