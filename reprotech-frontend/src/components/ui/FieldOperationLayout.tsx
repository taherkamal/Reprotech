import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Smartphone, 
  Tablet, 
  Monitor, 
  Wifi, 
  WifiOff, 
  Battery, 
  Signal, 
  Bluetooth,
  BluetoothOff,
  Volume2,
  VolumeX,
  Camera,
  CameraOff,
  Mic,
  MicOff,
  MapPin,
  Navigation,
  Compass,
  Clock,
  Calendar,
  Timer,
  Stopwatch,
  Zap,
  Activity,
  TrendingUp,
  BarChart3,
  PieChart,
  Target,
  Award,
  Star,
  Bookmark,
  Tag,
  Flag,
  Bell,
  BellOff,
  AlertTriangle,
  AlertCircle,
  CheckCircle,
  XCircle,
  Info,
  HelpCircle,
  Settings,
  Sliders,
  ToggleLeft,
  ToggleRight,
  Power,
  PowerOff,
  RefreshCw,
  RotateCcw,
  Save,
  Upload,
  Download,
  Share,
  Copy,
  Clipboard,
  ClipboardCheck,
  FileText,
  Image,
  Video,
  Music,
  Headphones,
  Phone,
  PhoneCall,
  PhoneOff,
  Mail,
  MessageSquare,
  MessageCircle,
  Send,
  Edit,
  Edit2,
  Trash2,
  Plus,
  Minus,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  MoreVertical,
  MoreHorizontal,
  Menu,
  X,
  Search,
  Filter,
  SortAsc,
  SortDesc,
  Grid,
  List,
  Layers,
  Square,
  Circle,
  Triangle,
  Hexagon,
  Heart,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Shield,
  ShieldCheck,
  ShieldX,
  Key,
  Fingerprint,
  Scan,
  QrCode,
  Barcode,
  Hash,
  AtSign,
  Percent,
  DollarSign,
  CreditCard,
  Wallet,
  ShoppingCart,
  ShoppingBag,
  Package,
  Truck,
  Plane,
  Car,
  Bike,
  Watch,
  Glasses,
  Shirt,
  UserCheck,
  UserPlus,
  UserMinus,
  UserX,
  Users,
  User,
  Building,
  Home,
  Office,
  Factory,
  Store,
  Warehouse,
  MapIcon,
  Globe,
  Thermometer,
  Droplets,
  Wind,
  Sun,
  Moon,
  Cloud,
  CloudRain,
  CloudSnow,
  Umbrella,
  Flashlight,
  Lightbulb,
  Flame,
  Snowflake,
  Leaf,
  Tree,
  Flower,
  Apple,
  Coffee,
  Pizza,
  Utensils,
  ChefHat,
  Scissors,
  Wrench,
  Hammer,
  Drill,
  Screwdriver,
  Paintbrush,
  Palette,
  Brush,
  Eraser,
  Ruler,
  Compass as CompassIcon,
  Calculator,
  Gamepad2,
  Dice1,
  Dice2,
  Dice3,
  Dice4,
  Dice5,
  Dice6,
  Puzzle,
  Trophy,
  Medal,
  Crown,
  Gift,
  PartyPopper,
  Cake,
  Candy,
  IceCream,
  Popcorn,
  Loader2
} from 'lucide-react';
import {
  useDesignSystem,
  useMobileDetection,
  Typography,
  Surface,
  ResponsiveContainer,
  useAnimation,
  usePerformance
} from './DesignSystem';
import {
  MobileHeader,
  MobileTabs,
  MobileActionSheet,
  MobileBottomSheet,
  MobileFieldToolbar,
  MobileLayout,
  type NavigationItem,
  type MobileHeaderProps
} from './MobileOptimizedLayout';
import { Button } from './Button';
import { EnhancedInput, EnhancedSelect } from './EnhancedForm';
import { cn } from '@/lib/utils';

// =============================================================================
// FIELD OPERATION INTERFACES
// =============================================================================

interface DeviceCapability {
  type: 'camera' | 'microphone' | 'gps' | 'bluetooth' | 'nfc' | 'barcode' | 'biometric';
  available: boolean;
  permission: 'granted' | 'denied' | 'prompt';
  quality?: 'low' | 'medium' | 'high';
}

interface FieldDevice {
  id: string;
  name: string;
  type: 'phone' | 'tablet' | 'scanner' | 'sensor' | 'camera' | 'printer';
  battery: number;
  connectivity: 'online' | 'offline' | 'syncing';
  lastSync: Date;
  capabilities: DeviceCapability[];
  location?: {
    latitude: number;
    longitude: number;
    accuracy: number;
    timestamp: Date;
  };
  performance: {
    cpuUsage: number;
    memoryUsage: number;
    storageUsage: number;
    networkSpeed: number;
  };
}

interface FieldTask {
  id: string;
  title: string;
  description: string;
  type: 'scan' | 'capture' | 'measure' | 'record' | 'verify' | 'collect' | 'inspect';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'completed' | 'failed' | 'cancelled';
  assignedTo: string;
  dueDate: Date;
  estimatedDuration: number; // minutes
  requiredCapabilities: string[];
  location?: {
    name: string;
    coordinates?: { lat: number; lng: number };
    zone?: string;
    building?: string;
    room?: string;
  };
  equipment?: string[];
  instructions?: string[];
  checkpoints?: Array<{
    id: string;
    label: string;
    type: 'checkbox' | 'text' | 'number' | 'photo' | 'signature';
    required: boolean;
    completed: boolean;
    value?: any;
  }>;
  attachments?: Array<{
    id: string;
    type: 'photo' | 'video' | 'audio' | 'document';
    url: string;
    thumbnail?: string;
    size: number;
    timestamp: Date;
  }>;
  notes?: string;
  completedAt?: Date;
  completedBy?: string;
  syncStatus: 'synced' | 'pending' | 'failed' | 'conflict';
}

interface FieldSession {
  id: string;
  name: string;
  type: 'clinical' | 'inventory' | 'ultrasound' | 'maintenance' | 'inspection';
  startTime: Date;
  endTime?: Date;
  location: string;
  tasks: FieldTask[];
  devices: FieldDevice[];
  participants: string[];
  supervisor: string;
  weather?: {
    temperature: number;
    humidity: number;
    conditions: string;
    windSpeed: number;
  };
  notes?: string;
  summary?: {
    totalTasks: number;
    completedTasks: number;
    failedTasks: number;
    totalTime: number;
    issues: string[];
    recommendations: string[];
  };
}

interface FieldOperationLayoutProps {
  title: string;
  subtitle?: string;
  session: FieldSession;
  currentDevice: FieldDevice;
  onSessionUpdate: (session: FieldSession) => void;
  onTaskUpdate: (taskId: string, updates: Partial<FieldTask>) => void;
  onDeviceUpdate: (deviceId: string, updates: Partial<FieldDevice>) => void;
  onSync: () => Promise<void>;
  onBackup: () => Promise<void>;
  enableOfflineMode?: boolean;
  showPerformanceMetrics?: boolean;
  customActions?: Array<{
    id: string;
    label: string;
    icon: React.ReactNode;
    onClick: () => void;
    variant?: 'default' | 'primary' | 'secondary' | 'destructive';
  }>;
  children?: React.ReactNode;
  className?: string;
}

// =============================================================================
// DEVICE STATUS COMPONENT
// =============================================================================

interface DeviceStatusProps {
  device: FieldDevice;
  showDetails?: boolean;
  onDetailsToggle?: () => void;
}

const DeviceStatus: React.FC<DeviceStatusProps> = ({
  device,
  showDetails = false,
  onDetailsToggle,
}) => {
  const { isMobile } = useMobileDetection();
  const { shouldOptimizeImages } = usePerformance();

  const getBatteryColor = (level: number) => {
    if (level > 50) return 'text-green-600';
    if (level > 20) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getConnectivityIcon = (status: string) => {
    switch (status) {
      case 'online':
        return <Wifi className="h-4 w-4 text-green-600" />;
      case 'offline':
        return <WifiOff className="h-4 w-4 text-red-600" />;
      case 'syncing':
        return <RefreshCw className="h-4 w-4 animate-spin text-blue-600" />;
      default:
        return <WifiOff className="h-4 w-4 text-gray-400" />;
    }
  };

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'phone':
        return <Smartphone className="h-5 w-5" />;
      case 'tablet':
        return <Tablet className="h-5 w-5" />;
      case 'scanner':
        return <QrCode className="h-5 w-5" />;
      case 'camera':
        return <Camera className="h-5 w-5" />;
      case 'printer':
        return <FileText className="h-5 w-5" />;
      default:
        return <Monitor className="h-5 w-5" />;
    }
  };

  return (
    <Surface className="p-4 border border-gray-200">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="text-blue-600">
            {getDeviceIcon(device.type)}
          </div>
          <div className="min-w-0 flex-1">
            <Typography variant="body1" className="font-medium truncate">
              {device.name}
            </Typography>
            <Typography variant="caption" color="secondary">
              {device.type.charAt(0).toUpperCase() + device.type.slice(1)}
            </Typography>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {/* Battery */}
          <div className="flex items-center space-x-1">
            <Battery className={cn('h-4 w-4', getBatteryColor(device.battery))} />
            <Typography variant="caption" color="secondary">
              {device.battery}%
            </Typography>
          </div>

          {/* Connectivity */}
          <div className="flex items-center space-x-1">
            {getConnectivityIcon(device.connectivity)}
            <Typography variant="caption" color="secondary">
              {device.connectivity}
            </Typography>
          </div>

          {/* Details Toggle */}
          {onDetailsToggle && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onDetailsToggle}
            >
              {showDetails ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
          )}
        </div>
      </div>

      {showDetails && (
        <div className="mt-4 space-y-4">
          {/* Performance Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Typography variant="caption" color="secondary">
                CPU Usage
              </Typography>
              <div className="mt-1 w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${device.performance.cpuUsage}%` }}
                />
              </div>
              <Typography variant="caption" color="secondary">
                {device.performance.cpuUsage}%
              </Typography>
            </div>
            
            <div>
              <Typography variant="caption" color="secondary">
                Memory Usage
              </Typography>
              <div className="mt-1 w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${device.performance.memoryUsage}%` }}
                />
              </div>
              <Typography variant="caption" color="secondary">
                {device.performance.memoryUsage}%
              </Typography>
            </div>
          </div>

          {/* Capabilities */}
          <div>
            <Typography variant="caption" color="secondary" className="mb-2 block">
              Capabilities
            </Typography>
            <div className="flex flex-wrap gap-2">
              {device.capabilities.map((capability) => (
                <div
                  key={capability.type}
                  className={cn(
                    'px-2 py-1 rounded-full text-xs font-medium',
                    capability.available && capability.permission === 'granted'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-600'
                  )}
                >
                  {capability.type}
                </div>
              ))}
            </div>
          </div>

          {/* Location */}
          {device.location && (
            <div className="flex items-center space-x-2">
              <MapPin className="h-4 w-4 text-gray-400" />
              <Typography variant="caption" color="secondary">
                {device.location.latitude.toFixed(6)}, {device.location.longitude.toFixed(6)}
                {device.location.accuracy && ` (±${device.location.accuracy}m)`}
              </Typography>
            </div>
          )}

          {/* Last Sync */}
          <div className="flex items-center space-x-2">
            <Clock className="h-4 w-4 text-gray-400" />
            <Typography variant="caption" color="secondary">
              Last sync: {device.lastSync.toLocaleString()}
            </Typography>
          </div>
        </div>
      )}
    </Surface>
  );
};

// =============================================================================
// TASK CARD COMPONENT
// =============================================================================

interface TaskCardProps {
  task: FieldTask;
  onUpdate: (updates: Partial<FieldTask>) => void;
  onStart: () => void;
  onComplete: () => void;
  compact?: boolean;
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onUpdate,
  onStart,
  onComplete,
  compact = false,
}) => {
  const { isMobile } = useMobileDetection();
  const animation = useAnimation({ type: 'fadeIn', duration: 'normal' });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'border-red-500 bg-red-50';
      case 'high':
        return 'border-orange-500 bg-orange-50';
      case 'medium':
        return 'border-yellow-500 bg-yellow-50';
      default:
        return 'border-gray-300 bg-white';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'in_progress':
        return <Clock className="h-5 w-5 text-blue-600" />;
      case 'failed':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'cancelled':
        return <XCircle className="h-5 w-5 text-gray-600" />;
      default:
        return <Circle className="h-5 w-5 text-gray-400" />;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'scan':
        return <QrCode className="h-4 w-4" />;
      case 'capture':
        return <Camera className="h-4 w-4" />;
      case 'measure':
        return <Ruler className="h-4 w-4" />;
      case 'record':
        return <Mic className="h-4 w-4" />;
      case 'verify':
        return <CheckCircle className="h-4 w-4" />;
      case 'collect':
        return <Package className="h-4 w-4" />;
      case 'inspect':
        return <Eye className="h-4 w-4" />;
      default:
        return <Circle className="h-4 w-4" />;
    }
  };

  const completedCheckpoints = task.checkpoints?.filter(cp => cp.completed).length || 0;
  const totalCheckpoints = task.checkpoints?.length || 0;
  const progressPercentage = totalCheckpoints > 0 ? (completedCheckpoints / totalCheckpoints) * 100 : 0;

  return (
    <Surface
      className={cn(
        'border-l-4 p-4',
        getPriorityColor(task.priority),
        animation.className
      )}
      style={animation.style}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3 min-w-0 flex-1">
          <div className="flex-shrink-0">
            {getStatusIcon(task.status)}
          </div>
          
          <div className="min-w-0 flex-1">
            <div className="flex items-center space-x-2">
              <Typography variant="h6" className="font-medium truncate">
                {task.title}
              </Typography>
              <div className="flex items-center space-x-1 text-gray-500">
                {getTypeIcon(task.type)}
                <Typography variant="caption">
                  {task.type}
                </Typography>
              </div>
            </div>
            
            {!compact && (
              <Typography variant="body2" color="secondary" className="mt-1 line-clamp-2">
                {task.description}
              </Typography>
            )}

            {/* Task Details */}
            <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
              {task.location && (
                <div className="flex items-center space-x-1">
                  <MapPin className="h-3 w-3" />
                  <span>{task.location.name}</span>
                </div>
              )}
              
              <div className="flex items-center space-x-1">
                <Clock className="h-3 w-3" />
                <span>{task.estimatedDuration}min</span>
              </div>
              
              <div className="flex items-center space-x-1">
                <Calendar className="h-3 w-3" />
                <span>{task.dueDate.toLocaleDateString()}</span>
              </div>
            </div>

            {/* Progress Bar */}
            {totalCheckpoints > 0 && (
              <div className="mt-3">
                <div className="flex items-center justify-between text-sm">
                  <Typography variant="caption" color="secondary">
                    Progress: {completedCheckpoints}/{totalCheckpoints}
                  </Typography>
                  <Typography variant="caption" color="secondary">
                    {Math.round(progressPercentage)}%
                  </Typography>
                </div>
                <div className="mt-1 w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
              </div>
            )}

            {/* Sync Status */}
            {task.syncStatus !== 'synced' && (
              <div className="mt-2 flex items-center space-x-2">
                <div className={cn(
                  'w-2 h-2 rounded-full',
                  task.syncStatus === 'pending' && 'bg-yellow-500',
                  task.syncStatus === 'failed' && 'bg-red-500',
                  task.syncStatus === 'conflict' && 'bg-orange-500'
                )} />
                <Typography variant="caption" color="secondary">
                  {task.syncStatus === 'pending' && 'Sync pending'}
                  {task.syncStatus === 'failed' && 'Sync failed'}
                  {task.syncStatus === 'conflict' && 'Sync conflict'}
                </Typography>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2 ml-4">
          {task.status === 'pending' && (
            <Button
              variant="primary"
              size="sm"
              onClick={onStart}
              leftIcon={<Zap className="h-3 w-3" />}
            >
              Start
            </Button>
          )}
          
          {task.status === 'in_progress' && (
            <Button
              variant="success"
              size="sm"
              onClick={onComplete}
              leftIcon={<CheckCircle className="h-3 w-3" />}
            >
              Complete
            </Button>
          )}
          
          {task.status === 'completed' && (
            <div className="flex items-center space-x-1 text-green-600">
              <CheckCircle className="h-4 w-4" />
              <Typography variant="caption">
                Done
              </Typography>
            </div>
          )}
        </div>
      </div>
    </Surface>
  );
};

// =============================================================================
// FIELD OPERATION LAYOUT COMPONENT
// =============================================================================

export const FieldOperationLayout: React.FC<FieldOperationLayoutProps> = ({
  title,
  subtitle,
  session,
  currentDevice,
  onSessionUpdate,
  onTaskUpdate,
  onDeviceUpdate,
  onSync,
  onBackup,
  enableOfflineMode = true,
  showPerformanceMetrics = false,
  customActions = [],
  children,
  className,
}) => {
  const { isMobile } = useMobileDetection();
  const [showDeviceDetails, setShowDeviceDetails] = useState(false);
  const [showTaskDetails, setShowTaskDetails] = useState(false);
  const [selectedTask, setSelectedTask] = useState<FieldTask | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'error'>('idle');

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Calculate session statistics
  const sessionStats = useMemo(() => {
    const totalTasks = session.tasks.length;
    const completedTasks = session.tasks.filter(t => t.status === 'completed').length;
    const pendingTasks = session.tasks.filter(t => t.status === 'pending').length;
    const inProgressTasks = session.tasks.filter(t => t.status === 'in_progress').length;
    const failedTasks = session.tasks.filter(t => t.status === 'failed').length;
    const urgentTasks = session.tasks.filter(t => t.priority === 'urgent').length;
    const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    return {
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
      failedTasks,
      urgentTasks,
      completionRate,
    };
  }, [session.tasks]);

  const handleSync = async () => {
    setSyncStatus('syncing');
    try {
      await onSync();
      setSyncStatus('idle');
    } catch (error) {
      setSyncStatus('error');
      console.error('Sync failed:', error);
    }
  };

  const handleTaskStart = (taskId: string) => {
    onTaskUpdate(taskId, { status: 'in_progress' });
  };

  const handleTaskComplete = (taskId: string) => {
    onTaskUpdate(taskId, { 
      status: 'completed',
      completedAt: new Date(),
      completedBy: currentDevice.name
    });
  };

  const headerActions = (
    <div className="flex items-center space-x-2">
      {/* Sync Button */}
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={handleSync}
        disabled={syncStatus === 'syncing'}
        className={cn(
          syncStatus === 'error' && 'text-red-600',
          !isOnline && 'opacity-50'
        )}
      >
        {syncStatus === 'syncing' ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <RefreshCw className="h-4 w-4" />
        )}
      </Button>

      {/* Device Status */}
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setShowDeviceDetails(true)}
      >
        <Battery className={cn(
          'h-4 w-4',
          currentDevice.battery > 50 ? 'text-green-600' : 
          currentDevice.battery > 20 ? 'text-yellow-600' : 'text-red-600'
        )} />
      </Button>

      {/* Settings */}
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => {}}
      >
        <Settings className="h-4 w-4" />
      </Button>
    </div>
  );

  const tabs = [
    {
      id: 'overview',
      label: 'Overview',
      icon: <BarChart3 className="h-4 w-4" />,
      badge: urgentTasks > 0 ? urgentTasks : undefined,
    },
    {
      id: 'tasks',
      label: 'Tasks',
      icon: <List className="h-4 w-4" />,
      badge: sessionStats.pendingTasks + sessionStats.inProgressTasks,
    },
    {
      id: 'devices',
      label: 'Devices',
      icon: <Smartphone className="h-4 w-4" />,
      badge: session.devices.filter(d => d.connectivity === 'offline').length,
    },
    {
      id: 'location',
      label: 'Location',
      icon: <MapPin className="h-4 w-4" />,
    },
  ];

  const [activeTab, setActiveTab] = useState('overview');

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Session Info */}
      <Surface className="p-4">
        <div className="flex items-center justify-between mb-4">
          <Typography variant="h6" className="font-semibold">
            Session Information
          </Typography>
          <div className="flex items-center space-x-2">
            <Clock className="h-4 w-4 text-gray-400" />
            <Typography variant="caption" color="secondary">
              Started: {session.startTime.toLocaleString()}
            </Typography>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Typography variant="caption" color="secondary">
              Location
            </Typography>
            <Typography variant="body2" className="font-medium">
              {session.location}
            </Typography>
          </div>
          <div>
            <Typography variant="caption" color="secondary">
              Supervisor
            </Typography>
            <Typography variant="body2" className="font-medium">
              {session.supervisor}
            </Typography>
          </div>
        </div>
      </Surface>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4">
        <Surface className="p-4 bg-blue-50 border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <Typography variant="caption" color="secondary">
                Total Tasks
              </Typography>
              <Typography variant="h4" className="font-bold text-blue-600">
                {sessionStats.totalTasks}
              </Typography>
            </div>
            <List className="h-8 w-8 text-blue-600" />
          </div>
        </Surface>
        
        <Surface className="p-4 bg-green-50 border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <Typography variant="caption" color="secondary">
                Completed
              </Typography>
              <Typography variant="h4" className="font-bold text-green-600">
                {sessionStats.completedTasks}
              </Typography>
            </div>
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
        </Surface>
        
        <Surface className="p-4 bg-yellow-50 border-yellow-200">
          <div className="flex items-center justify-between">
            <div>
              <Typography variant="caption" color="secondary">
                In Progress
              </Typography>
              <Typography variant="h4" className="font-bold text-yellow-600">
                {sessionStats.inProgressTasks}
              </Typography>
            </div>
            <Clock className="h-8 w-8 text-yellow-600" />
          </div>
        </Surface>
        
        <Surface className="p-4 bg-red-50 border-red-200">
          <div className="flex items-center justify-between">
            <div>
              <Typography variant="caption" color="secondary">
                Urgent
              </Typography>
              <Typography variant="h4" className="font-bold text-red-600">
                {sessionStats.urgentTasks}
              </Typography>
            </div>
            <AlertTriangle className="h-8 w-8 text-red-600" />
          </div>
        </Surface>
      </div>

      {/* Progress */}
      <Surface className="p-4">
        <div className="flex items-center justify-between mb-2">
          <Typography variant="h6" className="font-semibold">
            Session Progress
          </Typography>
          <Typography variant="body2" color="secondary">
            {Math.round(sessionStats.completionRate)}% complete
          </Typography>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div 
            className="bg-blue-600 h-3 rounded-full transition-all duration-300"
            style={{ width: `${sessionStats.completionRate}%` }}
          />
        </div>
      </Surface>

      {/* Recent Tasks */}
      <div className="space-y-4">
        <Typography variant="h6" className="font-semibold">
          Recent Tasks
        </Typography>
        {session.tasks.slice(0, 3).map(task => (
          <TaskCard
            key={task.id}
            task={task}
            onUpdate={(updates) => onTaskUpdate(task.id, updates)}
            onStart={() => handleTaskStart(task.id)}
            onComplete={() => handleTaskComplete(task.id)}
            compact
          />
        ))}
      </div>
    </div>
  );

  const renderTasks = () => (
    <div className="space-y-4">
      {session.tasks.map(task => (
        <TaskCard
          key={task.id}
          task={task}
          onUpdate={(updates) => onTaskUpdate(task.id, updates)}
          onStart={() => handleTaskStart(task.id)}
          onComplete={() => handleTaskComplete(task.id)}
        />
      ))}
    </div>
  );

  const renderDevices = () => (
    <div className="space-y-4">
      {session.devices.map(device => (
        <DeviceStatus
          key={device.id}
          device={device}
          showDetails={showDeviceDetails}
          onDetailsToggle={() => setShowDeviceDetails(!showDeviceDetails)}
        />
      ))}
    </div>
  );

  const renderLocation = () => (
    <div className="space-y-4">
      <Surface className="p-4">
        <Typography variant="h6" className="font-semibold mb-4">
          Current Location
        </Typography>
        
        {currentDevice.location ? (
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <MapPin className="h-4 w-4 text-gray-400" />
              <Typography variant="body2">
                {currentDevice.location.latitude.toFixed(6)}, {currentDevice.location.longitude.toFixed(6)}
              </Typography>
            </div>
            <div className="flex items-center space-x-2">
              <Target className="h-4 w-4 text-gray-400" />
              <Typography variant="body2">
                Accuracy: ±{currentDevice.location.accuracy}m
              </Typography>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-gray-400" />
              <Typography variant="body2">
                Updated: {currentDevice.location.timestamp.toLocaleString()}
              </Typography>
            </div>
          </div>
        ) : (
          <Typography variant="body2" color="secondary">
            Location not available
          </Typography>
        )}
      </Surface>

      {/* Task Locations */}
      <Surface className="p-4">
        <Typography variant="h6" className="font-semibold mb-4">
          Task Locations
        </Typography>
        <div className="space-y-2">
          {session.tasks
            .filter(task => task.location)
            .map(task => (
              <div key={task.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  <Typography variant="body2">
                    {task.location!.name}
                  </Typography>
                </div>
                <Typography variant="caption" color="secondary">
                  {task.title}
                </Typography>
              </div>
            ))}
        </div>
      </Surface>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'tasks':
        return renderTasks();
      case 'devices':
        return renderDevices();
      case 'location':
        return renderLocation();
      default:
        return renderOverview();
    }
  };

  return (
    <div className={cn('min-h-screen bg-gray-50', className)}>
      {/* Header */}
      <MobileHeader
        title={title}
        subtitle={subtitle}
        actions={headerActions}
        searchable={false}
      />

      {/* Field Toolbar */}
      <MobileFieldToolbar
        onScan={() => {}}
        onCamera={() => {}}
        onVoiceNote={() => {}}
        onGPS={() => {}}
        batteryLevel={currentDevice.battery}
        isOnline={isOnline}
        syncStatus={syncStatus}
      />

      {/* Content */}
      <div className="pb-20">
        {/* Tabs */}
        <div className="sticky top-14 z-30 bg-white border-b border-gray-200">
          <MobileTabs
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            variant="underline"
          />
        </div>

        {/* Main Content */}
        <div className="p-4">
          {renderTabContent()}
          {children}
        </div>
      </div>

      {/* Device Details Modal */}
      <MobileBottomSheet
        isOpen={showDeviceDetails}
        onClose={() => setShowDeviceDetails(false)}
        title="Device Status"
        height="large"
      >
        <div className="p-4">
          <DeviceStatus
            device={currentDevice}
            showDetails={true}
          />
        </div>
      </MobileBottomSheet>
    </div>
  );
};

// =============================================================================
// SPECIALIZED FIELD OPERATION LAYOUTS
// =============================================================================

interface ClinicalFieldLayoutProps extends Omit<FieldOperationLayoutProps, 'session' | 'currentDevice'> {
  animalCount: number;
  examinationsToday: number;
  injectionsToday: number;
  urgentCases: number;
}

export const ClinicalFieldLayout: React.FC<ClinicalFieldLayoutProps> = ({
  animalCount,
  examinationsToday,
  injectionsToday,
  urgentCases,
  ...props
}) => {
  // Mock session data for clinical operations
  const mockSession: FieldSession = {
    id: 'clinical-001',
    name: 'Clinical Operations',
    type: 'clinical',
    startTime: new Date(),
    location: 'Field Station A',
    tasks: [],
    devices: [],
    participants: [],
    supervisor: 'Dr. Smith',
  };

  const mockDevice: FieldDevice = {
    id: 'device-001',
    name: 'Clinical Tablet',
    type: 'tablet',
    battery: 75,
    connectivity: 'online',
    lastSync: new Date(),
    capabilities: [
      { type: 'camera', available: true, permission: 'granted' },
      { type: 'microphone', available: true, permission: 'granted' },
      { type: 'gps', available: true, permission: 'granted' },
    ],
    performance: {
      cpuUsage: 45,
      memoryUsage: 60,
      storageUsage: 40,
      networkSpeed: 150,
    },
  };

  return (
    <FieldOperationLayout
      {...props}
      session={mockSession}
      currentDevice={mockDevice}
      title="Clinical Operations"
      subtitle={`${animalCount} animals • ${examinationsToday} exams today`}
    />
  );
};

// =============================================================================
// EXPORTS
// =============================================================================

export {
  type DeviceCapability,
  type FieldDevice,
  type FieldTask,
  type FieldSession,
  type FieldOperationLayoutProps,
  DeviceStatus,
  TaskCard,
}; 