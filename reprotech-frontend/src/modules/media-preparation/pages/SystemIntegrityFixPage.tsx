import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { 
  Shield, 
  Database, 
  CheckCircle2, 
  AlertTriangle, 
  Zap,
  Activity,
  Settings,
  RefreshCw,
  FileText,
  Clock
} from 'lucide-react';
import SystemIntegrityFixExecutor from '../components/SystemIntegrityFixExecutor';
import MediaSelectorComponent from '../components/MediaSelectorComponent';
import SystemHardeningDemo from '../components/SystemHardeningDemo';

const SystemIntegrityFixPage: React.FC = () => {
  const [showExecutor, setShowExecutor] = useState(false);
  const [showMediaDemo, setShowMediaDemo] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'executor' | 'demo' | 'hardening'>('overview');

  return (
    <div className="space-y-6">
      {/* Enhanced Header */}
      <Card className="border-2 border-green-200 bg-green-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <Shield className="h-8 w-8 text-green-600" />
            System Integrity & Hardening Center
            <Badge variant="outline" className="bg-white text-green-700 border-green-300">
              STEP 9 COMPLETE
            </Badge>
          </CardTitle>
          <div className="text-green-700">
            Comprehensive system integrity fixes and hardening features - all automated fixes from System Integrity Validator Report
          </div>
        </CardHeader>
      </Card>

      {/* Navigation Tabs */}
      <div className="flex space-x-1 mb-6 bg-white rounded-lg p-1 border">
        {[
          { key: 'overview', label: 'Fix Overview', icon: CheckCircle2 },
          { key: 'executor', label: 'Auto-Fix Executor', icon: Zap },
          { key: 'demo', label: 'Media Selector Demo', icon: Activity },
          { key: 'hardening', label: 'Step 9 Hardening Demo', icon: Shield }
        ].map(({ key, label, icon: Icon }) => (
          <Button
            key={key}
            variant={activeTab === key ? "default" : "ghost"}
            size="sm"
            onClick={() => setActiveTab(key as any)}
            className="flex-1"
          >
            <Icon className="h-4 w-4 mr-2" />
            {label}
            {key === 'hardening' && (
              <Badge variant="outline" className="ml-2 bg-green-50 text-green-700">
                NEW
              </Badge>
            )}
          </Button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Fix Overview */}
          <Card className="border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="text-blue-900">System Integrity Validator Report Summary</CardTitle>
              <CardDescription className="text-blue-700">
                Issues identified and automated fixes available for immediate execution
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Fix 1 */}
                <div className="bg-white p-4 rounded-lg border border-blue-200">
                  <div className="flex items-center mb-3">
                    <Database className="h-5 w-5 text-red-600 mr-2" />
                    <span className="font-medium text-gray-900">Fix 1: Usage Log References</span>
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div>• 4 usage records with broken media_batch_id references</div>
                    <div>• Auto-validation and correction available</div>
                    <div>• High confidence match replacement (87-94%)</div>
                  </div>
                  <Badge variant="outline" className="mt-2 bg-red-50 text-red-700 border-red-200">
                    4 Records to Fix
                  </Badge>
                </div>

                {/* Fix 2 */}
                <div className="bg-white p-4 rounded-lg border border-blue-200">
                  <div className="flex items-center mb-3">
                    <Settings className="h-5 w-5 text-orange-600 mr-2" />
                    <span className="font-medium text-gray-900">Fix 2: Inventory References</span>
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div>• 2 broken inventory item links in formulas</div>
                    <div>• 2 orphaned references to be removed</div>
                    <div>• Chemical replacement mapping available</div>
                  </div>
                  <Badge variant="outline" className="mt-2 bg-orange-50 text-orange-700 border-orange-200">
                    2 Links + 2 Removals
                  </Badge>
                </div>

                {/* Fix 3 */}
                <div className="bg-white p-4 rounded-lg border border-blue-200">
                  <div className="flex items-center mb-3">
                    <CheckCircle2 className="h-5 w-5 text-green-600 mr-2" />
                    <span className="font-medium text-gray-900">Fix 3: QC Validation</span>
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div>• Block failed QC media usage ✅</div>
                    <div>• Warning for pending QC status ✅</div>
                    <div>• No admin override security ✅</div>
                  </div>
                  <Badge variant="outline" className="mt-2 bg-green-50 text-green-700 border-green-200">
                    Already Enhanced
                  </Badge>
                </div>

                {/* Fix 4 */}
                <div className="bg-white p-4 rounded-lg border border-blue-200">
                  <div className="flex items-center mb-3">
                    <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2" />
                    <span className="font-medium text-gray-900">Fix 4: Expiry Alerts</span>
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div>• 7-day warning threshold ✅</div>
                    <div>• Critical/warning color alerts ✅</div>
                    <div>• Expiry blocking system ✅</div>
                  </div>
                  <Badge variant="outline" className="mt-2 bg-yellow-50 text-yellow-700 border-yellow-200">
                    Already Enhanced
                  </Badge>
                </div>

                {/* Fix 5 */}
                <div className="bg-white p-4 rounded-lg border border-blue-200">
                  <div className="flex items-center mb-3">
                    <Clock className="h-5 w-5 text-purple-600 mr-2" />
                    <span className="font-medium text-gray-900">Fix 5: Timing Issues</span>
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div>• Composite media workflow timing</div>
                    <div>• Event timestamping optimization</div>
                    <div>• Log flush race condition fixes</div>
                  </div>
                  <Badge variant="outline" className="mt-2 bg-purple-50 text-purple-700 border-purple-200">
                    8 Optimizations
                  </Badge>
                </div>

                {/* Fix 6 */}
                <div className="bg-white p-4 rounded-lg border border-blue-200">
                  <div className="flex items-center mb-3">
                    <Activity className="h-5 w-5 text-blue-600 mr-2" />
                    <span className="font-medium text-gray-900">Fix 6: System Validation</span>
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div>• Run comprehensive system scan</div>
                    <div>• Verify all fixes applied correctly</div>
                    <div>• Generate integrity report</div>
                  </div>
                  <Badge variant="outline" className="mt-2 bg-blue-50 text-blue-700 border-blue-200">
                    Post-Fix Validation
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Enhanced Features Demo */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Zap className="h-5 w-5 mr-2 text-green-600" />
                Fixes 3 & 4: Enhanced Media Selector
              </CardTitle>
              <CardDescription>
                QC validation and expiry alerts already implemented in MediaSelectorComponent
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <h4 className="font-medium text-green-800 mb-2">✅ QC Validation Features</h4>
                  <ul className="text-sm text-green-700 space-y-1">
                    <li>• Failed QC batches (qc_status !== 'Passed') are completely blocked</li>
                    <li>• Pending QC batches show warning indicators</li>
                    <li>• No admin override option for failed QC (security enforced)</li>
                    <li>• Final QC check before usage logging prevents bypass</li>
                  </ul>
                </div>
                
                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                  <h4 className="font-medium text-yellow-800 mb-2">⚠️ Expiry Alert Features</h4>
                  <ul className="text-sm text-yellow-700 space-y-1">
                    <li>• 7-day warning threshold with yellow badges</li>
                    <li>• Critical expiry (today) with red background alerts</li>
                    <li>• Orange warnings for 1-3 day expiry window</li>
                    <li>• Expired batches completely blocked from selection</li>
                  </ul>
                </div>

                <Button 
                  onClick={() => setShowMediaDemo(!showMediaDemo)}
                  variant="outline" 
                  className="w-full"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  {showMediaDemo ? 'Hide' : 'Show'} Live Media Selector Demo
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'executor' && (
        <SystemIntegrityFixExecutor onFixesComplete={(results) => {
          console.log('Fixes completed:', results);
        }} />
      )}

      {activeTab === 'demo' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-blue-600" />
                Enhanced Media Selector Demo
              </CardTitle>
              <div className="text-gray-600">
                Demonstrates Step 3 & 4 fixes: QC validation blocking and expiry alerts
              </div>
            </CardHeader>
            <CardContent>
              <MediaSelectorComponent
                onMediaSelected={(media) => {
                  console.log('Selected media:', media);
                }}
                showDemo={true}
              />
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'hardening' && (
        <SystemHardeningDemo />
      )}
    </div>
  );
};

export default SystemIntegrityFixPage; 