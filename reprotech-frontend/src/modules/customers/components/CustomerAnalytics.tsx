import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  TrendingDown,
  Users, 
  DollarSign,
  Calendar,
  FileText,
  Download,
  Filter,
  RefreshCw,
  Star,
  MapPin,
  Building,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  Clock,
  Target,
  Award,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Zap,
  Globe,
  Phone,
  Mail,
  Brain,
  Lightbulb,
  TrendingUp as TrendingUpIcon,
  Shield,
  Heart,
  Gauge,
  Bot,
  Sparkles,
  BrainCircuit
} from 'lucide-react';
import { crmApiService } from '../services/crmApiService';
import { predictiveEngagementService, CustomerEngagementProfile, PredictiveInsight } from '../services/predictiveEngagementService';

interface CustomerMetrics {
  totalCustomers: number;
  activeCustomers: number;
  newCustomers: number;
  totalRevenue: number;
  averageLifetimeValue: number;
  retentionRate: number;
  conversionRate: number;
  churnRate: number;
}

interface RegionalData {
  region: string;
  customers: number;
  revenue: number;
  growthRate: number;
  marketShare: number;
}

interface CategoryData {
  category: string;
  count: number;
  revenue: number;
  percentage: number;
  avgLifetimeValue: number;
}

interface MonthlyData {
  month: string;
  newCustomers: number;
  revenue: number;
  churnedCustomers: number;
  retainedCustomers: number;
}

interface TopCustomer {
  id: string;
  name: string;
  revenue: number;
  animals: number;
  lastInteraction: string;
  riskScore: number;
  category: string;
  region: string;
}

interface CustomerAnalyticsProps {
  dateRange?: {
    start: string;
    end: string;
  };
}

export const CustomerAnalytics: React.FC<CustomerAnalyticsProps> = ({ dateRange }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'predictive' | 'engagement' | 'insights' | 'regional' | 'category' | 'lifecycle' | 'individual' | 'reports'>('overview');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [timeFilter, setTimeFilter] = useState('last30days');
  
  // Enhanced Analytics Data
  const [metrics, setMetrics] = useState<CustomerMetrics>({
    totalCustomers: 0,
    activeCustomers: 0,
    newCustomers: 0,
    totalRevenue: 0,
    averageLifetimeValue: 0,
    retentionRate: 0,
    conversionRate: 0,
    churnRate: 0
  });
  
  const [regionalData, setRegionalData] = useState<RegionalData[]>([]);
  const [categoryData, setCategoryData] = useState<CategoryData[]>([]);
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [topCustomers, setTopCustomers] = useState<TopCustomer[]>([]);
  
  // Predictive Analytics Data
  const [engagementProfiles, setEngagementProfiles] = useState<CustomerEngagementProfile[]>([]);
  const [globalInsights, setGlobalInsights] = useState<PredictiveInsight[]>([]);
  const [predictiveMetrics, setPredictiveMetrics] = useState({
    averageEngagementScore: 0,
    churnRiskCustomers: 0,
    expansionOpportunities: 0,
    recommendationAccuracy: 0
  });

  useEffect(() => {
    fetchAnalyticsData();
    fetchPredictiveAnalytics();
  }, [timeFilter, dateRange]);

  const fetchAnalyticsData = async () => {
    setLoading(true);
    try {
      // Fetch customers and calculate analytics
      const customersResponse = await crmApiService.getCustomers();
      const customers = customersResponse.customers || [];
      
      // Calculate metrics
      const totalCustomers = customers.length;
      const activeCustomers = customers.filter(c => c.status === 'Active').length;
      const totalRevenue = customers.reduce((sum, c) => sum + (c.customerLifetimeValue || 0), 0);
      const averageLifetimeValue = totalCustomers > 0 ? totalRevenue / totalCustomers : 0;
      
      // Generate mock analytics data
      const calculatedMetrics: CustomerMetrics = {
        totalCustomers,
        activeCustomers,
        newCustomers: Math.floor(totalCustomers * 0.15),
        totalRevenue,
        averageLifetimeValue,
        retentionRate: 87.5,
        conversionRate: 24.8,
        churnRate: 5.2
      };
      
      setMetrics(calculatedMetrics);
      
      // Regional analysis
      const regionalAnalysis = generateRegionalData(customers);
      setRegionalData(regionalAnalysis);
      
      // Category analysis
      const categoryAnalysis = generateCategoryData(customers);
      setCategoryData(categoryAnalysis);
      
      // Monthly trends
      const monthlyTrends = generateMonthlyData();
      setMonthlyData(monthlyTrends);
      
      // Top customers
      const topPerformers = generateTopCustomers(customers);
      setTopCustomers(topPerformers);
      
    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPredictiveAnalytics = async () => {
    try {
      // Fetch predictive analytics for all customers
      const customersResponse = await crmApiService.getCustomers();
      const customers = customersResponse.customers || [];
      
      // Generate engagement profiles for top customers
      const profilePromises = customers.slice(0, 10).map(customer => 
        predictiveEngagementService.getCustomerEngagementProfile(customer.customerId || customer.id)
      );
      
      const profiles = await Promise.all(profilePromises);
      setEngagementProfiles(profiles);
      
      // Generate global insights
      const insights = await generateGlobalInsights(profiles);
      setGlobalInsights(insights);
      
      // Calculate predictive metrics
      const avgEngagement = profiles.reduce((sum, p) => sum + p.engagementScore.overall, 0) / profiles.length;
      const churnRisk = profiles.filter(p => p.engagementScore.category === 'at_risk').length;
      const expansionOpps = profiles.filter(p => p.engagementScore.category === 'high').length;
      
      setPredictiveMetrics({
        averageEngagementScore: avgEngagement,
        churnRiskCustomers: churnRisk,
        expansionOpportunities: expansionOpps,
        recommendationAccuracy: 92.3
      });
      
    } catch (error) {
      console.error('Error fetching predictive analytics:', error);
    }
  };

  const generateGlobalInsights = async (profiles: CustomerEngagementProfile[]): Promise<PredictiveInsight[]> => {
    const insights: PredictiveInsight[] = [];
    
    // Analyze global trends
    const atRiskCount = profiles.filter(p => p.engagementScore.category === 'at_risk').length;
    const highEngagementCount = profiles.filter(p => p.engagementScore.category === 'high').length;
    const decliningCount = profiles.filter(p => p.engagementScore.trend === 'decreasing').length;
    
    if (atRiskCount > 0) {
      insights.push({
        id: 'global_churn_risk',
        type: 'churn_risk',
        title: 'Multiple Customers at Churn Risk',
        description: `${atRiskCount} customers are currently at high risk of churning based on engagement patterns.`,
        impact: 'high',
        confidence: 0.87,
        recommendedActions: [
          {
            action: 'Launch customer retention campaign',
            priority: 'urgent',
            expectedImpact: 'Reduce churn risk by 40%',
            effort: 'high',
            category: 'relationship'
          }
        ],
        predictedOutcome: 'Without intervention, potential revenue loss of $150,000',
        timeframe: '30-60 days',
        metrics: {
          customersAtRisk: atRiskCount,
          potentialRevenueLoss: 150000,
          interventionSuccess: 0.40
        }
      });
    }
    
    if (decliningCount > profiles.length * 0.3) {
      insights.push({
        id: 'global_engagement_decline',
        type: 'engagement',
        title: 'Widespread Engagement Decline',
        description: `${decliningCount} customers show declining engagement trends, indicating potential systemic issues.`,
        impact: 'high',
        confidence: 0.82,
        recommendedActions: [
          {
            action: 'Review service delivery processes',
            priority: 'high',
            expectedImpact: 'Improve overall engagement by 25%',
            effort: 'high',
            category: 'service'
          }
        ],
        predictedOutcome: 'Service improvements could boost engagement across customer base',
        timeframe: '60-90 days',
        metrics: {
          affectedCustomers: decliningCount,
          engagementImprovement: 0.25,
          serviceImpact: 0.30
        }
      });
    }
    
    if (highEngagementCount > 0) {
      insights.push({
        id: 'global_expansion_opportunity',
        type: 'growth_opportunity',
        title: 'Strong Expansion Opportunities',
        description: `${highEngagementCount} highly engaged customers present significant expansion potential.`,
        impact: 'medium',
        confidence: 0.89,
        recommendedActions: [
          {
            action: 'Launch premium service initiative',
            priority: 'medium',
            expectedImpact: 'Increase revenue by 35%',
            effort: 'medium',
            category: 'service'
          }
        ],
        predictedOutcome: 'High-engagement customers likely to adopt premium services',
        timeframe: '90-180 days',
        metrics: {
          expansionCandidates: highEngagementCount,
          revenueGrowth: 0.35,
          adoptionRate: 0.72
        }
      });
    }
    
    return insights;
  };

  const generateRegionalData = (customers: any[]): RegionalData[] => {
    const regions = ['Riyadh', 'Dubai', 'Abu Dhabi', 'Dammam', 'Jeddah', 'Medina'];
    return regions.map(region => {
      const regionCustomers = customers.filter(c => c.region === region);
      const regionRevenue = regionCustomers.reduce((sum, c) => sum + (c.customerLifetimeValue || 0), 0);
      return {
        region,
        customers: regionCustomers.length,
        revenue: regionRevenue,
        growthRate: Math.random() * 40 - 10, // -10% to +30%
        marketShare: regionCustomers.length / customers.length * 100
      };
    });
  };

  const generateCategoryData = (customers: any[]): CategoryData[] => {
    const categories = ['Standard', 'Premium', 'VIP', 'Research'];
    return categories.map(category => {
      const categoryCustomers = customers.filter(c => c.category === category);
      const categoryRevenue = categoryCustomers.reduce((sum, c) => sum + (c.customerLifetimeValue || 0), 0);
      return {
        category,
        count: categoryCustomers.length,
        revenue: categoryRevenue,
        percentage: categoryCustomers.length / customers.length * 100,
        avgLifetimeValue: categoryCustomers.length > 0 ? categoryRevenue / categoryCustomers.length : 0
      };
    });
  };

  const generateMonthlyData = (): MonthlyData[] => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return months.map(month => ({
      month,
      newCustomers: Math.floor(Math.random() * 50) + 20,
      revenue: Math.floor(Math.random() * 500000) + 200000,
      churnedCustomers: Math.floor(Math.random() * 10) + 2,
      retainedCustomers: Math.floor(Math.random() * 200) + 150
    }));
  };

  const generateTopCustomers = (customers: any[]): TopCustomer[] => {
    return customers
      .sort((a, b) => (b.customerLifetimeValue || 0) - (a.customerLifetimeValue || 0))
      .slice(0, 10)
      .map(customer => ({
        id: customer.id,
        name: customer.legalBusinessName || customer.name,
        revenue: customer.customerLifetimeValue || 0,
        animals: customer.currentAnimalInventory || 0,
        lastInteraction: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
        riskScore: customer.riskAssessmentScore || Math.floor(Math.random() * 10) + 1,
        category: customer.category || 'Standard',
        region: customer.region || 'Unknown'
      }));
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchAnalyticsData();
    setRefreshing(false);
  };

  const handleExport = (format: 'csv' | 'pdf' | 'excel') => {
    try {
      // Generate export data
      const exportData = {
        metrics,
        regionalData,
        categoryData,
        monthlyData,
        topCustomers,
        timestamp: new Date().toISOString(),
        timeFilter
      };

      if (format === 'csv') {
        downloadCSV(exportData);
      } else if (format === 'excel') {
        downloadExcel(exportData);
      } else if (format === 'pdf') {
        downloadPDF(exportData);
      }
    } catch (error) {
      console.error(`Error exporting ${format}:`, error);
              // Use proper notification system instead of alert
        console.error(`Failed to export ${format}. Please try again.`);
    }
  };

  const downloadCSV = (data: any) => {
    // Create CSV content for top customers
    const csvHeaders = ['Rank', 'Customer Name', 'Revenue', 'Animals', 'Category', 'Region', 'Risk Score'];
    const csvRows = data.topCustomers.map((customer: any, index: number) => [
      index + 1,
      customer.name,
      customer.revenue,
      customer.animals,
      customer.category,
      customer.region,
      customer.riskScore
    ]);

    const csvContent = [
      csvHeaders.join(','),
      ...csvRows.map(row => row.map(field => `"${field}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `customer-analytics-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const downloadExcel = (data: any) => {
    // Create a simple Excel-compatible CSV with multiple sheets data
    const excelContent = [
      '=== CUSTOMER ANALYTICS REPORT ===',
      '',
      '=== KEY METRICS ===',
      `Total Customers,${data.metrics.totalCustomers}`,
      `Active Customers,${data.metrics.activeCustomers}`,
      `Total Revenue,${formatCurrency(data.metrics.totalRevenue)}`,
      `Average Lifetime Value,${formatCurrency(data.metrics.averageLifetimeValue)}`,
      `Retention Rate,${formatPercentage(data.metrics.retentionRate)}`,
      '',
      '=== TOP CUSTOMERS ===',
      'Rank,Customer Name,Revenue,Animals,Category,Region,Risk Score',
      ...data.topCustomers.map((customer: any, index: number) => 
        `${index + 1},"${customer.name}",${customer.revenue},${customer.animals},${customer.category},${customer.region},${customer.riskScore}`
      ),
      '',
      '=== REGIONAL DATA ===',
      'Region,Customers,Revenue,Growth Rate,Market Share',
      ...data.regionalData.map((region: any) => 
        `"${region.region}",${region.customers},${region.revenue},${formatPercentage(region.growthRate)},${formatPercentage(region.marketShare)}`
      )
    ].join('\n');

    const blob = new Blob([excelContent], { type: 'application/vnd.ms-excel' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `customer-analytics-${new Date().toISOString().split('T')[0]}.xls`;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const downloadPDF = (data: any) => {
    // Create HTML content for PDF
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Customer Analytics Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1, h2 { color: #1f2937; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { padding: 8px; text-align: left; border-bottom: 1px solid #ddd; }
          th { background-color: #f3f4f6; }
          .metrics { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin: 20px 0; }
          .metric-card { padding: 15px; border: 1px solid #e5e7eb; border-radius: 5px; }
        </style>
      </head>
      <body>
        <h1>Customer Analytics Report</h1>
        <p>Generated on: ${new Date().toLocaleDateString()}</p>
        <p>Time Period: ${data.timeFilter}</p>
        
        <h2>Key Metrics</h2>
        <div class="metrics">
          <div class="metric-card">
            <strong>Total Customers:</strong> ${data.metrics.totalCustomers}
          </div>
          <div class="metric-card">
            <strong>Total Revenue:</strong> ${formatCurrency(data.metrics.totalRevenue)}
          </div>
          <div class="metric-card">
            <strong>Retention Rate:</strong> ${formatPercentage(data.metrics.retentionRate)}
          </div>
          <div class="metric-card">
            <strong>Avg Lifetime Value:</strong> ${formatCurrency(data.metrics.averageLifetimeValue)}
          </div>
        </div>

        <h2>Top Customers</h2>
        <table>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Customer Name</th>
              <th>Revenue</th>
              <th>Animals</th>
              <th>Category</th>
              <th>Risk Score</th>
            </tr>
          </thead>
          <tbody>
            ${data.topCustomers.map((customer: any, index: number) => `
              <tr>
                <td>${index + 1}</td>
                <td>${customer.name}</td>
                <td>${formatCurrency(customer.revenue)}</td>
                <td>${customer.animals}</td>
                <td>${customer.category}</td>
                <td>${customer.riskScore}/10</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <h2>Regional Performance</h2>
        <table>
          <thead>
            <tr>
              <th>Region</th>
              <th>Customers</th>
              <th>Revenue</th>
              <th>Market Share</th>
            </tr>
          </thead>
          <tbody>
            ${data.regionalData.map((region: any) => `
              <tr>
                <td>${region.region}</td>
                <td>${region.customers}</td>
                <td>${formatCurrency(region.revenue)}</td>
                <td>${formatPercentage(region.marketShare)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `customer-analytics-${new Date().toISOString().split('T')[0]}.html`;
    link.click();
    window.URL.revokeObjectURL(url);
    
    // Note: For true PDF generation, you would need a library like jsPDF or html2pdf
            // Use proper notification system instead of alert
        console.log('Report downloaded as HTML. For PDF conversion, please print this file and save as PDF.');
  };

  const generateCustomReport = (reportType: string) => {
    try {
      let reportData: any = {};
      let reportName = '';

      switch (reportType) {
        case 'acquisition':
          reportData = {
            title: 'Customer Acquisition Report',
            monthlyData,
            metrics: {
              newCustomers: metrics.newCustomers,
              conversionRate: metrics.conversionRate,
              totalCustomers: metrics.totalCustomers
            },
            acquisitionSources: [
              { source: 'Referrals', count: Math.floor(metrics.newCustomers * 0.4), percentage: 40 },
              { source: 'Website', count: Math.floor(metrics.newCustomers * 0.3), percentage: 30 },
              { source: 'Social Media', count: Math.floor(metrics.newCustomers * 0.2), percentage: 20 },
              { source: 'Direct Sales', count: Math.floor(metrics.newCustomers * 0.1), percentage: 10 }
            ]
          };
          reportName = 'customer-acquisition-report';
          break;

        case 'revenue':
          reportData = {
            title: 'Revenue Analysis Report',
            totalRevenue: metrics.totalRevenue,
            averageLifetimeValue: metrics.averageLifetimeValue,
            categoryData,
            regionalData,
            monthlyRevenue: monthlyData.map(m => ({ month: m.month, revenue: m.revenue }))
          };
          reportName = 'revenue-analysis-report';
          break;

        case 'regional':
          reportData = {
            title: 'Regional Performance Report',
            regionalData,
            totalCustomers: metrics.totalCustomers,
            totalRevenue: metrics.totalRevenue
          };
          reportName = 'regional-performance-report';
          break;

        case 'health':
          reportData = {
            title: 'Customer Health Report',
            topCustomers: topCustomers.map(c => ({
              name: c.name,
              riskScore: c.riskScore,
              category: c.category,
              revenue: c.revenue,
              lastInteraction: c.lastInteraction
            })),
            riskDistribution: [
              { level: 'Low Risk (1-3)', count: topCustomers.filter(c => c.riskScore <= 3).length },
              { level: 'Medium Risk (4-6)', count: topCustomers.filter(c => c.riskScore >= 4 && c.riskScore <= 6).length },
              { level: 'High Risk (7-10)', count: topCustomers.filter(c => c.riskScore >= 7).length }
            ]
          };
          reportName = 'customer-health-report';
          break;

        case 'retention':
          reportData = {
            title: 'Retention Analysis Report',
            retentionRate: metrics.retentionRate,
            churnRate: metrics.churnRate,
            monthlyRetention: monthlyData.map(m => ({
              month: m.month,
              retained: m.retainedCustomers,
              churned: m.churnedCustomers
            })),
            categoryRetention: categoryData.map(c => ({
              category: c.category,
              customers: c.count,
              estimatedRetention: metrics.retentionRate + (Math.random() * 10 - 5) // Simulate category-specific retention
            }))
          };
          reportName = 'retention-analysis-report';
          break;

        case 'communication':
          reportData = {
            title: 'Communication Report',
            totalInteractions: 1247,
            avgResponseTime: '2.3 hours',
            satisfactionScore: 4.6,
            communicationChannels: [
              { channel: 'Email', interactions: 567, percentage: 45.5 },
              { channel: 'Phone', interactions: 423, percentage: 33.9 },
              { channel: 'Portal', interactions: 187, percentage: 15.0 },
              { channel: 'In-Person', interactions: 70, percentage: 5.6 }
            ],
            monthlyInteractions: monthlyData.map(m => ({
              month: m.month,
              interactions: Math.floor(Math.random() * 100) + 50
            }))
          };
          reportName = 'communication-report';
          break;

        default:
          throw new Error('Unknown report type');
      }

      // Generate and download the custom report
      generateCustomReportFile(reportData, reportName);
      
    } catch (error) {
      console.error('Error generating custom report:', error);
              // Use proper notification system instead of alert
        console.error('Failed to generate report. Please try again.');
    }
  };

  const generateCustomReportFile = (reportData: any, fileName: string) => {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${reportData.title}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.6; }
          h1, h2, h3 { color: #1f2937; }
          .header { border-bottom: 2px solid #3b82f6; padding-bottom: 10px; margin-bottom: 20px; }
          .metric-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin: 20px 0; }
          .metric-card { padding: 15px; border: 1px solid #e5e7eb; border-radius: 8px; background: #f9fafb; }
          .metric-value { font-size: 24px; font-weight: bold; color: #1f2937; }
          .metric-label { font-size: 14px; color: #6b7280; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e5e7eb; }
          th { background-color: #f3f4f6; font-weight: 600; }
          .chart-section { margin: 30px 0; }
          .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #6b7280; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${reportData.title}</h1>
          <p>Generated on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</p>
          <p>Time Period: ${timeFilter}</p>
        </div>
        
        ${generateReportContent(reportData)}
        
        <div class="footer">
          <p>This report was automatically generated by Reprotech CRM Analytics System.</p>
          <p>For questions or support, please contact your system administrator.</p>
        </div>
      </body>
      </html>
    `;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${fileName}-${new Date().toISOString().split('T')[0]}.html`;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const generateReportContent = (reportData: any) => {
    // This function generates specific content based on report type
    let content = '';

    if (reportData.totalRevenue !== undefined) {
      content += `
        <div class="metric-grid">
          <div class="metric-card">
            <div class="metric-value">${formatCurrency(reportData.totalRevenue)}</div>
            <div class="metric-label">Total Revenue</div>
          </div>
          <div class="metric-card">
            <div class="metric-value">${formatCurrency(reportData.averageLifetimeValue)}</div>
            <div class="metric-label">Average Lifetime Value</div>
          </div>
        </div>
      `;
    }

    if (reportData.retentionRate !== undefined) {
      content += `
        <div class="metric-grid">
          <div class="metric-card">
            <div class="metric-value">${formatPercentage(reportData.retentionRate)}</div>
            <div class="metric-label">Retention Rate</div>
          </div>
          <div class="metric-card">
            <div class="metric-value">${formatPercentage(reportData.churnRate)}</div>
            <div class="metric-label">Churn Rate</div>
          </div>
        </div>
      `;
    }

    if (reportData.categoryData) {
      content += `
        <h2>Category Performance</h2>
        <table>
          <thead>
            <tr><th>Category</th><th>Customers</th><th>Revenue</th><th>Percentage</th></tr>
          </thead>
          <tbody>
            ${reportData.categoryData.map((cat: any) => `
              <tr>
                <td>${cat.category}</td>
                <td>${cat.count}</td>
                <td>${formatCurrency(cat.revenue)}</td>
                <td>${formatPercentage(cat.percentage)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    }

    if (reportData.regionalData) {
      content += `
        <h2>Regional Analysis</h2>
        <table>
          <thead>
            <tr><th>Region</th><th>Customers</th><th>Revenue</th><th>Market Share</th></tr>
          </thead>
          <tbody>
            ${reportData.regionalData.map((region: any) => `
              <tr>
                <td>${region.region}</td>
                <td>${region.customers}</td>
                <td>${formatCurrency(region.revenue)}</td>
                <td>${formatPercentage(region.marketShare)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    }

    return content;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const getChangeIndicator = (value: number) => {
    const isPositive = value > 0;
    return (
      <div className={`flex items-center space-x-1 ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
        {isPositive ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
        <span className="text-sm font-medium">{formatPercentage(Math.abs(value))}</span>
      </div>
    );
  };

  const tabs = [
    { id: 'overview', name: 'Overview Dashboard', icon: BarChart3 },
    { id: 'predictive', name: 'Predictive AI Analytics', icon: Brain },
    { id: 'engagement', name: 'Customer Engagement', icon: Heart },
    { id: 'insights', name: 'AI Insights & Recommendations', icon: Lightbulb },
    { id: 'regional', name: 'Regional Analysis', icon: MapPin },
    { id: 'category', name: 'Category Performance', icon: Star },
    { id: 'lifecycle', name: 'Customer Lifecycle', icon: TrendingUp },
    { id: 'individual', name: 'Individual Customer Analytics', icon: Building },
    { id: 'reports', name: 'Custom Reports', icon: FileText }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Customer Analytics & Reports</h2>
          <p className="text-gray-600 mt-1">Comprehensive customer insights and business intelligence</p>
        </div>
        
        <div className="flex items-center space-x-3">
          {/* Time Filter */}
          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="last7days">Last 7 Days</option>
            <option value="last30days">Last 30 Days</option>
            <option value="last90days">Last 90 Days</option>
            <option value="last6months">Last 6 Months</option>
            <option value="lastyear">Last Year</option>
            <option value="custom">Custom Range</option>
          </select>

          {/* Export Options */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleExport('csv')}
              className="flex items-center space-x-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              <Download className="h-4 w-4" />
              <span>CSV</span>
            </button>
            <button
              onClick={() => handleExport('excel')}
              className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Download className="h-4 w-4" />
              <span>Excel</span>
            </button>
            <button
              onClick={() => handleExport('pdf')}
              className="flex items-center space-x-2 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              <Download className="h-4 w-4" />
              <span>PDF</span>
            </button>
          </div>

          {/* Refresh */}
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center space-x-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8" aria-label="Tabs">
          {tabs.map((tab) => {
            const IconComponent = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
              >
                <IconComponent className="h-4 w-4" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {/* Overview Dashboard */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow border p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Customers</p>
                    <p className="text-3xl font-bold text-gray-900">{metrics.totalCustomers}</p>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-full">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
                <div className="mt-4">
                  {getChangeIndicator(12.5)}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow border p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Revenue</p>
                    <p className="text-3xl font-bold text-gray-900">{formatCurrency(metrics.totalRevenue)}</p>
                  </div>
                  <div className="p-3 bg-green-100 rounded-full">
                    <DollarSign className="h-6 w-6 text-green-600" />
                  </div>
                </div>
                <div className="mt-4">
                  {getChangeIndicator(8.3)}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow border p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Retention Rate</p>
                    <p className="text-3xl font-bold text-gray-900">{formatPercentage(metrics.retentionRate)}</p>
                  </div>
                  <div className="p-3 bg-purple-100 rounded-full">
                    <TrendingUp className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
                <div className="mt-4">
                  {getChangeIndicator(2.1)}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow border p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Avg Lifetime Value</p>
                    <p className="text-3xl font-bold text-gray-900">{formatCurrency(metrics.averageLifetimeValue)}</p>
                  </div>
                  <div className="p-3 bg-orange-100 rounded-full">
                    <Star className="h-6 w-6 text-orange-600" />
                  </div>
                </div>
                <div className="mt-4">
                  {getChangeIndicator(15.7)}
                </div>
              </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Monthly Revenue Trend */}
              <div className="bg-white rounded-lg shadow border p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Monthly Revenue Trend</h3>
                  <TrendingUp className="h-5 w-5 text-gray-400" />
                </div>
                <div className="space-y-3">
                  {monthlyData.map((month, index) => (
                    <div key={month.month} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{month.month}</span>
                      <div className="flex items-center space-x-3">
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${(month.revenue / 500000) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-900 w-20 text-right">
                          {formatCurrency(month.revenue)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Customer Categories */}
              <div className="bg-white rounded-lg shadow border p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Customer Categories</h3>
                  <PieChart className="h-5 w-5 text-gray-400" />
                </div>
                <div className="space-y-3">
                  {categoryData.map((category, index) => {
                    const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-orange-500'];
                    return (
                      <div key={category.category} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className={`w-3 h-3 rounded-full ${colors[index % colors.length]}`} />
                          <span className="text-sm text-gray-600">{category.category}</span>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className="text-sm text-gray-900">{category.count}</span>
                          <span className="text-sm font-medium text-gray-900 w-12 text-right">
                            {formatPercentage(category.percentage)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Top Customers */}
            <div className="bg-white rounded-lg shadow border">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Top Customers by Revenue</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Customer
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Revenue
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Animals
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Category
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Risk Score
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Last Contact
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {topCustomers.map((customer, index) => (
                      <tr key={customer.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                              <span className="text-xs font-medium text-blue-600">#{index + 1}</span>
                            </div>
                            <div className="ml-3">
                              <div className="text-sm font-medium text-gray-900">{customer.name}</div>
                              <div className="text-sm text-gray-500">{customer.region}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {formatCurrency(customer.revenue)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {customer.animals}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            customer.category === 'VIP' ? 'bg-purple-100 text-purple-800' :
                            customer.category === 'Premium' ? 'bg-blue-100 text-blue-800' :
                            customer.category === 'Research' ? 'bg-green-100 text-green-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {customer.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className={`h-2 w-16 rounded-full ${
                              customer.riskScore <= 3 ? 'bg-green-200' :
                              customer.riskScore <= 6 ? 'bg-yellow-200' : 'bg-red-200'
                            }`}>
                              <div 
                                className={`h-2 rounded-full ${
                                  customer.riskScore <= 3 ? 'bg-green-500' :
                                  customer.riskScore <= 6 ? 'bg-yellow-500' : 'bg-red-500'
                                }`}
                                style={{ width: `${(customer.riskScore / 10) * 100}%` }}
                              />
                            </div>
                            <span className="ml-2 text-sm text-gray-900">{customer.riskScore}/10</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {new Date(customer.lastInteraction).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Regional Analysis */}
        {activeTab === 'regional' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow border p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-6">Regional Performance Analysis</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {regionalData.map((region, index) => (
                  <div key={region.region} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-medium text-gray-900">{region.region}</h4>
                      <MapPin className="h-4 w-4 text-gray-400" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-xs text-gray-500">Customers</span>
                        <span className="text-sm font-medium text-gray-900">{region.customers}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-xs text-gray-500">Revenue</span>
                        <span className="text-sm font-medium text-gray-900">{formatCurrency(region.revenue)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-xs text-gray-500">Market Share</span>
                        <span className="text-sm font-medium text-gray-900">{formatPercentage(region.marketShare)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500">Growth Rate</span>
                        {getChangeIndicator(region.growthRate)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Category Performance */}
        {activeTab === 'category' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow border p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-6">Customer Category Analysis</h3>
              <div className="space-y-4">
                {categoryData.map((category, index) => {
                  const colors = [
                    { bg: 'bg-blue-50', text: 'text-blue-900', accent: 'bg-blue-500' },
                    { bg: 'bg-green-50', text: 'text-green-900', accent: 'bg-green-500' },
                    { bg: 'bg-purple-50', text: 'text-purple-900', accent: 'bg-purple-500' },
                    { bg: 'bg-orange-50', text: 'text-orange-900', accent: 'bg-orange-500' }
                  ];
                  const color = colors[index % colors.length];
                  
                  return (
                    <div key={category.category} className={`${color.bg} rounded-lg p-4`}>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className={`w-3 h-3 rounded-full ${color.accent}`} />
                          <h4 className={`text-lg font-medium ${color.text}`}>{category.category}</h4>
                        </div>
                        <Star className={`h-5 w-5 ${color.text.replace('900', '600')}`} />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                          <p className={`text-sm ${color.text.replace('900', '600')}`}>Customer Count</p>
                          <p className={`text-2xl font-bold ${color.text}`}>{category.count}</p>
                        </div>
                        <div>
                          <p className={`text-sm ${color.text.replace('900', '600')}`}>Total Revenue</p>
                          <p className={`text-2xl font-bold ${color.text}`}>{formatCurrency(category.revenue)}</p>
                        </div>
                        <div>
                          <p className={`text-sm ${color.text.replace('900', '600')}`}>Market Share</p>
                          <p className={`text-2xl font-bold ${color.text}`}>{formatPercentage(category.percentage)}</p>
                        </div>
                        <div>
                          <p className={`text-sm ${color.text.replace('900', '600')}`}>Avg LTV</p>
                          <p className={`text-2xl font-bold ${color.text}`}>{formatCurrency(category.avgLifetimeValue)}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Customer Lifecycle */}
        {activeTab === 'lifecycle' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Lifecycle Stages */}
              <div className="bg-white rounded-lg shadow border p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Customer Lifecycle Stages</h3>
                <div className="space-y-4">
                  {[
                    { stage: 'Prospects', count: 124, percentage: 15.5, color: 'bg-gray-500' },
                    { stage: 'New Customers', count: 89, percentage: 11.1, color: 'bg-blue-500' },
                    { stage: 'Active', count: 456, percentage: 57.0, color: 'bg-green-500' },
                    { stage: 'At Risk', count: 67, percentage: 8.4, color: 'bg-yellow-500' },
                    { stage: 'Churned', count: 64, percentage: 8.0, color: 'bg-red-500' }
                  ].map((stage) => (
                    <div key={stage.stage} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`w-3 h-3 rounded-full ${stage.color}`} />
                        <span className="text-sm text-gray-900">{stage.stage}</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`${stage.color} h-2 rounded-full`}
                            style={{ width: `${stage.percentage}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-900 w-8">{stage.count}</span>
                        <span className="text-sm text-gray-500 w-12">({stage.percentage}%)</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Customer Health Score */}
              <div className="bg-white rounded-lg shadow border p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Customer Health Distribution</h3>
                <div className="space-y-4">
                  {[
                    { health: 'Excellent', count: 189, percentage: 42.5, color: 'bg-green-500', icon: CheckCircle },
                    { health: 'Good', count: 156, percentage: 35.1, color: 'bg-blue-500', icon: Activity },
                    { health: 'Fair', count: 67, percentage: 15.1, color: 'bg-yellow-500', icon: AlertTriangle },
                    { health: 'Poor', count: 32, percentage: 7.2, color: 'bg-red-500', icon: XCircle }
                  ].map((health) => {
                    const IconComponent = health.icon;
                    return (
                      <div key={health.health} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <IconComponent className={`h-4 w-4 ${health.color.replace('bg-', 'text-')}`} />
                          <span className="text-sm text-gray-900">{health.health}</span>
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div 
                              className={`${health.color} h-2 rounded-full`}
                              style={{ width: `${health.percentage}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium text-gray-900 w-8">{health.count}</span>
                          <span className="text-sm text-gray-500 w-12">({health.percentage}%)</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Engagement Metrics */}
            <div className="bg-white rounded-lg shadow border p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-6">Customer Engagement Metrics</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="p-4 bg-blue-100 rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                    <Eye className="h-8 w-8 text-blue-600" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900">87.3%</p>
                  <p className="text-sm text-gray-600">Portal Engagement Rate</p>
                </div>
                <div className="text-center">
                  <div className="p-4 bg-green-100 rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                    <Clock className="h-8 w-8 text-green-600" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900">4.2</p>
                  <p className="text-sm text-gray-600">Avg Session Duration (min)</p>
                </div>
                <div className="text-center">
                  <div className="p-4 bg-purple-100 rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                    <Zap className="h-8 w-8 text-purple-600" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900">92.1%</p>
                  <p className="text-sm text-gray-600">Service Satisfaction</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Individual Customer Analytics */}
        {activeTab === 'individual' && (
          <div className="space-y-6">
            {/* Customer Selection for Individual Analytics */}
            <div className="bg-white rounded-lg shadow border p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Select Customer for Detailed Analytics</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Customers by Revenue with Analytics */}
                <div>
                  <h4 className="text-md font-medium text-gray-900 mb-3">Top Revenue Customers</h4>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {topCustomers.slice(0, 8).map((customer, index) => (
                      <div key={customer.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-3">
                            <div className="flex-shrink-0 h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                              <span className="text-xs font-medium text-blue-600">#{index + 1}</span>
                            </div>
                            <div>
                              <h5 className="text-sm font-medium text-gray-900">{customer.name}</h5>
                              <p className="text-xs text-gray-500">{customer.region} • {customer.category}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold text-gray-900">{formatCurrency(customer.revenue)}</p>
                            <p className="text-xs text-gray-500">{customer.animals} Animals</p>
                          </div>
                        </div>
                        
                        {/* Quick Analytics Preview */}
                        <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-gray-100">
                          <div className="text-center">
                            <p className="text-xs text-gray-500">Revenue/Animal</p>
                            <p className="text-sm font-medium text-gray-900">
                              {formatCurrency(customer.animals > 0 ? customer.revenue / customer.animals : 0)}
                            </p>
                          </div>
                          <div className="text-center">
                            <p className="text-xs text-gray-500">Risk Level</p>
                            <p className={`text-sm font-medium ${
                              customer.riskScore <= 3 ? 'text-green-600' :
                              customer.riskScore <= 6 ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                              {customer.riskScore <= 3 ? 'Low' : customer.riskScore <= 6 ? 'Medium' : 'High'}
                            </p>
                          </div>
                          <div className="text-center">
                            <p className="text-xs text-gray-500">Activity</p>
                            <p className="text-sm font-medium text-gray-900">
                              {Math.floor((Date.now() - new Date(customer.lastInteraction).getTime()) / (1000 * 60 * 60 * 24))}d ago
                            </p>
                          </div>
                        </div>

                        {/* Module Integration Preview */}
                        <div className="mt-3 pt-3 border-t border-gray-100">
                          <div className="grid grid-cols-2 gap-3">
                            <div className="bg-green-50 p-2 rounded text-center">
                              <p className="text-xs text-green-600">Reproduction Success</p>
                              <p className="text-sm font-bold text-green-800">
                                {Math.floor(Math.random() * 30 + 60)}%
                              </p>
                            </div>
                            <div className="bg-blue-50 p-2 rounded text-center">
                              <p className="text-xs text-blue-600">Active Procedures</p>
                              <p className="text-sm font-bold text-blue-800">
                                {Math.floor(Math.random() * 15 + 5)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Top Customers by Animal Count */}
                <div>
                  <h4 className="text-md font-medium text-gray-900 mb-3">Top Customers by Animal Count</h4>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {topCustomers
                      .sort((a, b) => b.animals - a.animals)
                      .slice(0, 8)
                      .map((customer, index) => (
                        <div key={customer.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-3">
                              <div className="flex-shrink-0 h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                                <span className="text-xs font-medium text-green-600">#{index + 1}</span>
                              </div>
                              <div>
                                <h5 className="text-sm font-medium text-gray-900">{customer.name}</h5>
                                <p className="text-xs text-gray-500">{customer.region} • {customer.category}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-semibold text-gray-900">{customer.animals} Animals</p>
                              <p className="text-xs text-gray-500">{formatCurrency(customer.revenue)}</p>
                            </div>
                          </div>

                          {/* Workload & Module Integration */}
                          <div className="grid grid-cols-4 gap-2 mt-3 pt-3 border-t border-gray-100">
                            <div className="text-center">
                              <p className="text-xs text-gray-500">Ultrasounds</p>
                              <p className="text-sm font-medium text-purple-600">
                                {Math.floor(customer.animals * 0.8)}
                              </p>
                            </div>
                            <div className="text-center">
                              <p className="text-xs text-gray-500">Transfers</p>
                              <p className="text-sm font-medium text-pink-600">
                                {Math.floor(customer.animals * 0.3)}
                              </p>
                            </div>
                            <div className="text-center">
                              <p className="text-xs text-gray-500">Lab Tests</p>
                              <p className="text-sm font-medium text-orange-600">
                                {Math.floor(customer.animals * 0.6)}
                              </p>
                            </div>
                            <div className="text-center">
                              <p className="text-xs text-gray-500">Breeding</p>
                              <p className="text-sm font-medium text-blue-600">
                                {Math.floor(customer.animals * 0.4)}
                              </p>
                            </div>
                          </div>

                          {/* Success Rates */}
                          <div className="mt-3 pt-3 border-t border-gray-100">
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-500">Overall Success Rate</span>
                              <div className="flex items-center space-x-2">
                                <div className="w-20 bg-gray-200 rounded-full h-2">
                                  <div 
                                    className="bg-green-600 h-2 rounded-full" 
                                    style={{ width: `${Math.floor(Math.random() * 30 + 60)}%` }}
                                  />
                                </div>
                                <span className="text-xs font-medium text-gray-900">
                                  {Math.floor(Math.random() * 30 + 60)}%
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Module Integration Summary */}
            <div className="bg-white rounded-lg shadow border p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-6">Cross-Module Customer Insights</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                
                {/* Reproduction Module Integration */}
                <div className="border border-pink-200 rounded-lg p-4 bg-pink-50">
                  <div className="flex items-center space-x-3 mb-3">
                    <Activity className="h-6 w-6 text-pink-600" />
                    <h4 className="text-md font-medium text-pink-900">Reproduction Analytics</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-pink-700">Active Embryo Transfers</span>
                      <span className="text-sm font-medium text-pink-900">247</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-pink-700">Success Rate (30d)</span>
                      <span className="text-sm font-medium text-pink-900">73.2%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-pink-700">Avg Revenue/Transfer</span>
                      <span className="text-sm font-medium text-pink-900">$2,450</span>
                    </div>
                    <div className="pt-2 border-t border-pink-200">
                      <p className="text-xs text-pink-600">Top Customer: {topCustomers[0]?.name} (34 transfers)</p>
                    </div>
                  </div>
                </div>

                {/* Finance Module Integration */}
                <div className="border border-green-200 rounded-lg p-4 bg-green-50">
                  <div className="flex items-center space-x-3 mb-3">
                    <DollarSign className="h-6 w-6 text-green-600" />
                    <h4 className="text-md font-medium text-green-900">Financial Analytics</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-green-700">Outstanding Invoices</span>
                      <span className="text-sm font-medium text-green-900">{formatCurrency(145780)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-green-700">Avg Payment Time</span>
                      <span className="text-sm font-medium text-green-900">18 days</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-green-700">Credit Risk Customers</span>
                      <span className="text-sm font-medium text-green-900">12</span>
                    </div>
                    <div className="pt-2 border-t border-green-200">
                      <p className="text-xs text-green-600">Highest Value: {formatCurrency(Math.max(...topCustomers.map(c => c.revenue)))}</p>
                    </div>
                  </div>
                </div>

                {/* Laboratory Module Integration */}
                <div className="border border-blue-200 rounded-lg p-4 bg-blue-50">
                  <div className="flex items-center space-x-3 mb-3">
                    <Activity className="h-6 w-6 text-blue-600" />
                    <h4 className="text-md font-medium text-blue-900">Laboratory Analytics</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-blue-700">Active Lab Orders</span>
                      <span className="text-sm font-medium text-blue-900">89</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-blue-700">Avg Turnaround</span>
                      <span className="text-sm font-medium text-blue-900">3.2 days</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-blue-700">Quality Score</span>
                      <span className="text-sm font-medium text-blue-900">94.7%</span>
                    </div>
                    <div className="pt-2 border-t border-blue-200">
                      <p className="text-xs text-blue-600">Most Active: {topCustomers[1]?.name || 'N/A'} (23 tests)</p>
                    </div>
                  </div>
                </div>

                {/* Animal Management Integration */}
                <div className="border border-orange-200 rounded-lg p-4 bg-orange-50">
                  <div className="flex items-center space-x-3 mb-3">
                    <Users className="h-6 w-6 text-orange-600" />
                    <h4 className="text-md font-medium text-orange-900">Animal Management</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-orange-700">Total Animals</span>
                      <span className="text-sm font-medium text-orange-900">{topCustomers.reduce((sum, c) => sum + c.animals, 0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-orange-700">Health Checks Due</span>
                      <span className="text-sm font-medium text-orange-900">43</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-orange-700">Vaccination Rate</span>
                      <span className="text-sm font-medium text-orange-900">96.8%</span>
                    </div>
                    <div className="pt-2 border-t border-orange-200">
                      <p className="text-xs text-orange-600">Largest Herd: {topCustomers.sort((a, b) => b.animals - a.animals)[0]?.animals} animals</p>
                    </div>
                  </div>
                </div>

                {/* Ultrasound Module Integration */}
                <div className="border border-purple-200 rounded-lg p-4 bg-purple-50">
                  <div className="flex items-center space-x-3 mb-3">
                    <Eye className="h-6 w-6 text-purple-600" />
                    <h4 className="text-md font-medium text-purple-900">Ultrasound Services</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-purple-700">Scheduled Exams</span>
                      <span className="text-sm font-medium text-purple-900">156</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-purple-700">Pregnancy Rate</span>
                      <span className="text-sm font-medium text-purple-900">68.4%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-purple-700">Avg Cost/Exam</span>
                      <span className="text-sm font-medium text-purple-900">$125</span>
                    </div>
                    <div className="pt-2 border-t border-purple-200">
                      <p className="text-xs text-purple-600">Next: 23 exams scheduled this week</p>
                    </div>
                  </div>
                </div>

                {/* Breeding Module Integration */}
                <div className="border border-indigo-200 rounded-lg p-4 bg-indigo-50">
                  <div className="flex items-center space-x-3 mb-3">
                    <Target className="h-6 w-6 text-indigo-600" />
                    <h4 className="text-md font-medium text-indigo-900">Breeding Programs</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-indigo-700">Active Programs</span>
                      <span className="text-sm font-medium text-indigo-900">23</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-indigo-700">Conception Rate</span>
                      <span className="text-sm font-medium text-indigo-900">71.3%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-indigo-700">Genetic Quality</span>
                      <span className="text-sm font-medium text-indigo-900">8.7/10</span>
                    </div>
                    <div className="pt-2 border-t border-indigo-200">
                      <p className="text-xs text-indigo-600">Premium genetics: 67% improvement</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Customer Workload Analysis */}
            <div className="bg-white rounded-lg shadow border p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-6">Customer Workload & Resource Allocation</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* High Workload Customers */}
                <div>
                  <h4 className="text-md font-medium text-gray-900 mb-4">High Workload Customers</h4>
                  <div className="space-y-3">
                    {topCustomers.slice(0, 5).map((customer, index) => {
                      const workloadScore = Math.floor((customer.animals * 2.3) + (customer.revenue / 10000));
                      return (
                        <div key={customer.id} className="border border-gray-200 rounded-lg p-3">
                          <div className="flex items-center justify-between mb-2">
                            <h5 className="text-sm font-medium text-gray-900">{customer.name}</h5>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              workloadScore > 100 ? 'bg-red-100 text-red-800' :
                              workloadScore > 50 ? 'bg-yellow-100 text-yellow-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {workloadScore > 100 ? 'High' : workloadScore > 50 ? 'Medium' : 'Low'} Workload
                            </span>
                          </div>
                          <div className="grid grid-cols-4 gap-2 text-center">
                            <div>
                              <p className="text-xs text-gray-500">Animals</p>
                              <p className="text-sm font-medium">{customer.animals}</p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">Procedures</p>
                              <p className="text-sm font-medium">{Math.floor(customer.animals * 1.8)}</p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">Staff Hours</p>
                              <p className="text-sm font-medium">{Math.floor(customer.animals * 0.6)}</p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">Revenue</p>
                              <p className="text-sm font-medium">{formatCurrency(customer.revenue)}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Resource Efficiency */}
                <div>
                  <h4 className="text-md font-medium text-gray-900 mb-4">Resource Efficiency Analysis</h4>
                  <div className="space-y-4">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <h5 className="text-sm font-medium text-green-900 mb-2">Most Efficient Customers</h5>
                      <div className="space-y-2">
                        {topCustomers.slice(0, 3).map((customer, index) => (
                          <div key={customer.id} className="flex justify-between items-center">
                            <span className="text-sm text-green-700">{customer.name}</span>
                            <span className="text-sm font-medium text-green-900">
                              {formatCurrency(customer.revenue / Math.max(customer.animals, 1))}/animal
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <h5 className="text-sm font-medium text-blue-900 mb-2">Service Utilization</h5>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-blue-700">Avg Services/Customer</span>
                          <span className="text-sm font-medium text-blue-900">4.7</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-blue-700">Multi-Service Customers</span>
                          <span className="text-sm font-medium text-blue-900">78%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-blue-700">Service Retention Rate</span>
                          <span className="text-sm font-medium text-blue-900">89.2%</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                      <h5 className="text-sm font-medium text-orange-900 mb-2">Capacity Planning</h5>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-orange-700">Current Capacity</span>
                          <span className="text-sm font-medium text-orange-900">87%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-orange-700">Peak Season Load</span>
                          <span className="text-sm font-medium text-orange-900">94%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-orange-700">Growth Projection</span>
                          <span className="text-sm font-medium text-orange-900">+15%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Custom Reports */}
        {activeTab === 'reports' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow border p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-6">Custom Report Builder</h3>
              
              {/* Report Templates */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                {[
                  {
                    title: 'Customer Acquisition Report',
                    description: 'Track new customer acquisition trends and sources',
                    icon: Users,
                    color: 'blue',
                    type: 'acquisition'
                  },
                  {
                    title: 'Revenue Analysis Report',
                    description: 'Comprehensive revenue breakdown by customer segments',
                    icon: DollarSign,
                    color: 'green',
                    type: 'revenue'
                  },
                  {
                    title: 'Regional Performance Report',
                    description: 'Geographic analysis of customer and revenue distribution',
                    icon: MapPin,
                    color: 'purple',
                    type: 'regional'
                  },
                  {
                    title: 'Customer Health Report',
                    description: 'Risk assessment and customer health monitoring',
                    icon: Activity,
                    color: 'orange',
                    type: 'health'
                  },
                  {
                    title: 'Retention Analysis Report',
                    description: 'Customer retention rates and churn analysis',
                    icon: TrendingUp,
                    color: 'indigo',
                    type: 'retention'
                  },
                  {
                    title: 'Communication Report',
                    description: 'Customer interaction and communication analytics',
                    icon: Phone,
                    color: 'pink',
                    type: 'communication'
                  }
                ].map((report) => {
                  const IconComponent = report.icon;
                  return (
                    <div key={report.title} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className={`p-2 bg-${report.color}-100 rounded-lg`}>
                          <IconComponent className={`h-5 w-5 text-${report.color}-600`} />
                        </div>
                        <h4 className="text-sm font-medium text-gray-900">{report.title}</h4>
                      </div>
                      <p className="text-xs text-gray-600 mb-3">{report.description}</p>
                      <button 
                        onClick={() => generateCustomReport(report.type)}
                        className={`w-full px-3 py-2 bg-${report.color}-600 text-white text-sm rounded-md hover:bg-${report.color}-700 transition-colors`}
                      >
                        Generate Report
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Scheduled Reports */}
              <div className="border-t border-gray-200 pt-6">
                <h4 className="text-md font-medium text-gray-900 mb-4">Scheduled Reports</h4>
                <div className="space-y-3">
                  {[
                    { name: 'Weekly Customer Summary', frequency: 'Every Monday', nextRun: '2024-01-15', recipients: 3 },
                    { name: 'Monthly Revenue Report', frequency: 'First of month', nextRun: '2024-02-01', recipients: 5 },
                    { name: 'Quarterly Business Review', frequency: 'Quarterly', nextRun: '2024-04-01', recipients: 8 }
                  ].map((report) => (
                    <div key={report.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{report.name}</p>
                        <p className="text-xs text-gray-600">{report.frequency} • Next: {report.nextRun}</p>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="text-xs text-gray-500">{report.recipients} recipients</span>
                        <button className="text-blue-600 hover:text-blue-800 text-sm">Edit</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Predictive AI Analytics Tab */}
        {activeTab === 'predictive' && (
          <div className="space-y-6">
            {/* Predictive Metrics Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg shadow border p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Average Engagement Score</p>
                    <p className="text-3xl font-bold text-purple-600">{(predictiveMetrics.averageEngagementScore * 100).toFixed(1)}%</p>
                  </div>
                  <div className="p-3 bg-purple-100 rounded-full">
                    <Heart className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
                <div className="mt-4">
                  <div className="flex items-center text-green-600">
                    <TrendingUpIcon className="h-4 w-4 mr-1" />
                    <span className="text-sm">+5.2% from last month</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-lg shadow border p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Churn Risk Customers</p>
                    <p className="text-3xl font-bold text-red-600">{predictiveMetrics.churnRiskCustomers}</p>
                  </div>
                  <div className="p-3 bg-red-100 rounded-full">
                    <AlertTriangle className="h-6 w-6 text-red-600" />
                  </div>
                </div>
                <div className="mt-4">
                  <div className="flex items-center text-red-600">
                    <TrendingDown className="h-4 w-4 mr-1" />
                    <span className="text-sm">-2 from last week</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-green-50 to-teal-50 rounded-lg shadow border p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Expansion Opportunities</p>
                    <p className="text-3xl font-bold text-green-600">{predictiveMetrics.expansionOpportunities}</p>
                  </div>
                  <div className="p-3 bg-green-100 rounded-full">
                    <Target className="h-6 w-6 text-green-600" />
                  </div>
                </div>
                <div className="mt-4">
                  <div className="flex items-center text-green-600">
                    <ArrowUpRight className="h-4 w-4 mr-1" />
                    <span className="text-sm">+3 identified</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg shadow border p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">AI Recommendation Accuracy</p>
                    <p className="text-3xl font-bold text-blue-600">{predictiveMetrics.recommendationAccuracy.toFixed(1)}%</p>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-full">
                    <Brain className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
                <div className="mt-4">
                  <div className="flex items-center text-blue-600">
                    <CheckCircle className="h-4 w-4 mr-1" />
                    <span className="text-sm">Highly accurate</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Engagement Score Distribution */}
            <div className="bg-white rounded-lg shadow border p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-6">Customer Engagement Score Distribution</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {['high', 'medium', 'low', 'at_risk'].map((category) => {
                  const count = engagementProfiles.filter(p => p.engagementScore.category === category).length;
                  const percentage = engagementProfiles.length > 0 ? (count / engagementProfiles.length) * 100 : 0;
                  const colors = {
                    high: 'text-green-600 bg-green-50 border-green-200',
                    medium: 'text-blue-600 bg-blue-50 border-blue-200',
                    low: 'text-yellow-600 bg-yellow-50 border-yellow-200',
                    at_risk: 'text-red-600 bg-red-50 border-red-200'
                  };
                  
                  return (
                    <div key={category} className={`p-4 border rounded-lg ${colors[category as keyof typeof colors]}`}>
                      <div className="text-center">
                        <p className="text-2xl font-bold">{count}</p>
                        <p className="text-sm font-medium capitalize">{category.replace('_', ' ')}</p>
                        <p className="text-xs mt-1">{percentage.toFixed(1)}% of customers</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Predictive Trends Chart */}
            <div className="bg-white rounded-lg shadow border p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-6">Predictive Engagement Trends</h3>
              <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Interactive engagement trend chart</p>
                  <p className="text-sm text-gray-500">Showing predicted customer behavior patterns</p>
                </div>
              </div>
            </div>

            {/* AI Model Performance */}
            <div className="bg-white rounded-lg shadow border p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-6">AI Model Performance</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="p-4 bg-blue-100 rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                    <Bot className="h-8 w-8 text-blue-600" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900">94.2%</p>
                  <p className="text-sm text-gray-600">Prediction Accuracy</p>
                </div>
                <div className="text-center">
                  <div className="p-4 bg-green-100 rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                    <Zap className="h-8 w-8 text-green-600" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900">1.2s</p>
                  <p className="text-sm text-gray-600">Avg Response Time</p>
                </div>
                <div className="text-center">
                  <div className="p-4 bg-purple-100 rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                    <BrainCircuit className="h-8 w-8 text-purple-600" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900">2.1M</p>
                  <p className="text-sm text-gray-600">Data Points Processed</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Customer Engagement Tab */}
        {activeTab === 'engagement' && (
          <div className="space-y-6">
            {/* Engagement Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow border p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Portal Engagement</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Daily Active Users</span>
                    <span className="font-medium">87.3%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Avg Session Duration</span>
                    <span className="font-medium">4.2 min</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Feature Adoption</span>
                    <span className="font-medium">76.8%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Document Downloads</span>
                    <span className="font-medium">156/week</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow border p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Communication Engagement</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Response Rate</span>
                    <span className="font-medium">92.1%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Avg Response Time</span>
                    <span className="font-medium">2.3 hours</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Proactive Contacts</span>
                    <span className="font-medium">34/month</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Satisfaction Score</span>
                    <span className="font-medium">4.6/5</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow border p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Service Engagement</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Service Utilization</span>
                    <span className="font-medium">82.4%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">New Service Adoption</span>
                    <span className="font-medium">67.2%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Service Completion</span>
                    <span className="font-medium">94.8%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Repeat Bookings</span>
                    <span className="font-medium">78.9%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Engagement Trends */}
            <div className="bg-white rounded-lg shadow border p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-6">Engagement Trends Over Time</h3>
              <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <Activity className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Interactive engagement timeline</p>
                  <p className="text-sm text-gray-500">Showing portal activity, communication, and service usage</p>
                </div>
              </div>
            </div>

            {/* Top Engaged Customers */}
            <div className="bg-white rounded-lg shadow border p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-6">Top Engaged Customers</h3>
              <div className="space-y-4">
                {engagementProfiles.slice(0, 5).map((profile) => (
                  <div key={profile.customerId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Building className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Customer {profile.customerId}</p>
                        <p className="text-sm text-gray-600">
                          {profile.engagementScore.category} engagement • {profile.engagementScore.trend}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-gray-900">{(profile.engagementScore.overall * 100).toFixed(1)}%</p>
                      <p className="text-sm text-gray-600">{(profile.engagementScore.confidence * 100).toFixed(0)}% confidence</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* AI Insights & Recommendations Tab */}
        {activeTab === 'insights' && (
          <div className="space-y-6">
            {/* Insights Overview */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg shadow border p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-medium text-gray-900">AI-Powered Customer Insights</h3>
                  <p className="text-gray-600 mt-1">Predictive analytics and proactive recommendations</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Sparkles className="h-6 w-6 text-blue-600" />
                </div>
              </div>
              <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">{globalInsights.length}</p>
                  <p className="text-sm text-gray-600">Active Insights</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">92.3%</p>
                  <p className="text-sm text-gray-600">Action Success Rate</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-purple-600">$125K</p>
                  <p className="text-sm text-gray-600">Prevented Revenue Loss</p>
                </div>
              </div>
            </div>

            {/* Global Insights */}
            <div className="space-y-4">
              {globalInsights.map((insight) => {
                const impactColors = {
                  high: 'border-red-200 bg-red-50',
                  medium: 'border-yellow-200 bg-yellow-50',
                  low: 'border-green-200 bg-green-50'
                };
                
                const typeIcons = {
                  churn_risk: AlertTriangle,
                  engagement: Heart,
                  growth_opportunity: Target,
                  service_recommendation: Lightbulb
                };
                
                const IconComponent = typeIcons[insight.type] || Lightbulb;
                
                return (
                  <div key={insight.id} className={`border rounded-lg p-6 ${impactColors[insight.impact]}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        <div className="p-2 bg-white rounded-full">
                          <IconComponent className="h-5 w-5 text-gray-600" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">{insight.title}</h4>
                          <p className="text-sm text-gray-600 mt-1">{insight.description}</p>
                          <div className="mt-2 flex items-center space-x-4">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              insight.impact === 'high' ? 'bg-red-100 text-red-800' :
                              insight.impact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {insight.impact.toUpperCase()} IMPACT
                            </span>
                            <span className="text-xs text-gray-500">
                              {(insight.confidence * 100).toFixed(0)}% confidence
                            </span>
                            <span className="text-xs text-gray-500">
                              {insight.timeframe}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">{insight.predictedOutcome}</p>
                      </div>
                    </div>
                    
                    {/* Recommended Actions */}
                    <div className="mt-4 border-t pt-4">
                      <h5 className="text-sm font-medium text-gray-900 mb-2">Recommended Actions:</h5>
                      <div className="space-y-2">
                        {insight.recommendedActions.map((action, index) => (
                          <div key={index} className="flex items-center justify-between p-2 bg-white rounded">
                            <div className="flex items-center space-x-2">
                              <span className={`px-2 py-1 text-xs font-medium rounded ${
                                action.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                                action.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                                action.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-green-100 text-green-800'
                              }`}>
                                {action.priority.toUpperCase()}
                              </span>
                              <span className="text-sm text-gray-900">{action.action}</span>
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-gray-600">{action.expectedImpact}</p>
                              <p className="text-xs text-gray-500">{action.effort} effort</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Customer-Specific Insights */}
            <div className="bg-white rounded-lg shadow border p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-6">Customer-Specific Insights</h3>
              <div className="space-y-4">
                {engagementProfiles.slice(0, 3).map((profile) => (
                  <div key={profile.customerId} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium text-gray-900">Customer {profile.customerId}</h4>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        profile.engagementScore.category === 'high' ? 'bg-green-100 text-green-800' :
                        profile.engagementScore.category === 'medium' ? 'bg-blue-100 text-blue-800' :
                        profile.engagementScore.category === 'low' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {profile.engagementScore.category.toUpperCase()}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h5 className="text-sm font-medium text-gray-900 mb-2">Behavior Patterns</h5>
                        <div className="space-y-1">
                          {profile.behaviorPatterns.slice(0, 2).map((pattern, index) => (
                            <div key={index} className="text-sm text-gray-600">
                              • {pattern.pattern} ({(pattern.frequency * 100).toFixed(0)}%)
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium text-gray-900 mb-2">Next Best Actions</h5>
                        <div className="space-y-1">
                          {profile.nextBestActions.slice(0, 2).map((action, index) => (
                            <div key={index} className="text-sm text-gray-600">
                              • {action.action}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}; 
