import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  FileText, 
  TrendingUp, 
  BarChart3, 
  PieChart,
  Download,
  Calendar,
  Filter,
  Search,
  Eye,
  RefreshCw,
  Settings,
  Plus,
  Edit,
  Trash2,
  X,
  ArrowRight,
  Building,
  Users,
  Receipt,
  CreditCard,
  Banknote,
  Calculator,
  Target,
  Activity,
  CheckCircle,
  AlertTriangle,
  Info,
  ChevronDown,
  ChevronUp,
  Grid,
  List,
  Star,
  Bookmark,
  Share2,
  Clock,
  Tag,
  Layers,
  Database,
  Zap,
  Brain,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useNotifications } from '@/hooks/useNotifications';

// Financial Report Types
export interface FinancialReport {
  id: string;
  title: string;
  type: FinancialReportType;
  period: ReportPeriod;
  data: any[];
  summary: FinancialSummary;
  metadata: FinancialMetadata;
  createdAt: string;
  updatedAt: string;
  status: ReportStatus;
}

export interface FinancialSummary {
  totalRevenue: number;
  totalExpenses: number;
  netIncome: number;
  grossMargin: number;
  operatingMargin: number;
  profitMargin: number;
  totalAssets: number;
  totalLiabilities: number;
  equity: number;
  cashFlow: number;
  keyMetrics: KeyMetric[];
}

export interface KeyMetric {
  name: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  change: number;
  benchmark?: number;
}

export interface FinancialMetadata {
  currency: string;
  generationTime: number;
  dataQuality: number;
  recordCount: number;
  lastUpdate: string;
  version: string;
}

export interface ReportPeriod {
  start: string;
  end: string;
  type: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
}

export type FinancialReportType = 
  | 'income_statement'
  | 'balance_sheet'
  | 'cash_flow'
  | 'budget_analysis'
  | 'cost_analysis'
  | 'revenue_analysis'
  | 'profitability_analysis'
  | 'department_analysis'
  | 'service_analysis'
  | 'customer_analysis'
  | 'trend_analysis'
  | 'variance_analysis'
  | 'custom';

export type ReportStatus = 'draft' | 'generating' | 'completed' | 'failed';

interface FinancialReferenceProps {
  isOpen: boolean;
  onClose: () => void;
  initialReportType?: FinancialReportType;
  className?: string;
}

// Financial Report Templates
const FINANCIAL_REPORT_TEMPLATES = [
  {
    id: 'income_statement',
    name: 'Income Statement',
    description: 'Comprehensive income statement with revenue, expenses, and profit analysis',
    icon: TrendingUp,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    category: 'Core Financial Reports'
  },
  {
    id: 'balance_sheet',
    name: 'Balance Sheet',
    description: 'Assets, liabilities, and equity snapshot at a specific date',
    icon: Building,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    category: 'Core Financial Reports'
  },
  {
    id: 'cash_flow',
    name: 'Cash Flow Statement',
    description: 'Operating, investing, and financing cash flow activities',
    icon: Banknote,
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    category: 'Core Financial Reports'
  },
  {
    id: 'budget_analysis',
    name: 'Budget Analysis',
    description: 'Budget vs actual performance with variance analysis',
    icon: Target,
    color: 'text-orange-600',
    bgColor: 'bg-orange-50',
    category: 'Performance Analysis'
  },
  {
    id: 'cost_analysis',
    name: 'Cost Analysis',
    description: 'Detailed cost breakdown by department, service, and category',
    icon: Calculator,
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    category: 'Cost Management'
  },
  {
    id: 'revenue_analysis',
    name: 'Revenue Analysis',
    description: 'Revenue streams, customer analysis, and growth trends',
    icon: Receipt,
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
    category: 'Revenue Management'
  },
  {
    id: 'profitability_analysis',
    name: 'Profitability Analysis',
    description: 'Profit margins, ROI, and profitability by service/department',
    icon: BarChart3,
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-50',
    category: 'Performance Analysis'
  },
  {
    id: 'department_analysis',
    name: 'Department Analysis',
    description: 'Financial performance breakdown by department',
    icon: Users,
    color: 'text-teal-600',
    bgColor: 'bg-teal-50',
    category: 'Departmental Reports'
  },
  {
    id: 'service_analysis',
    name: 'Service Analysis',
    description: 'Revenue and cost analysis by service type',
    icon: Activity,
    color: 'text-pink-600',
    bgColor: 'bg-pink-50',
    category: 'Service Management'
  },
  {
    id: 'customer_analysis',
    name: 'Customer Analysis',
    description: 'Customer profitability and payment analysis',
    icon: Building,
    color: 'text-cyan-600',
    bgColor: 'bg-cyan-50',
    category: 'Customer Management'
  },
  {
    id: 'trend_analysis',
    name: 'Trend Analysis',
    description: 'Financial trends and forecasting with AI insights',
    icon: TrendingUp,
    color: 'text-violet-600',
    bgColor: 'bg-violet-50',
    category: 'Predictive Analytics'
  },
  {
    id: 'variance_analysis',
    name: 'Variance Analysis',
    description: 'Budget vs actual variance analysis with explanations',
    icon: BarChart3,
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
    category: 'Performance Analysis'
  }
];

export const FinancialReference: React.FC<FinancialReferenceProps> = ({
  isOpen,
  onClose,
  initialReportType,
  className = ''
}) => {
  const { showSuccess, showError, showInfo } = useNotifications();
  const [selectedReportType, setSelectedReportType] = useState<FinancialReportType | null>(initialReportType || null);
  const [reportPeriod, setReportPeriod] = useState<ReportPeriod>({
    start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
    type: 'monthly'
  });
  const [generatedReport, setGeneratedReport] = useState<FinancialReport | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showFilters, setShowFilters] = useState(false);
  const [savedReports, setSavedReports] = useState<FinancialReport[]>([]);

  // Load saved reports
  useEffect(() => {
    const saved = localStorage.getItem('reprotech_financial_reports');
    if (saved) {
      setSavedReports(JSON.parse(saved));
    }
  }, []);

  // Generate financial report
  const generateReport = async () => {
    if (!selectedReportType) return;

    setIsGenerating(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const mockData = generateMockFinancialData(selectedReportType, reportPeriod);
      const summary = calculateFinancialSummary(mockData);
      
      const report: FinancialReport = {
        id: `report_${Date.now()}`,
        title: `${FINANCIAL_REPORT_TEMPLATES.find(t => t.id === selectedReportType)?.name} - ${new Date().toLocaleDateString()}`,
        type: selectedReportType,
        period: reportPeriod,
        data: mockData,
        summary,
        metadata: {
          currency: 'SAR',
          generationTime: 2000,
          dataQuality: 96.2,
          recordCount: mockData.length,
          lastUpdate: new Date().toISOString(),
          version: '1.0.0'
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'completed'
      };
      
      setGeneratedReport(report);
      showSuccess('Financial report generated successfully!');
      
    } catch (error) {
      console.error('Error generating report:', error);
      showError('Failed to generate financial report');
    } finally {
      setIsGenerating(false);
    }
  };

  // Generate mock financial data
  const generateMockFinancialData = (reportType: FinancialReportType, period: ReportPeriod) => {
    const data = [];
    
    switch (reportType) {
      case 'income_statement':
        data.push(
          { account: 'Service Revenue', amount: 1250000, category: 'Revenue', type: 'Operating' },
          { account: 'Product Sales', amount: 850000, category: 'Revenue', type: 'Operating' },
          { account: 'Salaries & Benefits', amount: -650000, category: 'Expense', type: 'Operating' },
          { account: 'Equipment Costs', amount: -320000, category: 'Expense', type: 'Operating' },
          { account: 'Utilities', amount: -45000, category: 'Expense', type: 'Operating' },
          { account: 'Marketing', amount: -85000, category: 'Expense', type: 'Operating' },
          { account: 'Interest Income', amount: 15000, category: 'Revenue', type: 'Non-Operating' },
          { account: 'Interest Expense', amount: -25000, category: 'Expense', type: 'Non-Operating' }
        );
        break;
        
      case 'balance_sheet':
        data.push(
          { account: 'Cash & Cash Equivalents', amount: 450000, category: 'Current Assets', type: 'Asset' },
          { account: 'Accounts Receivable', amount: 320000, category: 'Current Assets', type: 'Asset' },
          { account: 'Inventory', amount: 180000, category: 'Current Assets', type: 'Asset' },
          { account: 'Equipment', amount: 1200000, category: 'Fixed Assets', type: 'Asset' },
          { account: 'Accumulated Depreciation', amount: -350000, category: 'Fixed Assets', type: 'Asset' },
          { account: 'Accounts Payable', amount: 150000, category: 'Current Liabilities', type: 'Liability' },
          { account: 'Long-term Debt', amount: 800000, category: 'Long-term Liabilities', type: 'Liability' },
          { account: 'Owner\'s Equity', amount: 850000, category: 'Equity', type: 'Equity' }
        );
        break;
        
      case 'cash_flow':
        data.push(
          { activity: 'Net Income', amount: 990000, category: 'Operating Activities', type: 'Inflow' },
          { activity: 'Depreciation', amount: 120000, category: 'Operating Activities', type: 'Adjustment' },
          { activity: 'Accounts Receivable Change', amount: -45000, category: 'Operating Activities', type: 'Adjustment' },
          { activity: 'Equipment Purchase', amount: -250000, category: 'Investing Activities', type: 'Outflow' },
          { activity: 'Loan Repayment', amount: -150000, category: 'Financing Activities', type: 'Outflow' },
          { activity: 'Owner Distributions', amount: -100000, category: 'Financing Activities', type: 'Outflow' }
        );
        break;
        
      default:
        // Generate generic financial data
        for (let i = 0; i < 20; i++) {
          data.push({
            id: `item_${i}`,
            name: `Financial Item ${i + 1}`,
            amount: Math.floor(Math.random() * 100000) + 10000,
            category: ['Revenue', 'Expense', 'Asset', 'Liability'][Math.floor(Math.random() * 4)],
            department: ['Operations', 'Administration', 'Marketing', 'R&D'][Math.floor(Math.random() * 4)],
            date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
          });
        }
    }
    
    return data;
  };

  // Calculate financial summary
  const calculateFinancialSummary = (data: any[]): FinancialSummary => {
    const revenue = data.filter(item => item.category === 'Revenue').reduce((sum, item) => sum + item.amount, 0);
    const expenses = Math.abs(data.filter(item => item.category === 'Expense').reduce((sum, item) => sum + item.amount, 0));
    const assets = data.filter(item => item.type === 'Asset').reduce((sum, item) => sum + item.amount, 0);
    const liabilities = data.filter(item => item.type === 'Liability').reduce((sum, item) => sum + item.amount, 0);
    
    return {
      totalRevenue: revenue,
      totalExpenses: expenses,
      netIncome: revenue - expenses,
      grossMargin: ((revenue - expenses) / revenue) * 100,
      operatingMargin: ((revenue - expenses) / revenue) * 100,
      profitMargin: ((revenue - expenses) / revenue) * 100,
      totalAssets: assets,
      totalLiabilities: liabilities,
      equity: assets - liabilities,
      cashFlow: revenue - expenses,
      keyMetrics: [
        { name: 'Revenue Growth', value: 15.2, unit: '%', trend: 'up', change: 2.1 },
        { name: 'Cost Efficiency', value: 87.3, unit: '%', trend: 'up', change: 1.5 },
        { name: 'ROI', value: 22.8, unit: '%', trend: 'up', change: 3.2 },
        { name: 'Debt Ratio', value: 0.45, unit: '', trend: 'down', change: -0.03 }
      ]
    };
  };

  // Export report
  const exportReport = async (format: 'PDF' | 'Excel' | 'CSV') => {
    if (!generatedReport) return;
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      showSuccess(`Report exported as ${format}`);
      
      // Save to localStorage
      const updated = [...savedReports, generatedReport];
      setSavedReports(updated);
      localStorage.setItem('reprotech_financial_reports', JSON.stringify(updated));
      
    } catch (error) {
      showError(`Failed to export report as ${format}`);
    }
  };

  // Filter templates
  const categories = Array.from(new Set(FINANCIAL_REPORT_TEMPLATES.map(t => t.category)));
  const filteredTemplates = FINANCIAL_REPORT_TEMPLATES.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || template.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 z-50 bg-black/50 backdrop-blur-sm ${className}`}>
      <div className="flex items-start justify-center min-h-screen p-4 pt-12">
        <div className="w-full max-w-6xl bg-white rounded-2xl shadow-2xl border border-gray-200 max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-emerald-50 to-green-50">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Financial Reference</h2>
                <p className="text-sm text-gray-600">Generate comprehensive financial reports and analysis</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button onClick={() => setShowFilters(!showFilters)} variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filters
              </Button>
              <Button onClick={onClose} variant="outline" size="sm">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search reports..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  >
                    <option value="All">All Categories</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">View Mode</label>
                  <div className="flex items-center space-x-2">
                    <Button
                      onClick={() => setViewMode('grid')}
                      variant={viewMode === 'grid' ? 'default' : 'outline'}
                      size="sm"
                    >
                      <Grid className="h-4 w-4 mr-2" />
                      Grid
                    </Button>
                    <Button
                      onClick={() => setViewMode('list')}
                      variant={viewMode === 'list' ? 'default' : 'outline'}
                      size="sm"
                    >
                      <List className="h-4 w-4 mr-2" />
                      List
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            {!selectedReportType ? (
              <div className="p-6">
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Select Report Type</h3>
                  <p className="text-gray-600">Choose the type of financial report you want to generate</p>
                </div>

                <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
                  {filteredTemplates.map(template => {
                    const Icon = template.icon;
                    return (
                      <Card
                        key={template.id}
                        className="cursor-pointer hover:shadow-lg transition-all"
                        onClick={() => setSelectedReportType(template.id as FinancialReportType)}
                      >
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <div className={`p-2 rounded-lg ${template.bgColor}`}>
                              <Icon className={`h-6 w-6 ${template.color}`} />
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {template.category}
                            </Badge>
                          </div>
                          <CardTitle className="text-lg">{template.name}</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-gray-600 mb-4">{template.description}</p>
                          <div className="flex justify-end">
                            <ArrowRight className="h-4 w-4 text-gray-400" />
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            ) : !generatedReport ? (
              <div className="p-6">
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Configure Report Parameters</h3>
                  <p className="text-gray-600">
                    Set parameters for {FINANCIAL_REPORT_TEMPLATES.find(t => t.id === selectedReportType)?.name}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Report Period</label>
                    <select
                      value={reportPeriod.type}
                      onChange={(e) => setReportPeriod({ ...reportPeriod, type: e.target.value as any })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="quarterly">Quarterly</option>
                      <option value="yearly">Yearly</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="date"
                        value={reportPeriod.start}
                        onChange={(e) => setReportPeriod({ ...reportPeriod, start: e.target.value })}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                      <input
                        type="date"
                        value={reportPeriod.end}
                        onChange={(e) => setReportPeriod({ ...reportPeriod, end: e.target.value })}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-between">
                  <Button
                    onClick={() => setSelectedReportType(null)}
                    variant="outline"
                  >
                    Back to Templates
                  </Button>
                  <Button
                    onClick={generateReport}
                    disabled={isGenerating}
                  >
                    {isGenerating ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        Generate Report
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="p-6">
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Financial Report</h3>
                  <p className="text-gray-600">{generatedReport.title}</p>
                </div>

                {/* Financial Summary */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <Card>
                    <CardContent className="p-4">
                      <div className="text-2xl font-bold text-green-600">
                        {generatedReport.summary.totalRevenue.toLocaleString()} {generatedReport.metadata.currency}
                      </div>
                      <div className="text-sm text-gray-600">Total Revenue</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="text-2xl font-bold text-red-600">
                        {generatedReport.summary.totalExpenses.toLocaleString()} {generatedReport.metadata.currency}
                      </div>
                      <div className="text-sm text-gray-600">Total Expenses</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="text-2xl font-bold text-blue-600">
                        {generatedReport.summary.netIncome.toLocaleString()} {generatedReport.metadata.currency}
                      </div>
                      <div className="text-sm text-gray-600">Net Income</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="text-2xl font-bold text-purple-600">
                        {generatedReport.summary.profitMargin.toFixed(1)}%
                      </div>
                      <div className="text-sm text-gray-600">Profit Margin</div>
                    </CardContent>
                  </Card>
                </div>

                {/* Key Metrics */}
                <div className="mb-6">
                  <h4 className="font-medium text-gray-900 mb-4">Key Metrics</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {generatedReport.summary.keyMetrics.map((metric, index) => (
                      <div key={index} className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-700">{metric.name}</span>
                          <div className={`flex items-center ${
                            metric.trend === 'up' ? 'text-green-600' : 
                            metric.trend === 'down' ? 'text-red-600' : 'text-gray-600'
                          }`}>
                            <TrendingUp className="h-3 w-3 mr-1" />
                            <span className="text-xs">{metric.change > 0 ? '+' : ''}{metric.change}{metric.unit}</span>
                          </div>
                        </div>
                        <div className="text-lg font-semibold text-gray-900">
                          {metric.value.toLocaleString()}{metric.unit}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Data Table */}
                <div className="mb-6">
                  <h4 className="font-medium text-gray-900 mb-4">Report Data</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-200">
                          {generatedReport.data.length > 0 && Object.keys(generatedReport.data[0]).map(key => (
                            <th key={key} className="text-left py-2 px-4 font-medium text-gray-900">
                              {key.charAt(0).toUpperCase() + key.slice(1)}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {generatedReport.data.slice(0, 10).map((row, index) => (
                          <tr key={index} className="border-b border-gray-100">
                            {Object.entries(row).map(([key, value], cellIndex) => (
                              <td key={cellIndex} className="py-2 px-4 text-gray-600">
                                {key === 'amount' ? 
                                  `${typeof value === 'number' ? value.toLocaleString() : value} ${generatedReport.metadata.currency}` :
                                  String(value)
                                }
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Export Options */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <Button onClick={() => exportReport('PDF')} variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Export PDF
                    </Button>
                    <Button onClick={() => exportReport('Excel')} variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Export Excel
                    </Button>
                    <Button onClick={() => exportReport('CSV')} variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Export CSV
                    </Button>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button onClick={() => {
                      setSelectedReportType(null);
                      setGeneratedReport(null);
                    }} variant="outline">
                      Generate New Report
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}; 