import { 
  LucideIcon, 
  Users,
  Dog,
  Heart,
  Database,
  Activity
} from 'lucide-react';

export interface NavItem {
  id: string;
  title: string;
  titleKey: string;
  href: string;
  icon: LucideIcon;
  description?: string;
  descriptionKey?: string;
  disabled?: boolean;
  isNew?: boolean;
  priority?: number;
}

export interface WorkflowGroup {
  id: string;
  title: string;
  titleKey: string;
  icon: LucideIcon;
  items: NavItem[];
  color?: string;
  gradient?: string;
  workflow?: string;
  description?: string;
}

export const workflowConfig: WorkflowGroup[] = [
  {
    id: 'phase1-core',
    title: 'Phase 1 - Core Modules',
    titleKey: 'workflows.phase1.core',
    icon: Activity,
    gradient: 'from-green-600 to-blue-600',
    workflow: 'Phase 1 Core System',
    description: 'Essential modules for basic operations',
    items: [
      {
        id: 'customers',
        title: 'Customer Management',
        titleKey: 'workflows.customers',
        href: '/modules/customers',
        icon: Users,
        description: 'Manage customer profiles and information',
        priority: 1
      },
      {
        id: 'animals',
        title: 'Animal Management',
        titleKey: 'workflows.animals',
        href: '/modules/animals',
        icon: Dog,
        description: 'Manage animal records and information',
        priority: 2
      },
      {
        id: 'reproduction',
        title: 'Reproduction Hub',
        titleKey: 'workflows.reproduction',
        href: '/modules/reproduction',
        icon: Heart,
        description: 'Reproduction and breeding management',
        priority: 3
      },
      {
        id: 'sample-management',
        title: 'Sample Management',
        titleKey: 'workflows.sampleManagement',
        href: '/modules/sample-management',
        icon: Database,
        description: 'Biological sample tracking and management',
        priority: 4
      }
    ]
  }
];

export const getWorkflowByItemId = (itemId: string): WorkflowGroup | null => {
  for (const group of workflowConfig) {
    if (group.items.some(item => item.id === itemId)) {
      return group;
    }
  }
  return null;
};

export const getNavItemByHref = (href: string): NavItem | null => {
  for (const group of workflowConfig) {
    const item = group.items.find(item => item.href === href);
    if (item) return item;
  }
  return null;
};

export const getNavGroupByItemId = (itemId: string): WorkflowGroup | null => {
  return getWorkflowByItemId(itemId);
};

export const getWorkflowProgress = (workflowId: string): number => {
  // Phase 1 is 100% complete
  return 100;
};

export const getTotalActiveWorkflows = (): number => {
  return 1; // Only Phase 1
};

export const getHighPriorityItems = (): NavItem[] => {
  return workflowConfig.flatMap(group => 
    group.items.filter(item => item.priority && item.priority <= 2)
  );
}; 
