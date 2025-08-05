import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  Activity,
  Zap,
  TrendingUp,
  Brain,
  CheckCircle,
  Users,
  BarChart3,
  Sparkles,
  ArrowRight,
  Play,
  Pause,
  Monitor,
  MapPin,
  Clock
} from 'lucide-react';

export const WorkflowDemo: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-full border border-blue-200">
          <Sparkles className="h-4 w-4 text-blue-600" />
          <span className="text-sm font-semibold text-blue-800">Revolutionary Navigation System</span>
        </div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700 bg-clip-text text-transparent">
          Workflow-Oriented Design
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Experience the future of veterinary biotechnology management with our revolutionary workflow-oriented navigation system
        </p>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Workflow Organization */}
        <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl">
                <Activity className="h-5 w-5 text-white" />
              </div>
              <CardTitle className="text-lg">Smart Workflow Organization</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Modules are now organized by actual business workflows, not technical categories
            </p>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span className="text-sm">Registration → Health → Tracking</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span className="text-sm">Breeding → Collection → Transfer</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span className="text-sm">Sample → Analysis → Results</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Progress Tracking */}
        <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl">
                <TrendingUp className="h-5 w-5 text-white" />
              </div>
              <CardTitle className="text-lg">Real-time Progress Tracking</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Visual progress bars show completion status for each workflow
            </p>
            <div className="space-y-3">
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Command Center</span>
                  <span className="font-medium">95%</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full">
                  <div className="h-2 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full" style={{ width: '95%' }} />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Reproduction</span>
                  <span className="font-medium">92%</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full">
                  <div className="h-2 bg-gradient-to-r from-pink-600 to-rose-600 rounded-full" style={{ width: '92%' }} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AI Integration */}
        <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-purple-600 to-violet-600 rounded-xl">
                <Brain className="h-5 w-5 text-white" />
              </div>
              <CardTitle className="text-lg">AI-Powered Intelligence</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Integrated AI analytics and predictive insights across all workflows
            </p>
            <div className="flex items-center justify-between">
              <Badge variant="outline" className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
                <Brain className="h-3 w-3 mr-1" />
                AI Ready
              </Badge>
              <Badge variant="success" className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
                <Zap className="h-3 w-3 mr-1" />
                Live
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Smooth Interactions */}
        <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-orange-600 to-red-600 rounded-xl">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <CardTitle className="text-lg">Smooth Interactions</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Buttery smooth animations and transitions enhance user experience
            </p>
            <div className="flex items-center space-x-2">
              <Button size="sm" className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600">
                <Play className="h-3 w-3 mr-1" />
                Demo
              </Button>
              <Button size="sm" variant="outline">
                <ArrowRight className="h-3 w-3 mr-1" />
                Explore
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Quick Access */}
        <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-teal-600 to-cyan-600 rounded-xl">
                <Zap className="h-5 w-5 text-white" />
              </div>
              <CardTitle className="text-lg">Quick Access Panel</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Priority items are highlighted for instant access to critical workflows
            </p>
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-sm">
                <BarChart3 className="h-3 w-3 text-blue-500" />
                <span>Analytics Dashboard</span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <Users className="h-3 w-3 text-green-500" />
                <span>Animal Registry</span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <Monitor className="h-3 w-3 text-purple-500" />
                <span>Live Monitoring</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* System Status */}
        <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-emerald-600 to-green-600 rounded-xl">
                <Monitor className="h-5 w-5 text-white" />
              </div>
              <CardTitle className="text-lg">Live System Status</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Real-time system health monitoring and workflow statistics
            </p>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div>
                <div className="text-lg font-bold text-blue-600">8</div>
                <div className="text-xs text-gray-500">Workflows</div>
              </div>
              <div>
                <div className="text-lg font-bold text-green-600">42</div>
                <div className="text-xs text-gray-500">Active</div>
              </div>
              <div>
                <div className="text-lg font-bold text-purple-600">89%</div>
                <div className="text-xs text-gray-500">Complete</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Call to Action */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl text-white shadow-lg hover:shadow-xl transition-all duration-300">
          <Sparkles className="h-5 w-5" />
          <span className="font-semibold">Revolutionary Navigation is Now Live!</span>
        </div>
        <p className="text-gray-600">
          Navigate through the sidebar to experience the new workflow-oriented design
        </p>
      </div>
    </div>
  );
}; 