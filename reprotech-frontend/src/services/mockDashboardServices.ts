import { useState, useEffect } from 'react';
import { StatCardProps } from '../shared/components/dashboard/StatCard';
import { TimelineEvent, ChartDataPoint } from '../shared/components/dashboard/ActivityTimeline';
import { TableRow } from '../shared/components/dashboard/SummaryTable';

// Mock data generation utilities
const generateRandomValue = (min: number, max: number) => 
  Math.floor(Math.random() * (max - min + 1)) + min;

const generateRandomTrend = () => 
  Math.random() > 0.5 ? 'up' : 'down';

const generateRandomDate = (daysAgo: number) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString();
};

// Dashboard role types
export type DashboardRole = 'admin' | 'finance' | 'hr' | 'repro' | 'lab' | 'sales' | 'vet';

// KPI data interface
export interface DashboardKPI extends Omit<StatCardProps, 'loading' | 'error'> {
  id: string;
}

// Activity data interface
export interface DashboardActivity extends TableRow {
  module: string;
  action: string;
  user: string;
  timestamp: string;
  status: 'completed' | 'pending' | 'failed';
  details?: string;
}

// Mock KPI data generators
const generateAdminKPIs = (): DashboardKPI[] => [
  {
    id: 'total-users',
    title: 'Total Users',
    value: generateRandomValue(45, 65),
    previousValue: generateRandomValue(40, 60),
    suffix: '',
    color: 'blue',
    trend: generateRandomTrend()
  },
  {
    id: 'active-sessions',
    title: 'Active Sessions',
    value: generateRandomValue(12, 28),
    previousValue: generateRandomValue(10, 25),
    suffix: '',
    color: 'green',
    trend: generateRandomTrend()
  },
  {
    id: 'system-uptime',
    title: 'System Uptime',
    value: '99.8',
    previousValue: 99.5,
    suffix: '%',
    color: 'purple',
    trend: 'up'
  },
  {
    id: 'storage-used',
    title: 'Storage Used',
    value: generateRandomValue(65, 85),
    previousValue: generateRandomValue(60, 80),
    suffix: '%',
    color: 'yellow',
    trend: generateRandomTrend()
  }
];

const generateFinanceKPIs = (): DashboardKPI[] => [
  {
    id: 'monthly-revenue',
    title: 'Monthly Revenue',
    value: generateRandomValue(450000, 650000),
    previousValue: generateRandomValue(400000, 600000),
    prefix: '$',
    color: 'green',
    trend: generateRandomTrend(),
    decimals: 0
  },
  {
    id: 'outstanding-invoices',
    title: 'Outstanding Invoices',
    value: generateRandomValue(25, 45),
    previousValue: generateRandomValue(20, 40),
    suffix: '',
    color: 'red',
    trend: generateRandomTrend()
  },
  {
    id: 'profit-margin',
    title: 'Profit Margin',
    value: generateRandomValue(15, 25),
    previousValue: generateRandomValue(12, 22),
    suffix: '%',
    color: 'blue',
    trend: generateRandomTrend()
  },
  {
    id: 'cash-flow',
    title: 'Cash Flow',
    value: generateRandomValue(85000, 125000),
    previousValue: generateRandomValue(80000, 120000),
    prefix: '$',
    color: 'purple',
    trend: generateRandomTrend(),
    decimals: 0
  }
];

const generateHRKPIs = (): DashboardKPI[] => [
  {
    id: 'total-employees',
    title: 'Total Employees',
    value: generateRandomValue(180, 220),
    previousValue: generateRandomValue(175, 215),
    suffix: '',
    color: 'blue',
    trend: generateRandomTrend()
  },
  {
    id: 'attendance-rate',
    title: 'Attendance Rate',
    value: generateRandomValue(92, 98),
    previousValue: generateRandomValue(90, 96),
    suffix: '%',
    color: 'green',
    trend: generateRandomTrend()
  },
  {
    id: 'open-positions',
    title: 'Open Positions',
    value: generateRandomValue(8, 18),
    previousValue: generateRandomValue(5, 15),
    suffix: '',
    color: 'yellow',
    trend: generateRandomTrend()
  },
  {
    id: 'employee-satisfaction',
    title: 'Employee Satisfaction',
    value: generateRandomValue(82, 92),
    previousValue: generateRandomValue(80, 90),
    suffix: '%',
    color: 'purple',
    trend: generateRandomTrend()
  }
];

const generateReproKPIs = (): DashboardKPI[] => [
  {
    id: 'pregnancy-rate',
    title: 'Pregnancy Rate',
    value: generateRandomValue(75, 85),
    previousValue: generateRandomValue(70, 80),
    suffix: '%',
    color: 'green',
    trend: generateRandomTrend()
  },
  {
    id: 'embryo-transfers',
    title: 'Embryo Transfers',
    value: generateRandomValue(35, 55),
    previousValue: generateRandomValue(30, 50),
    suffix: '',
    color: 'blue',
    trend: generateRandomTrend()
  },
  {
    id: 'active-donors',
    title: 'Active Donors',
    value: generateRandomValue(85, 115),
    previousValue: generateRandomValue(80, 110),
    suffix: '',
    color: 'purple',
    trend: generateRandomTrend()
  },
  {
    id: 'conception-rate',
    title: 'Conception Rate',
    value: generateRandomValue(68, 78),
    previousValue: generateRandomValue(65, 75),
    suffix: '%',
    color: 'indigo',
    trend: generateRandomTrend()
  }
];

const generateLabKPIs = (): DashboardKPI[] => [
  {
    id: 'samples-processed',
    title: 'Samples Processed',
    value: generateRandomValue(280, 380),
    previousValue: generateRandomValue(250, 350),
    suffix: '',
    color: 'blue',
    trend: generateRandomTrend()
  },
  {
    id: 'test-accuracy',
    title: 'Test Accuracy',
    value: generateRandomValue(96, 99),
    previousValue: generateRandomValue(95, 98),
    suffix: '%',
    color: 'green',
    trend: generateRandomTrend()
  },
  {
    id: 'pending-results',
    title: 'Pending Results',
    value: generateRandomValue(15, 35),
    previousValue: generateRandomValue(10, 30),
    suffix: '',
    color: 'yellow',
    trend: generateRandomTrend()
  },
  {
    id: 'equipment-uptime',
    title: 'Equipment Uptime',
    value: generateRandomValue(94, 99),
    previousValue: generateRandomValue(92, 97),
    suffix: '%',
    color: 'purple',
    trend: generateRandomTrend()
  }
];

const generateSalesKPIs = (): DashboardKPI[] => [
  {
    id: 'monthly-sales',
    title: 'Monthly Sales',
    value: generateRandomValue(125, 175),
    previousValue: generateRandomValue(115, 165),
    suffix: '',
    color: 'green',
    trend: generateRandomTrend()
  },
  {
    id: 'conversion-rate',
    title: 'Conversion Rate',
    value: generateRandomValue(15, 25),
    previousValue: generateRandomValue(12, 22),
    suffix: '%',
    color: 'blue',
    trend: generateRandomTrend()
  },
  {
    id: 'active-leads',
    title: 'Active Leads',
    value: generateRandomValue(85, 125),
    previousValue: generateRandomValue(80, 120),
    suffix: '',
    color: 'purple',
    trend: generateRandomTrend()
  },
  {
    id: 'customer-satisfaction',
    title: 'Customer Satisfaction',
    value: generateRandomValue(88, 96),
    previousValue: generateRandomValue(85, 93),
    suffix: '%',
    color: 'indigo',
    trend: generateRandomTrend()
  }
];

const generateVetKPIs = (): DashboardKPI[] => [
  {
    id: 'animals-examined',
    title: 'Animals Examined',
    value: generateRandomValue(145, 185),
    previousValue: generateRandomValue(135, 175),
    suffix: '',
    color: 'blue',
    trend: generateRandomTrend()
  },
  {
    id: 'health-score',
    title: 'Average Health Score',
    value: generateRandomValue(85, 95),
    previousValue: generateRandomValue(82, 92),
    suffix: '%',
    color: 'green',
    trend: generateRandomTrend()
  },
  {
    id: 'vaccinations',
    title: 'Vaccinations',
    value: generateRandomValue(65, 95),
    previousValue: generateRandomValue(60, 90),
    suffix: '',
    color: 'purple',
    trend: generateRandomTrend()
  },
  {
    id: 'treatment-success',
    title: 'Treatment Success',
    value: generateRandomValue(92, 98),
    previousValue: generateRandomValue(90, 96),
    suffix: '%',
    color: 'indigo',
    trend: generateRandomTrend()
  }
];

// Mock activity data generators
const generateActivities = (role: DashboardRole): DashboardActivity[] => {
  const modules = {
    admin: ['User Management', 'System Settings', 'Backup', 'Security'],
    finance: ['Invoicing', 'Payments', 'Budget', 'Reports'],
    hr: ['Employee Records', 'Payroll', 'Recruitment', 'Performance'],
    repro: ['Embryo Transfer', 'Breeding', 'Pregnancy Monitoring', 'Genetics'],
    lab: ['Sample Analysis', 'Test Results', 'Equipment', 'Quality Control'],
    sales: ['Lead Management', 'Customer Relations', 'Proposals', 'Contracts'],
    vet: ['Animal Health', 'Vaccinations', 'Treatment', 'Medical Records']
  };

  const actions = ['Created', 'Updated', 'Deleted', 'Processed', 'Reviewed', 'Approved'];
  const users = ['Dr. Sarah Johnson', 'Mike Chen', 'Lisa Rodriguez', 'Dr. James Wilson', 'Emma Thompson'];
  const statuses: ('completed' | 'pending' | 'failed')[] = ['completed', 'completed', 'completed', 'pending', 'failed'];

  return Array.from({ length: 20 }, (_, index) => ({
    id: `activity-${index}`,
    module: modules[role][Math.floor(Math.random() * modules[role].length)],
    action: actions[Math.floor(Math.random() * actions.length)],
    user: users[Math.floor(Math.random() * users.length)],
    timestamp: generateRandomDate(Math.floor(Math.random() * 7)),
    status: statuses[Math.floor(Math.random() * statuses.length)],
    details: `Additional details for activity ${index + 1}`
  }));
};

// Mock timeline events generator
const generateTimelineEvents = (role: DashboardRole): TimelineEvent[] => {
  const eventTypes = {
    admin: [
      { title: 'User login spike detected', type: 'info' },
      { title: 'Backup completed successfully', type: 'success' },
      { title: 'System update installed', type: 'info' },
      { title: 'Security alert resolved', type: 'warning' }
    ],
    finance: [
      { title: 'Monthly invoice batch processed', type: 'success' },
      { title: 'Payment received from customer', type: 'success' },
      { title: 'Budget variance detected', type: 'warning' },
      { title: 'Financial report generated', type: 'info' }
    ],
    hr: [
      { title: 'New employee onboarded', type: 'success' },
      { title: 'Performance review completed', type: 'info' },
      { title: 'Payroll processed successfully', type: 'success' },
      { title: 'Recruitment milestone reached', type: 'info' }
    ],
    repro: [
      { title: 'Embryo transfer successful', type: 'success' },
      { title: 'Pregnancy confirmed', type: 'success' },
      { title: 'Breeding session scheduled', type: 'info' },
      { title: 'Genetic analysis completed', type: 'info' }
    ],
    lab: [
      { title: 'Sample batch processed', type: 'success' },
      { title: 'Test results validated', type: 'success' },
      { title: 'Equipment calibration due', type: 'warning' },
      { title: 'Quality check passed', type: 'success' }
    ],
    sales: [
      { title: 'New lead converted', type: 'success' },
      { title: 'Proposal submitted', type: 'info' },
      { title: 'Contract signed', type: 'success' },
      { title: 'Customer follow-up scheduled', type: 'info' }
    ],
    vet: [
      { title: 'Health examination completed', type: 'success' },
      { title: 'Vaccination administered', type: 'success' },
      { title: 'Treatment plan updated', type: 'info' },
      { title: 'Medical alert issued', type: 'warning' }
    ]
  };

  const users = ['Dr. Sarah Johnson', 'Mike Chen', 'Lisa Rodriguez', 'Dr. James Wilson', 'Emma Thompson'];

  return Array.from({ length: 15 }, (_, index) => {
    const eventType = eventTypes[role][Math.floor(Math.random() * eventTypes[role].length)];
    return {
      id: `event-${index}`,
      title: eventType.title,
      description: `Detailed description for ${eventType.title.toLowerCase()}`,
      timestamp: generateRandomDate(Math.floor(Math.random() * 14)),
      type: eventType.type as 'success' | 'warning' | 'error' | 'info' | 'neutral',
      category: role,
      user: {
        name: users[Math.floor(Math.random() * users.length)]
      },
      module: role.charAt(0).toUpperCase() + role.slice(1),
      status: 'completed' as const,
      duration: generateRandomValue(30, 300)
    };
  });
};

// Mock chart data generator
const generateChartData = (role: DashboardRole): ChartDataPoint[] => {
  const labels = Array.from({ length: 30 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (29 - i));
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  });

  return labels.map((label, index) => ({
    label,
    value: generateRandomValue(10, 100),
    timestamp: generateRandomDate(29 - index),
    category: role
  }));
};

// Hook implementations
export const useMockKPIs = (role: DashboardRole) => {
  const [kpis, setKpis] = useState<DashboardKPI[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchKPIs = async () => {
      setLoading(true);
      setError(null);

      try {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));

        let data: DashboardKPI[];
        switch (role) {
          case 'admin':
            data = generateAdminKPIs();
            break;
          case 'finance':
            data = generateFinanceKPIs();
            break;
          case 'hr':
            data = generateHRKPIs();
            break;
          case 'repro':
            data = generateReproKPIs();
            break;
          case 'lab':
            data = generateLabKPIs();
            break;
          case 'sales':
            data = generateSalesKPIs();
            break;
          case 'vet':
            data = generateVetKPIs();
            break;
          default:
            data = generateAdminKPIs();
        }

        setKpis(data);
      } catch (err) {
        setError('Failed to load KPI data');
      } finally {
        setLoading(false);
      }
    };

    fetchKPIs();
  }, [role]);

  return { kpis, loading, error, refetch: () => setKpis(prev => [...prev]) };
};

export const useMockActivities = (role: DashboardRole) => {
  const [activities, setActivities] = useState<DashboardActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchActivities = async () => {
      setLoading(true);
      setError(null);

      try {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 300));
        
        const data = generateActivities(role);
        setActivities(data);
      } catch (err) {
        setError('Failed to load activity data');
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, [role]);

  return { activities, loading, error, refetch: () => setActivities(generateActivities(role)) };
};

export const useMockTimeline = (role: DashboardRole) => {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTimeline = async () => {
      setLoading(true);
      setError(null);

      try {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 400));
        
        const eventData = generateTimelineEvents(role);
        const chartDataPoints = generateChartData(role);
        
        setEvents(eventData);
        setChartData(chartDataPoints);
      } catch (err) {
        setError('Failed to load timeline data');
      } finally {
        setLoading(false);
      }
    };

    fetchTimeline();
  }, [role]);

  return { 
    events, 
    chartData, 
    loading, 
    error, 
    refetch: () => {
      setEvents(generateTimelineEvents(role));
      setChartData(generateChartData(role));
    }
  };
}; 