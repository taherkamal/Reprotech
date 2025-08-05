// Shared Entity Summary Cards
export { default as AnimalCard } from './AnimalCard';
export { default as CustomerCard } from './CustomerCard';
export { default as EmployeeCard } from './EmployeeCard';
export { default as ItemCard } from './ItemCard';

// Common card props interface
export interface BaseCardProps {
  id: string;
  displayMode: 'compact' | 'full';
  showPhoto: boolean;
  editable: boolean;
  onClick?: () => void;
  className?: string;
} 
