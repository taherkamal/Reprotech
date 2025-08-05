import { 
  LucideIcon, 
  Users,
  Dog,
  Heart,
  Database,
  Activity,
  PawPrint,
  Baby,
  Droplets,
  Syringe,
  Stethoscope,
  Microscope,
  Zap,
  Target,
  FlaskConical,
  Snowflake,
  Droplet,
  Brain,
  Eye,
  Dna,
  Grid,
  Building,
  DollarSign,
  Package,
  ShoppingCart,
  BarChart3,
  TrendingUp,
  BarChart,
  Settings,
  Shield,
  TestTube,
  UserPlus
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

// FULL SYSTEM CONFIGURATION
// All modules available
export const workflowConfig: WorkflowGroup[] = [
  {
    id: 'animal-management',
    title: 'Animal Management',
    titleKey: 'workflows.animalManagement',
    icon: PawPrint,
    gradient: 'from-blue-600 to-cyan-600',
    workflow: 'Animal Management System',
    description: 'Comprehensive animal database and tracking system',
    items: [
      {
        id: 'animals',
        title: 'Animal Database',
        titleKey: 'workflows.animals',
        href: '/modules/animals',
        icon: Database,
        description: 'Manage animal records and information',
        priority: 1
      },
      {
        id: 'ultrasound',
        title: 'Ultrasonography',
        titleKey: 'workflows.ultrasound',
        href: '/modules/ultrasound',
        icon: Activity,
        description: 'Ultrasound examination and monitoring',
        priority: 2
      },
      {
        id: 'breeding',
        title: 'Breeding Management',
        titleKey: 'workflows.breeding',
        href: '/modules/breeding',
        icon: Heart,
        description: 'Breeding records and genetic tracking',
        priority: 3
      },
      {
        id: 'embryo-transfer',
        title: 'Embryo Transfer',
        titleKey: 'workflows.embryoTransfer',
        href: '/modules/embryo-transfer',
        icon: Baby,
        description: 'Embryo transfer and pregnancy monitoring',
        priority: 4
      },
      {
        id: 'flushing',
        title: 'Flushing',
        titleKey: 'workflows.flushing',
        href: '/modules/flushing',
        icon: Droplets,
        description: 'Embryo flushing procedures',
        priority: 5
      },
      {
        id: 'vaccinations',
        title: 'Vaccinations',
        titleKey: 'workflows.vaccinations',
        href: '/modules/vaccinations',
        icon: Syringe,
        description: 'Vaccination schedules and records',
        priority: 6
      },
      {
        id: 'internal-medicine',
        title: 'Internal Medicine',
        titleKey: 'workflows.internalMedicine',
        href: '/modules/internal-medicine',
        icon: Stethoscope,
        description: 'Medical treatments and procedures',
        priority: 7
      },
      {
        id: 'lab-results',
        title: 'Lab Results',
        titleKey: 'workflows.labResults',
        href: '/modules/lab-results',
        icon: Microscope,
        description: 'Laboratory test results and analysis',
        priority: 8
      }
    ]
  },
  {
    id: 'customer-management',
    title: 'Customer Management',
    titleKey: 'workflows.customerManagement',
    icon: Users,
    gradient: 'from-green-600 to-emerald-600',
    workflow: 'Customer Management System',
    description: 'Customer relationship and business management',
    items: [
      {
        id: 'customers',
        title: 'Customer Database',
        titleKey: 'workflows.customers',
        href: '/modules/customers',
        icon: UserPlus,
        description: 'Manage customer information and relationships',
        priority: 1
      }
    ]
  },

  {
    id: 'laboratory',
    title: 'Laboratory',
    titleKey: 'workflows.laboratory',
    icon: Microscope,
    gradient: 'from-purple-600 to-violet-600',
    workflow: 'Laboratory Management System',
    description: 'Laboratory and research management',
    items: [
      {
        id: 'sample-management',
        title: 'Sample Management',
        titleKey: 'workflows.sampleManagement',
        href: '/modules/sample-management',
        icon: FlaskConical,
        description: 'Biological sample tracking',
        priority: 1
      },
      {
        id: 'biobank',
        title: 'Biobank',
        titleKey: 'workflows.biobank',
        href: '/modules/biobank',
        icon: Snowflake,
        description: 'Cryopreservation and storage',
        priority: 2
      },
      {
        id: 'semen-management',
        title: 'Semen Management',
        titleKey: 'workflows.semenManagement',
        href: '/modules/semen-management',
        icon: Droplet,
        description: 'Semen collection and analysis',
        priority: 3
      }
    ]
  },
  {
    id: 'genomics',
    title: 'Genomics',
    titleKey: 'workflows.genomics',
    icon: TestTube,
    gradient: 'from-indigo-600 to-blue-600',
    workflow: 'Genomics Analysis System',
    description: 'Genetic analysis and research',
    items: [
      {
        id: 'genomic-intelligence',
        title: 'Genomic Intelligence',
        titleKey: 'workflows.genomicIntelligence',
        href: '/modules/genomic-intelligence',
        icon: Brain,
        description: 'Advanced genetic analysis',
        priority: 1
      },
      {
        id: 'phenotype',
        title: 'Phenotype',
        titleKey: 'workflows.phenotype',
        href: '/modules/phenotype',
        icon: Eye,
        description: 'Phenotypic data management',
        priority: 2
      },
      {
        id: 'genotype',
        title: 'Genotype',
        titleKey: 'workflows.genotype',
        href: '/modules/genotype',
        icon: Dna,
        description: 'Genotypic data management',
        priority: 3
      },
      {
        id: 'beadchip-mappings',
        title: 'BeadChip Mappings',
        titleKey: 'workflows.beadchipMappings',
        href: '/modules/beadchip-mappings',
        icon: Grid,
        description: 'SNP chip data analysis',
        priority: 4
      }
    ]
  },
  {
    id: 'business',
    title: 'Business Management',
    titleKey: 'workflows.business',
    icon: Building,
    gradient: 'from-orange-600 to-amber-600',
    workflow: 'Business Management System',
    description: 'Business operations and administration',
    items: [
      {
        id: 'finance',
        title: 'Finance',
        titleKey: 'workflows.finance',
        href: '/modules/finance',
        icon: DollarSign,
        description: 'Financial management and accounting',
        priority: 1
      },
      {
        id: 'human-resources',
        title: 'Human Resources',
        titleKey: 'workflows.humanResources',
        href: '/modules/human-resources',
        icon: Users,
        description: 'Employee and HR management',
        priority: 2
      },
      {
        id: 'inventory',
        title: 'Inventory',
        titleKey: 'workflows.inventory',
        href: '/modules/inventory',
        icon: Package,
        description: 'Inventory and supply management',
        priority: 3
      },
      {
        id: 'procurement',
        title: 'Procurement',
        titleKey: 'workflows.procurement',
        href: '/modules/procurement',
        icon: ShoppingCart,
        description: 'Procurement and supplier management',
        priority: 4
      }
    ]
  },
  {
    id: 'analytics',
    title: 'Analytics & Reports',
    titleKey: 'workflows.analytics',
    icon: BarChart3,
    gradient: 'from-cyan-600 to-teal-600',
    workflow: 'Analytics System',
    description: 'Data analysis and reporting',
    items: [
      {
        id: 'analytics-dashboard',
        title: 'Analytics Dashboard',
        titleKey: 'workflows.analyticsDashboard',
        href: '/modules/analytics-dashboard',
        icon: TrendingUp,
        description: 'Comprehensive analytics and insights',
        priority: 1
      },
      {
        id: 'farm-analytics',
        title: 'Farm Analytics',
        titleKey: 'workflows.farmAnalytics',
        href: '/modules/farm-analytics',
        icon: BarChart,
        description: 'Farm performance analytics',
        priority: 2
      },
      {
        id: 'realtime-monitoring',
        title: 'Real-time Monitoring',
        titleKey: 'workflows.realtimeMonitoring',
        href: '/modules/realtime-monitoring',
        icon: Activity,
        description: 'Live system monitoring',
        priority: 3
      }
    ]
  },
  {
    id: 'admin',
    title: 'Administration',
    titleKey: 'workflows.admin',
    icon: Settings,
    gradient: 'from-gray-600 to-slate-600',
    workflow: 'Administration System',
    description: 'System administration and settings',
    items: [
      {
        id: 'admin-dashboard',
        title: 'Admin Dashboard',
        titleKey: 'workflows.adminDashboard',
        href: '/modules/admin',
        icon: Shield,
        description: 'System administration',
        priority: 1
      },
      {
        id: 'settings',
        title: 'Settings',
        titleKey: 'workflows.settings',
        href: '/modules/settings',
        icon: Settings,
        description: 'System configuration',
        priority: 2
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
