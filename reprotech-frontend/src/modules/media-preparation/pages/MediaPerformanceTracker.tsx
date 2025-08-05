import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/Select';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '@/components/ui/Tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/Table';
import { 
  BarChart3,
  TrendingUp,
  Award,
  AlertTriangle,
  Download,
  Filter,
  Eye,
  Calendar,
  FlaskConical,
  Target,
  Zap,
  Activity,
  Brain,
  FileBarChart
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Types and Interfaces
interface MediaPerformanceData {
  record_id: string;
  media_batch_id: string;
  media_name: string;
  procedure_type: 'IVF' | 'ICSI' | 'SCNT' | 'Flushing' | 'OPU';
  animal_id: string;
  embryo_id?: string;
  development_day: 'D3' | 'D5' | 'D7';
  embryo_quality: 'Grade A' | 'Grade B' | 'Grade C' | 'Morula' | 'Expanded' | 'Hatching';
  pregnancy_result: 'Positive' | 'Negative' | 'Lost' | 'Pending';
  pregnancy_day?: 'D14' | 'D30' | 'D45' | 'Delivery';
  lab_conditions: {
    temperature: number;
    co2_percentage: number;
    humidity: number;
    incidents?: string;
  };
  prepared_by: string;
  procedure_date: string;
  qc_status: 'Passed' | 'Failed' | 'Pending';
  storage_location: string;
  expiry_status: 'Fresh' | 'Near Expiry' | 'Expired';
}

interface MediaPerformanceMetrics {
  media_batch_id: string;
  media_name: string;
  total_procedures: number;
  fertilization_rate: number;
  cleavage_rate: number;
  blastocyst_rate: number;
  pregnancy_rate: number;
  grade_a_rate: number;
  confidence_score: number;
}

interface PerformanceSummary {
  top_performing_media: MediaPerformanceMetrics[];
  underperforming_batches: MediaPerformanceMetrics[];
  overall_stats: {
    total_procedures: number;
    avg_fertilization_rate: number;
    avg_pregnancy_rate: number;
    total_media_batches: number;
  };
}

const MediaPerformanceTracker: React.FC = () => {
  const [performanceData, setPerformanceData] = useState<MediaPerformanceData[]>([]);
  const [metrics, setMetrics] = useState<MediaPerformanceMetrics[]>([]);
  const [summary, setSummary] = useState<PerformanceSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Filters
  const [filters, setFilters] = useState({
    procedure_type: 'all',
    media_name: 'all',
    development_day: 'all',
    pregnancy_result: 'all',
    date_range: 'last_30_days',
    technician: 'all'
  });

  const [activeTab, setActiveTab] = useState('dashboard');

  // Load mock data
  useEffect(() => {
    loadPerformanceData();
  }, [filters]);

  const loadPerformanceData = async () => {
    setIsLoading(true);
    try {
      // Mock data - in real implementation, this would fetch from API
      const mockData: MediaPerformanceData[] = [
        {
          record_id: 'MP-001',
          media_batch_id: 'MB-2025-001',
          media_name: 'Enhanced IVF Medium v2.0',
          procedure_type: 'IVF',
          animal_id: 'COW-12345',
          embryo_id: 'EMB-001',
          development_day: 'D5',
          embryo_quality: 'Grade A',
          pregnancy_result: 'Positive',
          pregnancy_day: 'D30',
          lab_conditions: {
            temperature: 37.0,
            co2_percentage: 6.0,
            humidity: 95.0
          },
          prepared_by: 'Dr. Smith',
          procedure_date: '2025-01-15',
          qc_status: 'Passed',
          storage_location: 'Refrigerator A',
          expiry_status: 'Fresh'
        },
        {
          record_id: 'MP-002',
          media_batch_id: 'MB-2025-002',
          media_name: 'Standard Culture Medium',
          procedure_type: 'ICSI',
          animal_id: 'COW-12346',
          embryo_id: 'EMB-002',
          development_day: 'D3',
          embryo_quality: 'Grade B',
          pregnancy_result: 'Negative',
          lab_conditions: {
            temperature: 37.2,
            co2_percentage: 5.8,
            humidity: 94.0,
            incidents: 'Brief power outage'
          },
          prepared_by: 'Lab Tech 1',
          procedure_date: '2025-01-16',
          qc_status: 'Passed',
          storage_location: 'Refrigerator B',
          expiry_status: 'Fresh'
        },
        {
          record_id: 'MP-003',
          media_batch_id: 'MB-2025-001',
          media_name: 'Enhanced IVF Medium v2.0',
          procedure_type: 'IVF',
          animal_id: 'COW-12347',
          embryo_id: 'EMB-003',
          development_day: 'D5',
          embryo_quality: 'Grade A',
          pregnancy_result: 'Positive',
          pregnancy_day: 'D45',
          lab_conditions: {
            temperature: 37.0,
            co2_percentage: 6.0,
            humidity: 95.0
          },
          prepared_by: 'Dr. Smith',
          procedure_date: '2025-01-17',
          qc_status: 'Passed',
          storage_location: 'Refrigerator A',
          expiry_status: 'Fresh'
        },
        {
          record_id: 'MP-004',
          media_batch_id: 'MB-2025-003',
          media_name: 'Composite Flush Medium',
          procedure_type: 'Flushing',
          animal_id: 'COW-12348',
          development_day: 'D7',
          embryo_quality: 'Morula',
          pregnancy_result: 'Pending',
          lab_conditions: {
            temperature: 37.1,
            co2_percentage: 6.2,
            humidity: 96.0
          },
          prepared_by: 'Lab Tech 2',
          procedure_date: '2025-01-18',
          qc_status: 'Passed',
          storage_location: 'Refrigerator A',
          expiry_status: 'Near Expiry'
        },
        {
          record_id: 'MP-005',
          media_batch_id: 'MB-2025-004',
          media_name: 'Premium SCNT Medium',
          procedure_type: 'SCNT',
          animal_id: 'COW-12349',
          embryo_id: 'EMB-005',
          development_day: 'D5',
          embryo_quality: 'Grade A',
          pregnancy_result: 'Positive',
          pregnancy_day: 'D14',
          lab_conditions: {
            temperature: 37.0,
            co2_percentage: 6.0,
            humidity: 95.0
          },
          prepared_by: 'Dr. Johnson',
          procedure_date: '2025-01-19',
          qc_status: 'Passed',
          storage_location: 'Refrigerator B',
          expiry_status: 'Fresh'
        }
      ];

      setPerformanceData(mockData);
      calculateMetrics(mockData);
      generateSummary(mockData);
    } catch (error) {
      console.error('Error loading performance data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateMetrics = (data: MediaPerformanceData[]) => {
    const mediaGroups = data.reduce((acc, record) => {
      if (!acc[record.media_batch_id]) {
        acc[record.media_batch_id] = {
          media_batch_id: record.media_batch_id,
          media_name: record.media_name,
          total_procedures: 0,
          fertilized: 0,
          cleaved: 0,
          blastocysts: 0,
          pregnancies: 0,
          grade_a: 0,
          total_embryos: 0
        };
      }
      
      const group = acc[record.media_batch_id];
      group.total_procedures++;
      
      if (record.embryo_id) {
        group.total_embryos++;
        group.fertilized++;
        
        if (['D3', 'D5', 'D7'].includes(record.development_day)) {
          group.cleaved++;
        }
        
        if (['D5', 'D7'].includes(record.development_day)) {
          group.blastocysts++;
        }
        
        if (record.embryo_quality === 'Grade A') {
          group.grade_a++;
        }
      }
      
      if (record.pregnancy_result === 'Positive') {
        group.pregnancies++;
      }
      
      return acc;
    }, {} as any);

    const calculatedMetrics: MediaPerformanceMetrics[] = Object.values(mediaGroups).map((group: any) => ({
      media_batch_id: group.media_batch_id,
      media_name: group.media_name,
      total_procedures: group.total_procedures,
      fertilization_rate: group.total_embryos > 0 ? (group.fertilized / group.total_embryos) * 100 : 0,
      cleavage_rate: group.fertilized > 0 ? (group.cleaved / group.fertilized) * 100 : 0,
      blastocyst_rate: group.cleaved > 0 ? (group.blastocysts / group.cleaved) * 100 : 0,
      pregnancy_rate: group.total_embryos > 0 ? (group.pregnancies / group.total_embryos) * 100 : 0,
      grade_a_rate: group.total_embryos > 0 ? (group.grade_a / group.total_embryos) * 100 : 0,
      confidence_score: Math.min(95, 60 + (group.total_procedures * 2))
    }));

    setMetrics(calculatedMetrics);
  };

  const generateSummary = (data: MediaPerformanceData[]) => {
    const calculatedMetrics = metrics.length > 0 ? metrics : [];
    
    const topPerforming = calculatedMetrics
      .filter(m => m.total_procedures >= 2)
      .sort((a, b) => b.pregnancy_rate - a.pregnancy_rate)
      .slice(0, 3);
    
    const underperforming = calculatedMetrics
      .filter(m => m.total_procedures >= 2 && m.pregnancy_rate < 50)
      .sort((a, b) => a.pregnancy_rate - b.pregnancy_rate)
      .slice(0, 3);
    
    const totalProcedures = data.length;
    const avgFertilizationRate = calculatedMetrics.length > 0 
      ? calculatedMetrics.reduce((sum, m) => sum + m.fertilization_rate, 0) / calculatedMetrics.length 
      : 0;
    const avgPregnancyRate = calculatedMetrics.length > 0 
      ? calculatedMetrics.reduce((sum, m) => sum + m.pregnancy_rate, 0) / calculatedMetrics.length 
      : 0;
    
    setSummary({
      top_performing_media: topPerforming,
      underperforming_batches: underperforming,
      overall_stats: {
        total_procedures: totalProcedures,
        avg_fertilization_rate: avgFertilizationRate,
        avg_pregnancy_rate: avgPregnancyRate,
        total_media_batches: new Set(data.map(d => d.media_batch_id)).size
      }
    });
  };

  // Chart data preparation
  const chartData = useMemo(() => {
    return {
      mediaVsCleavage: metrics.map(m => ({
        media: m.media_name.substring(0, 20) + (m.media_name.length > 20 ? '...' : ''),
        cleavage_rate: m.cleavage_rate,
        procedures: m.total_procedures
      })),
      mediaVsPregnancy: metrics.map(m => ({
        media: m.media_name.substring(0, 15) + (m.media_name.length > 15 ? '...' : ''),
        pregnancy_rate: m.pregnancy_rate,
        confidence: m.confidence_score
      })),
      qualityDistribution: [
        { name: 'Grade A', value: performanceData.filter(d => d.embryo_quality === 'Grade A').length, color: '#10B981' },
        { name: 'Grade B', value: performanceData.filter(d => d.embryo_quality === 'Grade B').length, color: '#F59E0B' },
        { name: 'Grade C', value: performanceData.filter(d => d.embryo_quality === 'Grade C').length, color: '#EF4444' },
        { name: 'Morula', value: performanceData.filter(d => d.embryo_quality === 'Morula').length, color: '#8B5CF6' },
        { name: 'Expanded', value: performanceData.filter(d => d.embryo_quality === 'Expanded').length, color: '#06B6D4' }
      ]
    };
  }, [metrics, performanceData]);

  const filteredData = useMemo(() => {
    return performanceData.filter(record => {
      return (
        (filters.procedure_type === 'all' || record.procedure_type === filters.procedure_type) &&
        (filters.media_name === 'all' || record.media_name === filters.media_name) &&
        (filters.development_day === 'all' || record.development_day === filters.development_day) &&
        (filters.pregnancy_result === 'all' || record.pregnancy_result === filters.pregnancy_result) &&
        (filters.technician === 'all' || record.prepared_by === filters.technician)
      );
    });
  }, [performanceData, filters]);

  const exportData = (format: 'csv' | 'pdf') => {
    if (format === 'csv') {
      // Generate CSV export
      const csvContent = [
        Object.keys(performanceData[0] || {}).join(','),
        ...filteredData.map(record => Object.values(record).join(','))
      ].join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `media-performance-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
    } else {
      // PDF export would require a PDF library
      alert('PDF export functionality would be implemented with a PDF library');
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 text-center">
        <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-gray-600">Loading performance analytics...</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <BarChart3 className="h-8 w-8 mr-3 text-blue-600" />
            Media Performance Analytics
          </h1>
          <p className="text-gray-600 mt-2">Track how media batches affect reproductive outcomes and embryo development</p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            {filteredData.length} Records
          </Badge>
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            Step 8: Analytics
          </Badge>
        </div>
      </div>

      {/* Quick Stats */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="border-blue-200 bg-blue-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-600">Total Procedures</p>
                  <p className="text-2xl font-bold text-blue-800">
                    {summary.overall_stats.total_procedures}
                  </p>
                </div>
                <FlaskConical className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-green-200 bg-green-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-600">Avg Fertilization Rate</p>
                  <p className="text-2xl font-bold text-green-800">
                    {summary.overall_stats.avg_fertilization_rate.toFixed(1)}%
                  </p>
                </div>
                <Zap className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-purple-200 bg-purple-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-600">Avg Pregnancy Rate</p>
                  <p className="text-2xl font-bold text-purple-800">
                    {summary.overall_stats.avg_pregnancy_rate.toFixed(1)}%
                  </p>
                </div>
                <Target className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-orange-200 bg-orange-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-orange-600">Media Batches</p>
                  <p className="text-2xl font-bold text-orange-800">
                    {summary.overall_stats.total_media_batches}
                  </p>
                </div>
                <Activity className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4 bg-gray-100">
          <TabsTrigger value="dashboard" className="flex items-center space-x-2">
            <BarChart3 className="h-4 w-4" />
            <span>Dashboard</span>
          </TabsTrigger>
          <TabsTrigger value="analysis" className="flex items-center space-x-2">
            <Brain className="h-4 w-4" />
            <span>Smart Analysis</span>
          </TabsTrigger>
          <TabsTrigger value="traceability" className="flex items-center space-x-2">
            <Eye className="h-4 w-4" />
            <span>Traceability</span>
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex items-center space-x-2">
            <FileBarChart className="h-4 w-4" />
            <span>Reports</span>
          </TabsTrigger>
        </TabsList>

        {/* Filters */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Filter className="h-5 w-5 mr-2" />
              Performance Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
              <div className="space-y-2">
                <Label htmlFor="procedure-filter">Procedure Type</Label>
                <Select value={filters.procedure_type} onValueChange={(value) => setFilters(prev => ({ ...prev, procedure_type: value }))}>
                  <SelectTrigger id="procedure-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Procedures</SelectItem>
                    <SelectItem value="IVF">IVF</SelectItem>
                    <SelectItem value="ICSI">ICSI</SelectItem>
                    <SelectItem value="SCNT">SCNT</SelectItem>
                    <SelectItem value="Flushing">Flushing</SelectItem>
                    <SelectItem value="OPU">OPU</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="media-filter">Media Type</Label>
                <Select value={filters.media_name} onValueChange={(value) => setFilters(prev => ({ ...prev, media_name: value }))}>
                  <SelectTrigger id="media-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Media</SelectItem>
                    {Array.from(new Set(performanceData.map(d => d.media_name))).map(media => (
                      <SelectItem key={media} value={media}>{media}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="day-filter">Development Day</Label>
                <Select value={filters.development_day} onValueChange={(value) => setFilters(prev => ({ ...prev, development_day: value }))}>
                  <SelectTrigger id="day-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Days</SelectItem>
                    <SelectItem value="D3">Day 3</SelectItem>
                    <SelectItem value="D5">Day 5</SelectItem>
                    <SelectItem value="D7">Day 7</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="result-filter">Pregnancy Result</Label>
                <Select value={filters.pregnancy_result} onValueChange={(value) => setFilters(prev => ({ ...prev, pregnancy_result: value }))}>
                  <SelectTrigger id="result-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Results</SelectItem>
                    <SelectItem value="Positive">Positive</SelectItem>
                    <SelectItem value="Negative">Negative</SelectItem>
                    <SelectItem value="Lost">Lost</SelectItem>
                    <SelectItem value="Pending">Pending</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="date-filter">Date Range</Label>
                <Select value={filters.date_range} onValueChange={(value) => setFilters(prev => ({ ...prev, date_range: value }))}>
                  <SelectTrigger id="date-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="last_7_days">Last 7 Days</SelectItem>
                    <SelectItem value="last_30_days">Last 30 Days</SelectItem>
                    <SelectItem value="last_90_days">Last 90 Days</SelectItem>
                    <SelectItem value="last_year">Last Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tech-filter">Technician</Label>
                <Select value={filters.technician} onValueChange={(value) => setFilters(prev => ({ ...prev, technician: value }))}>
                  <SelectTrigger id="tech-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Technicians</SelectItem>
                    {Array.from(new Set(performanceData.map(d => d.prepared_by))).map(tech => (
                      <SelectItem key={tech} value={tech}>{tech}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tab Content */}
        <TabsContent value="dashboard" className="mt-6">
          <div className="space-y-6">
            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Media vs Cleavage Rate</CardTitle>
                  <CardDescription>Cleavage success by media type</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData.mediaVsCleavage}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="media" angle={-45} textAnchor="end" height={100} />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="cleavage_rate" fill="#3B82F6" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Media vs Pregnancy Rate</CardTitle>
                  <CardDescription>Pregnancy success by media type</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData.mediaVsPregnancy}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="media" angle={-45} textAnchor="end" height={100} />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="pregnancy_rate" stroke="#10B981" strokeWidth={3} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Charts Row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Embryo Quality Distribution</CardTitle>
                  <CardDescription>Breakdown of embryo grades achieved</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={chartData.qualityDistribution}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {chartData.qualityDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Top/Underperforming Media */}
              <div className="space-y-3">
                {summary && (
                  <>
                    <Card className="border-green-200 bg-green-50">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center">
                          <Award className="h-4 w-4 mr-2 text-green-600" />
                          Top Performing Media
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="space-y-2">
                          {summary.top_performing_media.slice(0, 3).map((media, index) => (
                            <div key={media.media_batch_id} className="flex items-center justify-between">
                              <div>
                                <div className="font-medium text-sm">{media.media_name.substring(0, 25)}...</div>
                                <div className="text-xs text-gray-600">{media.total_procedures} procedures</div>
                              </div>
                              <Badge className="bg-green-100 text-green-800">
                                {media.pregnancy_rate.toFixed(1)}%
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-red-200 bg-red-50">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center">
                          <AlertTriangle className="h-4 w-4 mr-2 text-red-600" />
                          Needs Attention
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="space-y-2">
                          {summary.underperforming_batches.slice(0, 3).map((media, index) => (
                            <div key={media.media_batch_id} className="flex items-center justify-between">
                              <div>
                                <div className="font-medium text-sm">{media.media_name.substring(0, 25)}...</div>
                                <div className="text-xs text-gray-600">{media.total_procedures} procedures</div>
                              </div>
                              <Badge className="bg-red-100 text-red-800">
                                {media.pregnancy_rate.toFixed(1)}%
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </>
                )}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="analysis" className="mt-6">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Brain className="h-5 w-5 mr-2" />
                  Smart Performance Analysis
                </CardTitle>
                <CardDescription>
                  Detailed metrics with confidence intervals and statistical analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Media Batch</TableHead>
                        <TableHead>Procedures</TableHead>
                        <TableHead>Fertilization Rate</TableHead>
                        <TableHead>Cleavage Rate</TableHead>
                        <TableHead>Blastocyst Rate</TableHead>
                        <TableHead>Pregnancy Rate</TableHead>
                        <TableHead>Grade A Rate</TableHead>
                        <TableHead>Confidence</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {metrics.map((metric) => (
                        <TableRow key={metric.media_batch_id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{metric.media_batch_id}</div>
                              <div className="text-sm text-gray-500">{metric.media_name}</div>
                            </div>
                          </TableCell>
                          <TableCell>{metric.total_procedures}</TableCell>
                          <TableCell>
                            <Badge className={metric.fertilization_rate > 80 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                              {metric.fertilization_rate.toFixed(1)}%
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={metric.cleavage_rate > 70 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                              {metric.cleavage_rate.toFixed(1)}%
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={metric.blastocyst_rate > 60 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                              {metric.blastocyst_rate.toFixed(1)}%
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={metric.pregnancy_rate > 50 ? 'bg-green-100 text-green-800' : metric.pregnancy_rate > 30 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}>
                              {metric.pregnancy_rate.toFixed(1)}%
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={metric.grade_a_rate > 60 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                              {metric.grade_a_rate.toFixed(1)}%
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <div className="w-16 bg-gray-200 rounded-full h-2">
                                <div 
                                  className="bg-blue-600 h-2 rounded-full" 
                                  style={{ width: `${metric.confidence_score}%` }}
                                ></div>
                              </div>
                              <span className="text-sm text-gray-600">{metric.confidence_score.toFixed(0)}%</span>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="traceability" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Eye className="h-5 w-5 mr-2" />
                Complete Traceability Records
              </CardTitle>
              <CardDescription>
                Full audit trail from media preparation to pregnancy outcome
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Record ID</TableHead>
                      <TableHead>Media Batch</TableHead>
                      <TableHead>Procedure</TableHead>
                      <TableHead>Animal/Embryo</TableHead>
                      <TableHead>Development</TableHead>
                      <TableHead>Quality</TableHead>
                      <TableHead>Pregnancy</TableHead>
                      <TableHead>Prepared By</TableHead>
                      <TableHead>QC Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredData.map((record) => (
                      <TableRow key={record.record_id}>
                        <TableCell className="font-mono">{record.record_id}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{record.media_batch_id}</div>
                            <div className="text-sm text-gray-500">{record.media_name}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{record.procedure_type}</Badge>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{record.animal_id}</div>
                            {record.embryo_id && (
                              <div className="text-sm text-gray-500">{record.embryo_id}</div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{record.development_day}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={
                            record.embryo_quality === 'Grade A' ? 'bg-green-100 text-green-800' :
                            record.embryo_quality === 'Grade B' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }>
                            {record.embryo_quality}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={
                            record.pregnancy_result === 'Positive' ? 'bg-green-100 text-green-800' :
                            record.pregnancy_result === 'Negative' ? 'bg-red-100 text-red-800' :
                            record.pregnancy_result === 'Pending' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }>
                            {record.pregnancy_result}
                          </Badge>
                        </TableCell>
                        <TableCell>{record.prepared_by}</TableCell>
                        <TableCell>
                          <Badge className={
                            record.qc_status === 'Passed' ? 'bg-green-100 text-green-800' :
                            record.qc_status === 'Failed' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }>
                            {record.qc_status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-3 w-3" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="mt-6">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Download className="h-5 w-5 mr-2" />
                  Export & Reports
                </CardTitle>
                <CardDescription>
                  Generate comprehensive reports and export data for analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Data Export</h3>
                    <div className="space-y-2">
                      <Button 
                        onClick={() => exportData('csv')} 
                        className="w-full flex items-center space-x-2"
                      >
                        <Download className="h-4 w-4" />
                        <span>Export to CSV</span>
                      </Button>
                      <Button 
                        onClick={() => exportData('pdf')} 
                        variant="outline" 
                        className="w-full flex items-center space-x-2"
                      >
                        <Download className="h-4 w-4" />
                        <span>Export to PDF</span>
                      </Button>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Report Templates</h3>
                    <div className="space-y-2">
                      <Button variant="outline" className="w-full">Monthly Performance Summary</Button>
                      <Button variant="outline" className="w-full">Media Batch Analysis</Button>
                      <Button variant="outline" className="w-full">Technician Performance</Button>
                      <Button variant="outline" className="w-full">QC Correlation Report</Button>
                    </div>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-blue-800 mb-2">Advanced Analytics (Future Enhancement)</h4>
                  <p className="text-sm text-blue-700">
                    • AI-powered embryo morphology scoring from images<br/>
                    • Predictive outcome modeling based on historical data<br/>
                    • Machine learning recommendations for media optimization<br/>
                    • Automated anomaly detection in performance patterns
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MediaPerformanceTracker; 