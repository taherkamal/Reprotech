import React, { useState, useEffect } from 'react';
import { Activity, Thermometer, Database, Cpu, WifiOff, Wifi } from 'lucide-react';
import { ModuleTemplate } from '@/components/ui/ModuleTemplate';
import realApiService from '@/services/realApiService';

interface EquipmentStatus {
  id: string;
  name: string;
  status: string;
  last_check_in: string;
}

interface SystemMetric {
  name: string;
  value: string;
  unit: string;
}

interface MonitoringData {
  equipment_status: EquipmentStatus[];
  system_metrics: SystemMetric[];
}

export const RealtimeMonitoringPage: React.FC = () => {
  const [data, setData] = useState<MonitoringData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await realApiService.getMonitoringData();
        setData(response);
        setError(null);
      } catch (err) {
        setError('Failed to fetch monitoring data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, []);

  if (loading && !data) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'online':
        return <Wifi className="text-green-500" />;
      case 'offline':
        return <WifiOff className="text-red-500" />;
      default:
        return <Activity className="text-gray-500" />;
    }
  };

  const getMetricIcon = (name: string) => {
    switch (name.toLowerCase()) {
      case 'api response time':
        return <Activity className="text-blue-500" />;
      case 'database connections':
        return <Database className="text-purple-500" />;
      case 'cpu usage':
        return <Cpu className="text-orange-500" />;
      default:
        return <Thermometer className="text-gray-500" />;
    }
  };

  return (
    <ModuleTemplate title="Real-time Monitoring" description="Live system monitoring and alerts for laboratory operations" icon={Activity} color="blue">
      <div className="p-6 bg-gray-50 min-h-screen">
        <h1 className="text-3xl font-bold mb-6">Real-time Monitoring</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Equipment Status</h2>
            <div className="space-y-4">
              {data?.equipment_status.map(item => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    {getStatusIcon(item.status)}
                    <span className="ml-3 font-medium">{item.name}</span>
                  </div>
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${item.status === 'Online' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">System Metrics</h2>
            <div className="space-y-4">
              {data?.system_metrics.map(metric => (
                <div key={metric.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    {getMetricIcon(metric.name)}
                    <span className="ml-3 font-medium">{metric.name}</span>
                  </div>
                  <span className="font-bold text-lg">{metric.value} {metric.unit}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </ModuleTemplate>
  );
};
 