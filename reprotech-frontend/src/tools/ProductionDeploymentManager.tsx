import React, { useState, useEffect, useRef } from 'react';
import { 
  Server, 
  Package, 
  Upload as CloudUpload, 
  Shield, 
  Database, 
  Monitor, 
  Settings, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Play,
  Download,
  RefreshCw,
  Globe,
  Lock,
  Zap,
  HardDrive,
  Network,
  Container as Dock,
  GitBranch,
  Eye,
  AlertCircle,
  Clock,
  Users,
  Activity
} from 'lucide-react';

interface DeploymentConfig {
  environment: 'development' | 'staging' | 'production';
  version: string;
  buildTarget: string;
  enableSSR: boolean;
  enablePWA: boolean;
  enableCaching: boolean;
  enableMonitoring: boolean;
  enableSecurity: boolean;
  enableBackups: boolean;
  scalingConfig: {
    minReplicas: number;
    maxReplicas: number;
    targetCPU: number;
    targetMemory: number;
  };
  domainConfig: {
    primaryDomain: string;
    alternativeDomains: string[];
    useSSL: boolean;
    useCDN: boolean;
  };
  databaseConfig: {
    type: 'postgresql' | 'mysql' | 'mongodb';
    replication: boolean;
    backupSchedule: string;
    maxConnections: number;
  };
}

interface DeploymentStep {
  id: string;
  name: string;
  description: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  duration?: number;
  logs: string[];
  dependencies: string[];
}

interface DeploymentMetrics {
  timestamp: number;
  cpuUsage: number;
  memoryUsage: number;
  diskUsage: number;
  networkIn: number;
  networkOut: number;
  requestsPerSecond: number;
  responseTime: number;
  errorRate: number;
  activeUsers: number;
}

interface HealthCheck {
  service: string;
  status: 'healthy' | 'unhealthy' | 'degraded';
  lastCheck: number;
  responseTime: number;
  message?: string;
}

const ProductionDeploymentManager: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState<'config' | 'deployment' | 'monitoring' | 'security' | 'maintenance'>('config');
  const [isDeploying, setIsDeploying] = useState(false);
  const [deploymentConfig, setDeploymentConfig] = useState<DeploymentConfig>({
    environment: 'production',
    version: '1.0.0',
    buildTarget: 'production',
    enableSSR: true,
    enablePWA: true,
    enableCaching: true,
    enableMonitoring: true,
    enableSecurity: true,
    enableBackups: true,
    scalingConfig: {
      minReplicas: 3,
      maxReplicas: 10,
      targetCPU: 70,
      targetMemory: 80
    },
    domainConfig: {
      primaryDomain: 'reprotech.duckdns.org',
      alternativeDomains: ['reprotech.app', 'reprotech.com'],
      useSSL: true,
      useCDN: true
    },
    databaseConfig: {
      type: 'postgresql',
      replication: true,
      backupSchedule: '0 2 * * *', // Daily at 2 AM
      maxConnections: 100
    }
  });
  
  const [deploymentSteps, setDeploymentSteps] = useState<DeploymentStep[]>([]);
  const [deploymentMetrics, setDeploymentMetrics] = useState<DeploymentMetrics[]>([]);
  const [healthChecks, setHealthChecks] = useState<HealthCheck[]>([]);
  const [currentMetrics, setCurrentMetrics] = useState<DeploymentMetrics | null>(null);
  
  const metricsIntervalRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const healthCheckIntervalRef = useRef<NodeJS.Timeout | undefined>(undefined);

  // Deployment environments
  const environments = {
    development: {
      name: 'Development',
      color: 'blue',
      domain: 'dev.reprotech.local',
      resources: { cpu: '500m', memory: '512Mi', replicas: 1 }
    },
    staging: {
      name: 'Staging',
      color: 'yellow',
      domain: 'staging.reprotech.app',
      resources: { cpu: '1000m', memory: '1Gi', replicas: 2 }
    },
    production: {
      name: 'Production',
      color: 'green',
      domain: 'reprotech.app',
      resources: { cpu: '2000m', memory: '2Gi', replicas: 3 }
    }
  };

  // Services to monitor
  const services = [
    { name: 'Frontend', endpoint: '/health', icon: Globe },
    { name: 'Backend API', endpoint: '/api/health', icon: Server },
    { name: 'Database', endpoint: '/db/health', icon: Database },
    { name: 'Redis Cache', endpoint: '/cache/health', icon: Zap },
    { name: 'File Storage', endpoint: '/storage/health', icon: HardDrive },
    { name: 'CDN', endpoint: '/cdn/health', icon: Network },
    { name: 'Authentication', endpoint: '/auth/health', icon: Lock },
    { name: 'Monitoring', endpoint: '/monitoring/health', icon: Monitor }
  ];

  // Initialize deployment steps
  const initializeDeploymentSteps = (): DeploymentStep[] => [
    {
      id: 'pre-deployment',
      name: 'Pre-deployment Checks',
      description: 'Validate configuration and run pre-deployment tests',
      status: 'pending',
      logs: [],
      dependencies: []
    },
    {
      id: 'build',
      name: 'Build Application',
      description: 'Build optimized production bundle',
      status: 'pending',
      logs: [],
      dependencies: ['pre-deployment']
    },
    {
      id: 'test',
      name: 'Run Tests',
      description: 'Execute unit, integration, and e2e tests',
      status: 'pending',
      logs: [],
      dependencies: ['build']
    },
    {
      id: 'security-scan',
      name: 'Security Scan',
      description: 'Scan for security vulnerabilities',
      status: 'pending',
      logs: [],
      dependencies: ['test']
    },
    {
      id: 'containerize',
      name: 'Containerize Application',
      description: 'Build and push Docker images',
      status: 'pending',
      logs: [],
      dependencies: ['security-scan']
    },
    {
      id: 'database-migration',
      name: 'Database Migration',
      description: 'Run database migrations and updates',
      status: 'pending',
      logs: [],
      dependencies: ['containerize']
    },
    {
      id: 'deploy',
      name: 'Deploy to Production',
      description: 'Deploy application to production environment',
      status: 'pending',
      logs: [],
      dependencies: ['database-migration']
    },
    {
      id: 'health-check',
      name: 'Health Check',
      description: 'Verify all services are running correctly',
      status: 'pending',
      logs: [],
      dependencies: ['deploy']
    },
    {
      id: 'smoke-test',
      name: 'Smoke Tests',
      description: 'Run critical path tests on production',
      status: 'pending',
      logs: [],
      dependencies: ['health-check']
    },
    {
      id: 'post-deployment',
      name: 'Post-deployment Tasks',
      description: 'Update monitoring, notifications, and documentation',
      status: 'pending',
      logs: [],
      dependencies: ['smoke-test']
    }
  ];

  // Simulate deployment step execution
  const executeDeploymentStep = async (step: DeploymentStep): Promise<void> => {
    return new Promise((resolve, reject) => {
      const duration = Math.random() * 5000 + 2000; // 2-7 seconds
      const logs = [
        `Starting ${step.name}...`,
        `Initializing step: ${step.id}`,
        `Running ${step.description}...`
      ];

      // Add progressive logs
      const logInterval = setInterval(() => {
        const progressLogs = [
          `${step.name} - Processing...`,
          `${step.name} - Validating...`,
          `${step.name} - Executing...`,
          `${step.name} - Finalizing...`
        ];
        
        logs.push(progressLogs[Math.floor(Math.random() * progressLogs.length)]);
        
        setDeploymentSteps(prev => prev.map(s => 
          s.id === step.id 
            ? { ...s, logs: [...logs], status: 'running' }
            : s
        ));
      }, 800);

      setTimeout(() => {
        clearInterval(logInterval);
        
        // Simulate success/failure
        const success = Math.random() > 0.1; // 90% success rate
        
        if (success) {
          logs.push(`${step.name} completed successfully`);
          setDeploymentSteps(prev => prev.map(s => 
            s.id === step.id 
              ? { ...s, status: 'completed', duration: duration, logs }
              : s
          ));
          resolve();
        } else {
          logs.push(`${step.name} failed with error`);
          setDeploymentSteps(prev => prev.map(s => 
            s.id === step.id 
              ? { ...s, status: 'failed', duration: duration, logs }
              : s
          ));
          reject(new Error(`${step.name} failed`));
        }
      }, duration);
    });
  };

  // Start deployment
  const startDeployment = async () => {
    setIsDeploying(true);
    const steps = initializeDeploymentSteps();
    setDeploymentSteps(steps);
    
    try {
      for (const step of steps) {
        // Check if all dependencies are completed
        const dependenciesCompleted = step.dependencies.every(depId => {
          const depStep = steps.find(s => s.id === depId);
          return depStep?.status === 'completed';
        });
        
        if (!dependenciesCompleted) {
          console.warn(`Skipping ${step.name} - dependencies not met`);
          continue;
        }
        
        await executeDeploymentStep(step);
      }
      
      console.log('Deployment completed successfully!');
    } catch (error) {
      console.error('Deployment failed:', error);
    } finally {
      setIsDeploying(false);
    }
  };

  // Generate mock metrics
  const generateMetrics = (): DeploymentMetrics => ({
    timestamp: Date.now(),
    cpuUsage: Math.random() * 30 + 20, // 20-50%
    memoryUsage: Math.random() * 40 + 30, // 30-70%
    diskUsage: Math.random() * 20 + 40, // 40-60%
    networkIn: Math.random() * 100 + 50, // 50-150 MB/s
    networkOut: Math.random() * 80 + 30, // 30-110 MB/s
    requestsPerSecond: Math.random() * 500 + 200, // 200-700 RPS
    responseTime: Math.random() * 100 + 50, // 50-150ms
    errorRate: Math.random() * 2, // 0-2%
    activeUsers: Math.floor(Math.random() * 500 + 100) // 100-600 users
  });

  // Generate mock health checks
  const generateHealthChecks = (): HealthCheck[] => {
    return services.map(service => ({
      service: service.name,
      status: Math.random() > 0.1 ? 'healthy' : (Math.random() > 0.5 ? 'degraded' : 'unhealthy'),
      lastCheck: Date.now(),
      responseTime: Math.random() * 100 + 20,
      message: Math.random() > 0.8 ? 'Service responding slowly' : undefined
    }));
  };

  // Start monitoring
  const startMonitoring = () => {
    metricsIntervalRef.current = setInterval(() => {
      const metrics = generateMetrics();
      setCurrentMetrics(metrics);
      setDeploymentMetrics(prev => [...prev.slice(-119), metrics]); // Keep last 120 entries
    }, 5000);

    healthCheckIntervalRef.current = setInterval(() => {
      setHealthChecks(generateHealthChecks());
    }, 10000);
  };

  // Stop monitoring
  const stopMonitoring = () => {
    if (metricsIntervalRef.current) {
      clearInterval(metricsIntervalRef.current);
    }
    if (healthCheckIntervalRef.current) {
      clearInterval(healthCheckIntervalRef.current);
    }
  };

  // Export deployment config
  const exportDeploymentConfig = () => {
    const configData = {
      deploymentConfig,
      dockerCompose: generateDockerCompose(),
      kubernetesManifests: generateKubernetesManifests(),
      nginxConfig: generateNginxConfig(),
      envVariables: generateEnvironmentVariables()
    };

    const blob = new Blob([JSON.stringify(configData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reprotech-deployment-config-${deploymentConfig.environment}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Generate Docker Compose
  const generateDockerCompose = () => {
    return `version: '3.8'
services:
  frontend:
    build: 
      context: ./reprotech-frontend
      dockerfile: Dockerfile.prod
    ports:
      - "80:80"
      - "443:443"
    environment:
      - NODE_ENV=production
      - REACT_APP_API_URL=https://${deploymentConfig.domainConfig.primaryDomain}/api
    depends_on:
      - backend
    restart: unless-stopped
    
  backend:
    build: 
      context: ./reprotech-backend
      dockerfile: Dockerfile.prod
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://user:password@postgres:5432/reprotech
      - REDIS_URL=redis://redis:6379
    depends_on:
      - postgres
      - redis
    restart: unless-stopped
    
  postgres:
    image: postgres:15
    environment:
      - POSTGRES_DB=reprotech
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped
    
  redis:
    image: redis:7-alpine
    restart: unless-stopped
    
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - frontend
      - backend
    restart: unless-stopped

volumes:
  postgres_data:`;
  };

  // Generate Kubernetes manifests
  const generateKubernetesManifests = () => {
    return `apiVersion: apps/v1
kind: Deployment
metadata:
  name: reprotech-frontend
spec:
  replicas: ${deploymentConfig.scalingConfig.minReplicas}
  selector:
    matchLabels:
      app: reprotech-frontend
  template:
    metadata:
      labels:
        app: reprotech-frontend
    spec:
      containers:
      - name: frontend
        image: reprotech/frontend:${deploymentConfig.version}
        ports:
        - containerPort: 80
        resources:
          requests:
            memory: "512Mi"
            cpu: "500m"
          limits:
            memory: "1Gi"
            cpu: "1000m"
---
apiVersion: v1
kind: Service
metadata:
  name: reprotech-frontend-service
spec:
  selector:
    app: reprotech-frontend
  ports:
  - protocol: TCP
    port: 80
    targetPort: 80
  type: LoadBalancer`;
  };

  // Generate Nginx config
  const generateNginxConfig = () => {
    return `server {
    listen 80;
    server_name ${deploymentConfig.domainConfig.primaryDomain};
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name ${deploymentConfig.domainConfig.primaryDomain};

    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;

    location / {
        proxy_pass http://frontend:80;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api {
        proxy_pass http://backend:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}`;
  };

  // Generate environment variables
  const generateEnvironmentVariables = () => {
    return {
      NODE_ENV: deploymentConfig.environment,
      REACT_APP_API_URL: `https://${deploymentConfig.domainConfig.primaryDomain}/api`,
      REACT_APP_VERSION: deploymentConfig.version,
      REACT_APP_ENABLE_PWA: deploymentConfig.enablePWA.toString(),
      REACT_APP_ENABLE_MONITORING: deploymentConfig.enableMonitoring.toString(),
      DATABASE_URL: `postgresql://user:password@postgres:5432/reprotech`,
      REDIS_URL: 'redis://redis:6379',
      JWT_SECRET: 'your-jwt-secret-here',
      ENCRYPTION_KEY: 'your-encryption-key-here'
    };
  };

  // Initialize monitoring on mount
  useEffect(() => {
    startMonitoring();
    return () => stopMonitoring();
  }, []);

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'unhealthy':
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'degraded':
      case 'running':
        return <RefreshCw className="w-5 h-5 text-blue-500 animate-spin" />;
      case 'pending':
        return <Clock className="w-5 h-5 text-gray-400" />;
      default:
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
    }
  };

  // Render configuration tab
  const renderConfigTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg border">
          <h3 className="text-lg font-medium text-gray-900 mb-4">General Configuration</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Environment</label>
              <select
                value={deploymentConfig.environment}
                onChange={(e) => setDeploymentConfig({
                  ...deploymentConfig,
                  environment: e.target.value as any
                })}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              >
                <option value="development">Development</option>
                <option value="staging">Staging</option>
                <option value="production">Production</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Version</label>
              <input
                type="text"
                value={deploymentConfig.version}
                onChange={(e) => setDeploymentConfig({
                  ...deploymentConfig,
                  version: e.target.value
                })}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              />
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">Features</label>
              {[
                { key: 'enableSSR', label: 'Server-Side Rendering' },
                { key: 'enablePWA', label: 'Progressive Web App' },
                { key: 'enableCaching', label: 'Caching' },
                { key: 'enableMonitoring', label: 'Monitoring' },
                { key: 'enableSecurity', label: 'Security Hardening' },
                { key: 'enableBackups', label: 'Automated Backups' }
              ].map(feature => (
                <label key={feature.key} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={deploymentConfig[feature.key as keyof DeploymentConfig] as boolean}
                    onChange={(e) => setDeploymentConfig({
                      ...deploymentConfig,
                      [feature.key]: e.target.checked
                    })}
                    className="rounded"
                  />
                  <span className="text-sm text-gray-700">{feature.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Domain Configuration</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Primary Domain</label>
              <input
                type="text"
                value={deploymentConfig.domainConfig.primaryDomain}
                onChange={(e) => setDeploymentConfig({
                  ...deploymentConfig,
                  domainConfig: {
                    ...deploymentConfig.domainConfig,
                    primaryDomain: e.target.value
                  }
                })}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              />
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">Options</label>
              {[
                { key: 'useSSL', label: 'Enable SSL/TLS' },
                { key: 'useCDN', label: 'Use CDN' }
              ].map(option => (
                <label key={option.key} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={deploymentConfig.domainConfig[option.key as keyof typeof deploymentConfig.domainConfig] as boolean}
                    onChange={(e) => setDeploymentConfig({
                      ...deploymentConfig,
                      domainConfig: {
                        ...deploymentConfig.domainConfig,
                        [option.key]: e.target.checked
                      }
                    })}
                    className="rounded"
                  />
                  <span className="text-sm text-gray-700">{option.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg border">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Scaling Configuration</h3>
        
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Min Replicas: {deploymentConfig.scalingConfig.minReplicas}
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={deploymentConfig.scalingConfig.minReplicas}
                onChange={(e) => setDeploymentConfig({
                  ...deploymentConfig,
                  scalingConfig: {
                    ...deploymentConfig.scalingConfig,
                    minReplicas: parseInt(e.target.value)
                  }
                })}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Replicas: {deploymentConfig.scalingConfig.maxReplicas}
              </label>
              <input
                type="range"
                min="2"
                max="20"
                value={deploymentConfig.scalingConfig.maxReplicas}
                onChange={(e) => setDeploymentConfig({
                  ...deploymentConfig,
                  scalingConfig: {
                    ...deploymentConfig.scalingConfig,
                    maxReplicas: parseInt(e.target.value)
                  }
                })}
                className="w-full"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target CPU: {deploymentConfig.scalingConfig.targetCPU}%
              </label>
              <input
                type="range"
                min="30"
                max="90"
                value={deploymentConfig.scalingConfig.targetCPU}
                onChange={(e) => setDeploymentConfig({
                  ...deploymentConfig,
                  scalingConfig: {
                    ...deploymentConfig.scalingConfig,
                    targetCPU: parseInt(e.target.value)
                  }
                })}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Memory: {deploymentConfig.scalingConfig.targetMemory}%
              </label>
              <input
                type="range"
                min="50"
                max="90"
                value={deploymentConfig.scalingConfig.targetMemory}
                onChange={(e) => setDeploymentConfig({
                  ...deploymentConfig,
                  scalingConfig: {
                    ...deploymentConfig.scalingConfig,
                    targetMemory: parseInt(e.target.value)
                  }
                })}
                className="w-full"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-center space-x-4">
        <button
          onClick={exportDeploymentConfig}
          className="inline-flex items-center px-6 py-3 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
        >
          <Download className="w-4 h-4 mr-2" />
          Export Configuration
        </button>
        
        <button
          onClick={startDeployment}
          disabled={isDeploying}
          className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
        >
                          <CloudUpload className="w-4 h-4 mr-2" />
          {isDeploying ? 'Deploying...' : 'Deploy to Production'}
        </button>
      </div>
    </div>
  );

  // Render deployment tab
  const renderDeploymentTab = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Deployment Pipeline</h3>
          <div className="flex items-center space-x-2">
            {isDeploying && (
              <>
                <RefreshCw className="w-4 h-4 text-blue-600 animate-spin" />
                <span className="text-sm text-gray-600">Deployment in progress...</span>
              </>
            )}
          </div>
        </div>
        
        <div className="space-y-4">
          {deploymentSteps.map((step, index) => (
            <div key={step.id} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-3">
                  {getStatusIcon(step.status)}
                  <div>
                    <h4 className="font-medium text-gray-900">{step.name}</h4>
                    <p className="text-sm text-gray-600">{step.description}</p>
                  </div>
                </div>
                
                {step.duration && (
                  <span className="text-sm text-gray-500">
                    {Math.round(step.duration / 1000)}s
                  </span>
                )}
              </div>
              
              {step.logs.length > 0 && (
                <div className="mt-3 p-3 bg-gray-50 rounded-md">
                  <div className="text-xs font-mono text-gray-700 max-h-32 overflow-y-auto">
                    {step.logs.map((log, logIndex) => (
                      <div key={logIndex} className="mb-1">
                        <span className="text-gray-500">[{new Date().toLocaleTimeString()}]</span> {log}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Render monitoring tab
  const renderMonitoringTab = () => (
    <div className="space-y-6">
      {/* Current Metrics */}
      {currentMetrics && (
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg border">
            <div className="flex items-center justify-between">
              <Activity className="w-8 h-8 text-blue-600" />
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900">
                  {currentMetrics.requestsPerSecond.toFixed(0)}
                </div>
                <div className="text-sm text-gray-600">Requests/Second</div>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg border">
            <div className="flex items-center justify-between">
              <Clock className="w-8 h-8 text-green-600" />
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900">
                  {currentMetrics.responseTime.toFixed(0)}ms
                </div>
                <div className="text-sm text-gray-600">Response Time</div>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg border">
            <div className="flex items-center justify-between">
              <Users className="w-8 h-8 text-purple-600" />
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900">
                  {currentMetrics.activeUsers}
                </div>
                <div className="text-sm text-gray-600">Active Users</div>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg border">
            <div className="flex items-center justify-between">
              <AlertTriangle className="w-8 h-8 text-red-600" />
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900">
                  {currentMetrics.errorRate.toFixed(2)}%
                </div>
                <div className="text-sm text-gray-600">Error Rate</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Health Checks */}
      <div className="bg-white p-6 rounded-lg border">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Service Health</h3>
        <div className="grid grid-cols-2 gap-4">
          {healthChecks.map((check, index) => (
            <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center space-x-3">
                {getStatusIcon(check.status)}
                <div>
                  <div className="font-medium text-gray-900">{check.service}</div>
                  <div className="text-sm text-gray-600">
                    {check.responseTime.toFixed(0)}ms
                  </div>
                </div>
              </div>
              {check.message && (
                <div className="text-sm text-yellow-600">{check.message}</div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Resource Usage */}
      <div className="bg-white p-6 rounded-lg border">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Resource Usage</h3>
        {currentMetrics && (
          <div className="grid grid-cols-3 gap-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">CPU Usage</span>
                <span className="text-sm text-gray-600">{currentMetrics.cpuUsage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${currentMetrics.cpuUsage}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Memory Usage</span>
                <span className="text-sm text-gray-600">{currentMetrics.memoryUsage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${currentMetrics.memoryUsage}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Disk Usage</span>
                <span className="text-sm text-gray-600">{currentMetrics.diskUsage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-yellow-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${currentMetrics.diskUsage}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white shadow-sm border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
                          <CloudUpload className="w-8 h-8 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Production Deployment Manager</h1>
              <p className="text-sm text-gray-600">Configure and deploy the Reprotech platform to production</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className={`px-3 py-1 rounded-full text-xs font-medium ${
              environments[deploymentConfig.environment].color === 'green' 
                ? 'bg-green-100 text-green-800'
                : environments[deploymentConfig.environment].color === 'yellow'
                ? 'bg-yellow-100 text-yellow-800'
                : 'bg-blue-100 text-blue-800'
            }`}>
              {environments[deploymentConfig.environment].name}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b">
        <nav className="flex space-x-8 px-6">
          {[
            { id: 'config', label: 'Configuration', icon: Settings },
            { id: 'deployment', label: 'Deployment', icon: Package },
            { id: 'monitoring', label: 'Monitoring', icon: Monitor },
            { id: 'security', label: 'Security', icon: Shield },
            { id: 'maintenance', label: 'Maintenance', icon: Server }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id as any)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                  selectedTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto p-6">
          {selectedTab === 'config' && renderConfigTab()}
          {selectedTab === 'deployment' && renderDeploymentTab()}
          {selectedTab === 'monitoring' && renderMonitoringTab()}
          {selectedTab === 'security' && (
            <div className="text-center py-12">
              <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Security Configuration</h3>
              <p className="text-gray-600">Security hardening tools and configuration coming soon</p>
            </div>
          )}
          {selectedTab === 'maintenance' && (
            <div className="text-center py-12">
              <Server className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Maintenance Tasks</h3>
              <p className="text-gray-600">Automated maintenance and update tools coming soon</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductionDeploymentManager; 
