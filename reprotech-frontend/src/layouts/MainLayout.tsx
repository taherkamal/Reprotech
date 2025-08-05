import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Menu, 
  X, 
  ChevronRight, 
  ChevronLeft,
  ChevronDown,
  Search, 
  Bell, 
  User, 
  Globe, 
  Settings,
  Home,
  Zap,
  ArrowRight,
  Play,
  Pause,
  BarChart3,
  TrendingUp,
  CheckCircle,
  Clock,
  MapPin,
  Sparkles,
  Brain,
  Shield,

} from 'lucide-react';
import { workflowConfig, WorkflowGroup, NavItem, getWorkflowProgress } from '@/navigation/config';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge, CountBadge } from '@/components/ui/Badge';
import { SearchInput } from '@/components/ui/Input';
import { UserProfile } from '@/auth';
import { LanguageToggle } from '@/components/ui/LanguageToggle';
import { EnhancedLanguageToggle } from '@/components/ui/EnhancedLanguageToggle';
import { UnifiedNotificationCenter } from '@/components/notifications/UnifiedNotificationCenter';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';

interface MainLayoutProps {
  children: React.ReactNode;
}



export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const { t } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [expandedWorkflows, setExpandedWorkflows] = useState<string[]>(['command-center']);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobile, setIsMobile] = useState(false);
  const [selectedWorkflow, setSelectedWorkflow] = useState<string | null>(null);

  const location = useLocation();
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Handle responsive behavior
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 1280);
      if (window.innerWidth >= 1280) {
        setSidebarOpen(false);
      }
    };

    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  // Auto-expand current workflow based on active route
  useEffect(() => {
    const currentItem = workflowConfig
      .flatMap(workflow => workflow.items)
      .find(item => item.href === location.pathname);
    
    if (currentItem) {
      const parentWorkflow = workflowConfig.find(workflow => 
        workflow.items.some(item => item.href === location.pathname)
      );
      if (parentWorkflow && !expandedWorkflows.includes(parentWorkflow.id)) {
        setExpandedWorkflows(prev => [...prev, parentWorkflow.id]);
        setSelectedWorkflow(parentWorkflow.id);
      }
    }
  }, [location.pathname, expandedWorkflows]);

  const toggleWorkflow = (workflowId: string) => {
    setExpandedWorkflows(prev => {
      const newExpanded = prev.includes(workflowId)
        ? prev.filter(id => id !== workflowId)
        : [...prev, workflowId];
      
      if (newExpanded.includes(workflowId)) {
        setSelectedWorkflow(workflowId);
      }
      
      return newExpanded;
    });
  };

  const isActive = (href: string) => location.pathname === href;

  const getWorkflowGradient = (gradient: string = 'from-blue-600 to-indigo-600') => {
    return `bg-gradient-to-r ${gradient}`;
  };

  const getWorkflowProgress = (workflowId: string) => {
    const progressMap: Record<string, number> = {
      'command-center': 95,
      'animal-lifecycle': 88,
      'reproduction-workflow': 92,
      'laboratory-operations': 85,
      'genetic-intelligence': 78,
      'business-operations': 82,
      'supply-chain': 75,
      'research-development': 65
    };
    return progressMap[workflowId] || 0;
  };

  const filteredWorkflows = searchQuery
    ? workflowConfig
        .map(workflow => ({
          ...workflow,
          items: workflow.items.filter(item => {
            const titleMatch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
            const descriptionMatch = item.description?.toLowerCase().includes(searchQuery.toLowerCase());
            return titleMatch || descriptionMatch;
          })
        }))
        .filter(workflow => workflow.items.length > 0)
    : workflowConfig;



  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-50 to-gray-100/50">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && isMobile && (
        <div
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm lg:hidden animate-in fade-in-0 duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Enhanced Modern Sidebar */}
      <div
        ref={sidebarRef}
        className={cn(
          "fixed inset-y-0 left-0 z-50 bg-gradient-to-b from-white via-white/95 to-gray-50/90 backdrop-blur-xl shadow-2xl border-r border-gray-200/60 transition-all duration-500 ease-out xl:translate-x-0 xl:static xl:inset-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
          sidebarCollapsed ? "w-20" : "w-80",
          "before:absolute before:inset-0 before:bg-gradient-to-b before:from-white/95 before:via-white/90 before:to-gray-50/80 before:backdrop-blur-md before:-z-10",
          "after:absolute after:top-0 after:right-0 after:w-px after:h-full after:bg-gradient-to-b after:from-transparent after:via-gray-200/30 after:to-transparent"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Enhanced Modern Header */}
          <div className="relative px-4 py-4 border-b border-gray-200/60 bg-gradient-to-r from-white to-gray-50/50">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className="relative group">
                  <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-600 flex items-center justify-center shadow-xl ring-2 ring-white/30 hover:shadow-2xl transition-all duration-300 hover:scale-110 group-hover:rotate-3">
                    <span className="text-white font-bold text-xl drop-shadow-sm">RT</span>
                  </div>
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full border-2 border-white animate-pulse shadow-lg">
                    <div className="w-full h-full bg-green-400 rounded-full animate-ping opacity-75"></div>
                  </div>
                  {/* Hover effect */}
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-400 to-purple-400 opacity-0 group-hover:opacity-20 transition-opacity duration-300 blur-xl"></div>
                </div>
                {!sidebarCollapsed && (
                  <div className="animate-in slide-in-from-left-2 duration-500">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700 bg-clip-text text-transparent drop-shadow-sm">
                      Reprotech
                    </h1>
                    <div className="flex items-center space-x-2 mt-1">
                      <div className="flex items-center space-x-1">
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse shadow-sm"></div>
                        <span className="text-xs font-medium text-green-600 drop-shadow-sm">Live</span>
                      </div>
                      <Badge variant="default" className="text-xs bg-gradient-to-r from-blue-500 to-purple-500 text-white border-0 shadow-sm hover:shadow-md transition-all duration-200 hover:scale-105">
                        Enterprise
                      </Badge>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex items-center space-x-1">
                {!sidebarCollapsed && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                    className="hidden xl:flex hover:bg-gray-100 rounded-xl transition-all duration-200 hover:scale-105"
                    title="Collapse sidebar"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                )}
                {sidebarCollapsed && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                    className="hidden xl:flex hover:bg-gray-100 rounded-xl transition-all duration-200 hover:scale-105"
                    title="Expand sidebar"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setSidebarOpen(false)}
                  className="xl:hidden hover:bg-gray-100 rounded-xl transition-all duration-200 hover:scale-105"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Enhanced Search with Better Styling */}
          {!sidebarCollapsed && (
            <div className="px-4 py-3 animate-in slide-in-from-top-2 duration-500">
              <div className="relative group">
                <SearchInput
                  placeholder="Search workflows..."
                  onSearch={setSearchQuery}
                  size="sm"
                  className="bg-gradient-to-r from-gray-50 to-gray-100 border-0 rounded-xl pl-10 pr-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 focus:bg-white hover:bg-gradient-to-r hover:from-gray-100 hover:to-gray-200 transition-all duration-300 shadow-sm hover:shadow-lg focus:shadow-xl"
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 group-hover:text-gray-500 transition-all duration-200 group-hover:scale-110" />
                {/* Search glow effect */}
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500/0 to-purple-500/0 group-focus-within:from-blue-500/10 group-focus-within:to-purple-500/10 transition-all duration-300 blur-xl"></div>
              </div>
            </div>
          )}



          {/* Enhanced Modern Workflow Navigation */}
          <nav className="flex-1 px-3 py-3 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent hover:scrollbar-thumb-gray-400 transition-colors duration-200">
            {sidebarCollapsed ? (
              <div className="space-y-3">
                {filteredWorkflows.map((workflow, index) => {
                  const isSelected = selectedWorkflow === workflow.id;
                  return (
                    <div key={workflow.id} className="flex justify-center">
                      <div
                        className={cn(
                          "relative p-3 rounded-2xl cursor-pointer transition-all duration-300 hover:shadow-xl group",
                          getWorkflowGradient(workflow.gradient),
                          isSelected ? "shadow-2xl scale-110 ring-2 ring-white/50" : "hover:scale-105 hover:shadow-lg"
                        )}
                        onClick={() => toggleWorkflow(workflow.id)}
                        title={workflow.title}
                      >
                        <workflow.icon className="h-6 w-6 text-white drop-shadow-sm group-hover:scale-110 transition-transform duration-200" />
                        {/* Hover glow effect */}
                        <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-sm"></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredWorkflows.map((workflow, index) => {
                const isExpanded = expandedWorkflows.includes(workflow.id);
                const isSelected = selectedWorkflow === workflow.id;
                const progress = getWorkflowProgress(workflow.id);
                
                return (
                  <div
                    key={workflow.id}
                    className={cn(
                      "relative group transition-all duration-300 ease-out transform",
                      isExpanded && "scale-[1.02]"
                    )}
                  >
                    {/* Enhanced Workflow Card */}
                    <Card
                      className={cn(
                        "border-0 shadow-xl hover:shadow-2xl transition-all duration-300 ease-out overflow-hidden bg-white/90 backdrop-blur-sm rounded-2xl",
                        isExpanded 
                          ? "ring-2 ring-blue-500/40 bg-white shadow-2xl scale-[1.02]" 
                          : "hover:shadow-xl hover:ring-1 hover:ring-gray-300/50 hover:bg-white/95 hover:scale-[1.01]",
                        isSelected && "ring-2 ring-blue-500/60 shadow-2xl"
                      )}
                    >
                      <CardHeader 
                        className="relative px-3 py-3 cursor-pointer group"
                        onClick={() => toggleWorkflow(workflow.id)}
                      >
                        {/* Enhanced Gradient Background */}
                        <div 
                          className={cn(
                            "absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300 rounded-t-xl",
                            getWorkflowGradient(workflow.gradient)
                          )}
                        />
                        
                        <div className="relative flex items-center justify-between">
                                                      <div className="flex items-center space-x-2">
                              {/* Enhanced Workflow Icon */}
                              <div className={cn(
                                "relative p-2 rounded-xl shadow-md transition-all duration-300 hover:shadow-lg group-hover:scale-110",
                                getWorkflowGradient(workflow.gradient),
                                isExpanded ? "scale-110 shadow-xl ring-1 ring-white/30" : "group-hover:scale-105"
                              )}>
                                <workflow.icon className="h-5 w-5 text-white drop-shadow-sm" />
                                {/* Icon glow effect */}
                                <div className="absolute inset-0 rounded-xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-sm"></div>
                              </div>
                            
                            {/* Workflow Info */}
                            <div className="flex-1 min-w-0">
                              <CardTitle className="text-sm font-semibold text-gray-900 mb-1 drop-shadow-sm">
                                {workflow.title}
                              </CardTitle>
                              <div className="text-xs text-gray-500 mb-1 font-medium">
                                {workflow.workflow}
                              </div>
                              
                              {/* Enhanced Progress Bar */}
                              <div className="flex items-center space-x-2">
                                <div className="flex-1 h-2.5 bg-gray-200 rounded-full overflow-hidden shadow-inner">
                                  <div 
                                    className={cn(
                                      "h-full transition-all duration-700 ease-out shadow-sm rounded-full",
                                      getWorkflowGradient(workflow.gradient)
                                    )}
                                    style={{ width: `${progress}%` }}
                                  />
                                </div>
                                <span className="text-xs font-semibold text-gray-600 drop-shadow-sm">
                                  {progress}%
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          {/* Controls */}
                          <div className="flex items-center space-x-2">
                            <Badge 
                              variant="secondary" 
                              className={cn(
                                "text-xs transition-all duration-300 shadow-sm rounded-lg",
                                isExpanded ? "bg-blue-100 text-blue-700 shadow-md scale-105" : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:scale-105"
                              )}
                            >
                              {workflow.items.length} items
                            </Badge>
                            <ChevronDown 
                              className={cn(
                                "h-4 w-4 text-gray-400 transition-all duration-300",
                                isExpanded ? "rotate-180 text-blue-500 scale-110" : "group-hover:text-gray-600 group-hover:scale-105"
                              )}
                            />
                          </div>
                        </div>
                      </CardHeader>
                      
                      {/* Enhanced Workflow Items */}
                      {isExpanded && (
                        <CardContent className="px-3 py-0 pb-3 bg-gradient-to-b from-gray-50/50 to-transparent">
                          <div className="space-y-2 animate-in slide-in-from-top-2 duration-500">
                            {workflow.items.map((item, itemIndex) => {
                              const isActive = location.pathname === item.href;
                              
                              return (
                                <Link
                                  key={item.id}
                                  to={item.href}
                                  className={cn(
                                    "group flex items-center justify-between px-4 py-3 rounded-xl text-sm transition-all duration-300 hover:shadow-md",
                                    isActive 
                                      ? "bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 shadow-md ring-1 ring-blue-200/50 scale-[1.02]" 
                                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900 hover:scale-[1.01] hover:shadow-sm"
                                  )}
                                  style={{ 
                                    animationDelay: `${itemIndex * 75}ms`,
                                    animationFillMode: 'both'
                                  }}
                                >
                                  <div className="flex items-center space-x-2">
                                    <div className={cn(
                                      "p-1.5 rounded-lg transition-all duration-300 shadow-sm group-hover:scale-110",
                                      isActive 
                                        ? "bg-blue-200/50 text-blue-600 shadow-md scale-110" 
                                        : "bg-gray-100 text-gray-500 group-hover:bg-gray-200 group-hover:shadow-md"
                                    )}>
                                      <item.icon className="h-3.5 w-3.5 drop-shadow-sm" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="font-medium truncate drop-shadow-sm">
                                        {item.title}
                                      </div>
                                      <div className="text-xs text-gray-500 truncate font-medium">
                                        {item.description}
                                      </div>
                                    </div>
                                  </div>
                                  
                                  <div className="flex items-center space-x-2">
                                    {item.isNew && (
                                      <Badge variant="success" className="text-xs px-2 py-0.5 shadow-sm animate-pulse rounded-lg">
                                        New
                                      </Badge>
                                    )}
                                    {isActive && (
                                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse shadow-sm"></div>
                                    )}
                                    <ArrowRight className={cn(
                                      "h-3 w-3 transition-all duration-300 drop-shadow-sm",
                                      isActive ? "text-blue-500 scale-110" : "text-gray-400 group-hover:text-gray-600 group-hover:translate-x-1 group-hover:scale-110"
                                    )} />
                                  </div>
                                </Link>
                              );
                            })}
                          </div>
                        </CardContent>
                      )}
                    </Card>
                  </div>
                );
              })}
            </div>
            )}
          </nav>

          {/* Enhanced Modern Footer */}
          {!sidebarCollapsed && (
            <div className="flex-shrink-0 border-t border-gray-200/60 px-4 py-4 bg-gradient-to-r from-gray-50/50 to-white/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full animate-pulse shadow-sm"></div>
                  <span className="text-sm font-medium text-gray-600 drop-shadow-sm">System Online</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant="outline" className="text-xs bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200 shadow-sm hover:shadow-md transition-all duration-200 hover:scale-105 rounded-lg">
                    <Brain className="h-3 w-3 mr-1 drop-shadow-sm" />
                    AI Ready
                  </Badge>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Enhanced Modern Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 flex-shrink-0 bg-white/95 backdrop-blur-xl shadow-lg border-b border-gray-200/60">
          <div className="flex flex-1 items-center px-4 sm:px-6 lg:px-8">
            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(true)}
              className="xl:hidden mr-3 hover:bg-gray-100 rounded-xl transition-all duration-200 hover:scale-105"
            >
              <Menu className="h-5 w-5" />
            </Button>

            {/* Enhanced Breadcrumb */}
            <div className="flex items-center space-x-2 mr-4">
              <Button variant="ghost" size="icon-sm" className="hidden sm:flex hover:bg-gray-100 rounded-xl">
                <Home className="h-4 w-4" />
              </Button>
              <ChevronRight className="h-4 w-4 text-gray-400 hidden sm:block" />
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                <span className="font-semibold text-gray-900 truncate">
                  {(() => {
                    const currentItem = workflowConfig
                      .flatMap(w => w.items)
                      .find(item => item.href === location.pathname);
                    return currentItem ? currentItem.title : 'Dashboard';
                  })()}
                </span>
              </div>
            </div>

            {/* Center Search - Enhanced */}
            <div className="hidden lg:flex flex-1 max-w-lg mx-8">
              <div className="relative w-full group">
                <SearchInput
                  placeholder="Search across all workflows..."
                  size="sm"
                  className="bg-gradient-to-r from-gray-50 to-gray-100 border-0 rounded-xl pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all duration-300 hover:shadow-md focus:shadow-lg"
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 group-hover:text-gray-500 transition-all duration-200 group-hover:scale-110" />
                {/* Search glow effect */}
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500/0 to-purple-500/0 group-focus-within:from-blue-500/10 group-focus-within:to-purple-500/10 transition-all duration-300 blur-xl"></div>
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center space-x-3">
              {/* System Status */}
              <div className="hidden lg:flex items-center space-x-2 px-3 py-1.5 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200/50 hover:shadow-md transition-all duration-200 hover:scale-105">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-green-700">Live</span>
              </div>

              {/* Language Toggle */}
              <EnhancedLanguageToggle variant="dropdown" className="hidden sm:flex" />

              {/* Notifications */}
                              <UnifiedNotificationCenter 
                  className="hidden sm:flex" 
                  variant="header"
                  showModuleStats={true}
                  showAlertConfig={true}
                />

              {/* Settings */}
              <Link to="/settings">
                <Button variant="ghost" size="icon" className="hidden sm:flex hover:bg-gray-100 rounded-xl transition-all duration-200 hover:scale-105">
                  <Settings className="h-4 w-4" />
                </Button>
              </Link>

              {/* User Profile */}
              <div className="pl-3 border-l border-gray-200">
                <UserProfile />
              </div>
            </div>
          </div>
        </header>

        {/* Enhanced Main Content */}
        <main className="flex-1 overflow-auto bg-gradient-to-br from-gray-50 to-white">
          <div className="py-8">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="animate-in slide-in-from-bottom-4 duration-500">
                {children}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}; 
