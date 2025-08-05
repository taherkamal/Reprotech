import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  Calculator,
  Calendar,
  DollarSign,
  Users,
  Clock,
  TrendingDown,
  Settings,
  Play,
  Pause,
  RefreshCw,
  Eye,
  FileText,
  CheckCircle,
  XCircle,
  Filter,
  Download,
  Bell,
  Zap
} from 'lucide-react';
import {
  AttendancePenalty,
  MonthlyAttendanceSummary,
  PenaltyType,
  AttendanceStatus
} from '../types/attendanceTypes';
import { attendanceService } from '../services/attendanceService';
import { smartTriggerService } from '../services/smartTriggerService';

interface LeavePenaltyAutomationProps {
  onPenaltyApplied?: (penalty: AttendancePenalty) => void;
}

const LeavePenaltyAutomation: React.FC<LeavePenaltyAutomationProps> = ({ onPenaltyApplied }) => {
  const [activeTab, setActiveTab] = useState<'penalties' | 'automation' | 'reports'>('penalties');
  const [penalties, setPenalties] = useState<AttendancePenalty[]>([]);
  const [summaries, setSummaries] = useState<MonthlyAttendanceSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [automationEnabled, setAutomationEnabled] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().substring(0, 7));

  // Statistics
  const [stats, setStats] = useState({
    totalPenalties: 0,
    totalDeductions: 0,
    averagePenaltyAmount: 0,
    topViolationType: 'Late Arrival',
    automationSavings: 0
  });

  useEffect(() => {
    loadData();
  }, [selectedMonth]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Mock penalty data
      const mockPenalties: AttendancePenalty[] = [
        {
          id: 'penalty-001',
          attendanceId: 'att-001',
          employeeId: 'EMP-001',
          penaltyType: 'Warning',
          reason: 'Late arrival by 20 minutes',
          amount: 0,
          deductFromSalary: false,
          deductFromLeaves: 0,
          appliedDate: '2024-07-08',
          appliedBy: 'SYSTEM',
          isActive: true
        },
        {
          id: 'penalty-002',
          attendanceId: 'att-002',
          employeeId: 'EMP-002',
          penaltyType: 'Deduction',
          reason: 'Consecutive late arrivals (3rd instance)',
          amount: 50,
          deductFromSalary: true,
          deductFromLeaves: 0,
          appliedDate: '2024-07-07',
          appliedBy: 'SYSTEM',
          isActive: true
        },
        {
          id: 'penalty-003',
          attendanceId: 'att-003',
          employeeId: 'EMP-003',
          penaltyType: 'LeaveCut',
          reason: 'Unauthorized absence',
          amount: 0,
          deductFromSalary: false,
          deductFromLeaves: 1,
          appliedDate: '2024-07-06',
          appliedBy: 'SYSTEM',
          isActive: true
        }
      ];

      setPenalties(mockPenalties);

      // Calculate stats
      setStats({
        totalPenalties: mockPenalties.length,
        totalDeductions: mockPenalties.filter(p => p.deductFromSalary).reduce((sum, p) => sum + p.amount, 0),
        averagePenaltyAmount: mockPenalties.filter(p => p.amount > 0).reduce((sum, p) => sum + p.amount, 0) / mockPenalties.filter(p => p.amount > 0).length || 0,
        topViolationType: 'Late Arrival',
        automationSavings: 2400 // Mock savings from automation
      });

      // Mock monthly summaries
      const mockSummaries = await attendanceService.generateMonthlyReport(selectedMonth);
      setSummaries(mockSummaries);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyPenalty = async (employeeId: string, penaltyType: PenaltyType, reason: string, amount: number) => {
    try {
      const penalty: AttendancePenalty = {
        id: `penalty-${Date.now()}`,
        attendanceId: `att-${Date.now()}`,
        employeeId,
        penaltyType,
        reason,
        amount,
        deductFromSalary: penaltyType === 'Deduction' || penaltyType === 'Fine',
        deductFromLeaves: penaltyType === 'LeaveCut' ? 1 : 0,
        appliedDate: new Date().toISOString().split('T')[0],
        appliedBy: 'SYSTEM',
        isActive: true
      };

      setPenalties([...penalties, penalty]);

      // Trigger notification
      await smartTriggerService.onAttendancePenalty({
        employeeId,
        employeeName: `Employee ${employeeId}`,
        penaltyType,
        reason,
        amount,
        date: penalty.appliedDate
      });

      if (onPenaltyApplied) {
        onPenaltyApplied(penalty);
      }
    } catch (error) {
      console.error('Error applying penalty:', error);
    }
  };

  const toggleAutomation = () => {
    setAutomationEnabled(!automationEnabled);
    // Here you would call the API to enable/disable automation
  };

  const getPenaltyTypeColor = (type: PenaltyType) => {
    const colors = {
      None: 'bg-gray-100 text-gray-800',
      Warning: 'bg-yellow-100 text-yellow-800',
      Deduction: 'bg-red-100 text-red-800',
      LeaveCut: 'bg-orange-100 text-orange-800',
      Fine: 'bg-purple-100 text-purple-800',
      Suspension: 'bg-black text-white'
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  const renderPenaltiesTab = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Penalties</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalPenalties}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-orange-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Deductions</p>
              <p className="text-2xl font-bold text-gray-900">${stats.totalDeductions}</p>
            </div>
            <DollarSign className="w-8 h-8 text-red-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg. Penalty</p>
              <p className="text-2xl font-bold text-gray-900">${Math.round(stats.averagePenaltyAmount)}</p>
            </div>
            <Calculator className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Top Violation</p>
              <p className="text-lg font-bold text-gray-900">{stats.topViolationType}</p>
            </div>
            <TrendingDown className="w-8 h-8 text-yellow-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Auto Savings</p>
              <p className="text-2xl font-bold text-gray-900">${stats.automationSavings}</p>
            </div>
            <Zap className="w-8 h-8 text-green-500" />
          </div>
        </div>
      </div>

      {/* Penalties List */}
      <div className="bg-white rounded-lg border">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Recent Penalties</h3>
            <div className="flex items-center space-x-3">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                <option value="2024-07">July 2024</option>
                <option value="2024-06">June 2024</option>
                <option value="2024-05">May 2024</option>
              </select>
              <button
                onClick={loadData}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="text-left py-3 px-6 font-medium text-gray-900">Employee</th>
                <th className="text-left py-3 px-6 font-medium text-gray-900">Penalty Type</th>
                <th className="text-left py-3 px-6 font-medium text-gray-900">Reason</th>
                <th className="text-left py-3 px-6 font-medium text-gray-900">Amount</th>
                <th className="text-left py-3 px-6 font-medium text-gray-900">Date</th>
                <th className="text-left py-3 px-6 font-medium text-gray-900">Applied By</th>
                <th className="text-right py-3 px-6 font-medium text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {penalties.map((penalty) => (
                <tr key={penalty.id} className="hover:bg-gray-50">
                  <td className="py-4 px-6">
                    <div className="font-medium text-gray-900">{penalty.employeeId}</div>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPenaltyTypeColor(penalty.penaltyType)}`}>
                      {penalty.penaltyType}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm text-gray-600">{penalty.reason}</span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-sm">
                      {penalty.deductFromSalary && penalty.amount > 0 && (
                        <div className="font-medium text-red-600">${penalty.amount}</div>
                      )}
                      {penalty.deductFromLeaves > 0 && (
                        <div className="font-medium text-orange-600">{penalty.deductFromLeaves} day(s)</div>
                      )}
                      {!penalty.deductFromSalary && penalty.deductFromLeaves === 0 && (
                        <span className="text-gray-400">-</span>
                      )}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm text-gray-600">
                      {new Date(penalty.appliedDate).toLocaleDateString()}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-2">
                      {penalty.appliedBy === 'SYSTEM' ? (
                        <span className="flex items-center space-x-1 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                          <Zap className="w-3 h-3" />
                          <span>AUTO</span>
                        </span>
                      ) : (
                        <span className="text-sm text-gray-600">{penalty.appliedBy}</span>
                      )}
                    </div>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end space-x-1">
                      <button className="p-1 text-gray-400 hover:text-blue-600">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-1 text-gray-400 hover:text-green-600">
                        <FileText className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderAutomationTab = () => (
    <div className="space-y-6">
      {/* Automation Status */}
      <div className="bg-white rounded-lg border p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Penalty Automation</h3>
            <p className="text-gray-600">Automatically apply penalties based on attendance rules</p>
          </div>
          <div className="flex items-center space-x-3">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              automationEnabled ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {automationEnabled ? 'Enabled' : 'Disabled'}
            </span>
            <button
              onClick={toggleAutomation}
              className={`p-2 rounded-lg ${
                automationEnabled ? 'bg-red-100 hover:bg-red-200' : 'bg-green-100 hover:bg-green-200'
              }`}
            >
              {automationEnabled ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Automation Rules */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Late Arrival Rules</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <div>
                <div className="font-medium text-gray-900">1st Late (16+ min)</div>
                <div className="text-sm text-gray-600">Warning notification</div>
              </div>
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
              <div>
                <div className="font-medium text-gray-900">3rd Late (same month)</div>
                <div className="text-sm text-gray-600">5% salary deduction</div>
              </div>
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
              <div>
                <div className="font-medium text-gray-900">5+ Late (same month)</div>
                <div className="text-sm text-gray-600">1-day leave deduction</div>
              </div>
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Absence Rules</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div>
                <div className="font-medium text-gray-900">Unauthorized Absence</div>
                <div className="text-sm text-gray-600">1-day leave deduction</div>
              </div>
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
              <div>
                <div className="font-medium text-gray-900">3+ Consecutive Days</div>
                <div className="text-sm text-gray-600">Manager escalation</div>
              </div>
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <div className="font-medium text-gray-900">Pattern Recognition</div>
                <div className="text-sm text-gray-600">AI-based detection</div>
              </div>
              <XCircle className="w-5 h-5 text-gray-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="bg-white rounded-lg border p-6">
        <h4 className="font-semibold text-gray-900 mb-4">Automation Performance</h4>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">94.2%</div>
            <div className="text-sm text-gray-600">Accuracy Rate</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">1.2s</div>
            <div className="text-sm text-gray-600">Avg. Processing Time</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">247</div>
            <div className="text-sm text-gray-600">Penalties Applied</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">15h</div>
            <div className="text-sm text-gray-600">Time Saved</div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderReportsTab = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Penalty Impact Report</h3>
        
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{summaries.length}</div>
              <div className="text-sm text-red-700">Employees with Penalties</div>
            </div>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">87.5%</div>
              <div className="text-sm text-green-700">Improvement Rate</div>
            </div>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">24h</div>
              <div className="text-sm text-blue-700">Avg. Resolution Time</div>
            </div>
          </div>
        </div>

        {/* Monthly Summary Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="text-left py-3 px-4 font-medium text-gray-900">Employee</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Attendance %</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Late Days</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Penalties</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Deductions</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {summaries.slice(0, 10).map((summary) => (
                <tr key={summary.id} className="hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div className="font-medium text-gray-900">{summary.employeeName}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className={`font-medium ${
                      summary.attendancePercentage >= 95 ? 'text-green-600' :
                      summary.attendancePercentage >= 85 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {summary.attendancePercentage.toFixed(1)}%
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-gray-600">{summary.totalLateDays}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-gray-600">{summary.totalPenalties}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-red-600">${summary.salaryDeductions}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      summary.attendancePercentage >= 95 ? 'bg-green-100 text-green-800' :
                      summary.attendancePercentage >= 85 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {summary.attendancePercentage >= 95 ? 'Excellent' :
                       summary.attendancePercentage >= 85 ? 'Good' : 'Needs Improvement'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Leave Penalty Automation</h2>
            <p className="text-gray-600">Automate deductions for repeated absences and attendance violations</p>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setActiveTab('penalties')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'penalties'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <AlertTriangle className="w-4 h-4 inline mr-2" />
              Penalties
            </button>
            <button
              onClick={() => setActiveTab('automation')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'automation'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Zap className="w-4 h-4 inline mr-2" />
              Automation
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'reports'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <FileText className="w-4 h-4 inline mr-2" />
              Reports
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {activeTab === 'penalties' && renderPenaltiesTab()}
        {activeTab === 'automation' && renderAutomationTab()}
        {activeTab === 'reports' && renderReportsTab()}
      </div>
    </div>
  );
};

export default LeavePenaltyAutomation; 