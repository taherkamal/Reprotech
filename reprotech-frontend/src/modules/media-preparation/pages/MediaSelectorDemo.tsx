import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { 
  Component,
  TestTube,
  FlaskConical,
  Zap,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import IVFProcedureForm from '../components/IVFProcedureForm';

const MediaSelectorDemo: React.FC = () => {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Component className="h-8 w-8 mr-3 text-blue-600" />
            Media Selector Component Demo
          </h1>
          <p className="text-gray-600 mt-2">
            Demonstration of reusable media selection component for procedure integration
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            Step 5: Complete
          </Badge>
          <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
            Component Demo
          </Badge>
        </div>
      </div>

      {/* Component Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Component className="h-5 w-5 mr-2" />
            MediaSelectorComponent Overview
          </CardTitle>
          <CardDescription>
            Reusable component for media selection and consumption logging across procedures
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Features */}
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-900 flex items-center">
                <CheckCircle2 className="h-4 w-4 mr-2 text-green-600" />
                Key Features
              </h4>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Smart batch filtering (approved, QC passed, available)</li>
                <li>• Real-time volume validation</li>
                <li>• Expiry date warnings</li>
                <li>• Storage location tracking</li>
                <li>• Usage logging with audit trail</li>
              </ul>
            </div>

            {/* Filtering */}
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-900 flex items-center">
                <TestTube className="h-4 w-4 mr-2 text-blue-600" />
                Filtering Logic
              </h4>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Status = 'Approved'</li>
                <li>• QC Status = 'Passed'</li>
                <li>• Remaining volume {'>'} 0</li>
                <li>• Expiry date ≥ today</li>
                <li>• Search by batch ID/name</li>
              </ul>
            </div>

            {/* Validation */}
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-900 flex items-center">
                <FlaskConical className="h-4 w-4 mr-2 text-purple-600" />
                Validation Rules
              </h4>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Volume {'≤'} available amount</li>
                <li>• No expired batches</li>
                <li>• No failed QC batches</li>
                <li>• Required field validation</li>
                <li>• Expiry warnings</li>
              </ul>
            </div>

            {/* Integration */}
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-900 flex items-center">
                <Zap className="h-4 w-4 mr-2 text-orange-600" />
                Integration Points
              </h4>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• IVF procedures</li>
                <li>• ICSI workflows</li>
                <li>• SCNT operations</li>
                <li>• Flushing procedures</li>
                <li>• Any custom procedure</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Component Props */}
      <Card>
        <CardHeader>
          <CardTitle>Component Properties</CardTitle>
          <CardDescription>
            Configuration options for the MediaSelectorComponent
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left p-3">Property</th>
                  <th className="text-left p-3">Type</th>
                  <th className="text-left p-3">Required</th>
                  <th className="text-left p-3">Description</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-100">
                  <td className="p-3 font-mono text-blue-600">procedure_id</td>
                  <td className="p-3">string</td>
                  <td className="p-3">✅</td>
                  <td className="p-3">Unique identifier for the procedure</td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="p-3 font-mono text-blue-600">procedure_type</td>
                  <td className="p-3">'IVF' | 'ICSI' | 'SCNT' | etc.</td>
                  <td className="p-3">✅</td>
                  <td className="p-3">Type of procedure for usage classification</td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="p-3 font-mono text-blue-600">onMediaUsageLogged</td>
                  <td className="p-3">function</td>
                  <td className="p-3">⚪</td>
                  <td className="p-3">Callback when media usage is logged</td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="p-3 font-mono text-blue-600">onMediaSelectionChange</td>
                  <td className="p-3">function</td>
                  <td className="p-3">⚪</td>
                  <td className="p-3">Callback when batch selection changes</td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="p-3 font-mono text-blue-600">required</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3">⚪</td>
                  <td className="p-3">Mark component as required in form</td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="p-3 font-mono text-blue-600">disabled</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3">⚪</td>
                  <td className="p-3">Disable component interaction</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Usage Example */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <ArrowRight className="h-5 w-5 mr-2" />
            Usage Example - IVF Procedure Integration
          </CardTitle>
          <CardDescription>
            Live demonstration of MediaSelectorComponent embedded in an IVF procedure form
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-50 p-4 rounded-lg border-2 border-dashed border-gray-300">
            <p className="text-sm text-gray-600 mb-4 flex items-center">
              <TestTube className="h-4 w-4 mr-2" />
              The form below demonstrates a real integration of the MediaSelectorComponent
            </p>
            <div className="bg-white rounded-lg border border-gray-200 max-h-96 overflow-y-auto">
              <IVFProcedureForm />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Implementation Guide */}
      <Card>
        <CardHeader>
          <CardTitle>Implementation Guide</CardTitle>
          <CardDescription>
            How to integrate MediaSelectorComponent into your procedure forms
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">1. Import the Component</h4>
              <div className="bg-gray-900 text-gray-100 p-4 rounded-lg text-sm font-mono">
                <code>import MediaSelectorComponent from './MediaSelectorComponent';</code>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">2. Add to Your Form</h4>
              <div className="bg-gray-900 text-gray-100 p-4 rounded-lg text-sm font-mono">
                <code>{`<MediaSelectorComponent
  procedure_id={procedureId}
  procedure_type="IVF"
  onMediaUsageLogged={handleMediaUsage}
  required={true}
/>`}</code>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">3. Handle Callbacks</h4>
              <div className="bg-gray-900 text-gray-100 p-4 rounded-lg text-sm font-mono">
                <code>{`const handleMediaUsage = (usage) => {
  // Update your procedure data
  setProcedureData(prev => ({
    ...prev,
    media_usage: usage
  }));
};`}</code>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* System Integration Status */}
      <Card className="border-green-200 bg-green-50">
        <CardHeader>
          <CardTitle className="text-green-800">Complete Media Management System</CardTitle>
          <CardDescription className="text-green-700">
            End-to-end media workflow implementation status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              </div>
              <div className="text-sm font-medium text-green-800">Step 1</div>
              <div className="text-xs text-green-600">Inventory System</div>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              </div>
              <div className="text-sm font-medium text-green-800">Step 2</div>
              <div className="text-xs text-green-600">Media Master</div>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              </div>
              <div className="text-sm font-medium text-green-800">Step 3</div>
              <div className="text-xs text-green-600">Batch Preparation</div>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              </div>
              <div className="text-sm font-medium text-green-800">Step 4</div>
              <div className="text-xs text-green-600">Stock Tracking</div>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              </div>
              <div className="text-sm font-medium text-green-800">Step 5</div>
              <div className="text-xs text-green-600">Media Selector</div>
            </div>
          </div>
          <div className="mt-6 p-4 bg-white rounded-lg border border-green-200">
            <div className="text-sm text-green-800 font-medium mb-2">System Capabilities:</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-green-700">
              <div>
                <div className="font-medium">✅ Formula Definition</div>
                <div>• Chemical composition with inventory links</div>
                <div>• Auto-calculation (fixed & osmole-based)</div>
                <div>• QC specifications and validation</div>
              </div>
              <div>
                <div className="font-medium">✅ Batch Management</div>
                <div>• Step-by-step preparation guidance</div>
                <div>• Quality control integration</div>
                <div>• Inventory usage tracking</div>
              </div>
              <div>
                <div className="font-medium">✅ Stock Control</div>
                <div>• Real-time consumption monitoring</div>
                <div>• Expiry and low-stock alerts</div>
                <div>• Storage location management</div>
              </div>
              <div>
                <div className="font-medium">✅ Procedure Integration</div>
                <div>• Reusable selection component</div>
                <div>• Cross-module compatibility</div>
                <div>• Complete audit trail</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MediaSelectorDemo; 