import React, { useState, useEffect } from 'react';
import { ArrowLeft, Edit, Download, Settings, MapPin, Calendar, FileText, Heart, Activity, User, UserCheck, Filter, Search, Eye, EyeOff, ChevronDown, Hash, Clock, Unlock, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Animal } from '../types/animalTypes';
import { getRoleDisplayInfo } from '../utils/animalUtils';
import { reproTimelineService } from '../services/reproTimelineService';
import { ReproEvent } from '../types/reproTimelineTypes';

import { STATUS_CONFIG } from '../types/animalStatus';

interface EnhancedAnimalProfileProps {
  animal: Animal;
  onBack: () => void;
  onEdit: () => void;
  onReleaseInternalNumber?: (animalId: string) => void;
  onStatusChange?: (animalId: string, newStatus: string) => void;
}

interface ViewSettings {
  showQuickStats: boolean;
  showRoles: boolean;
  showAgeInMonths: boolean;
  enableCompactView: boolean;
  defaultTab: string;
  showCriticalOnly: boolean;
}

export const EnhancedAnimalProfile: React.FC<EnhancedAnimalProfileProps> = ({
  animal,
  onBack,
  onEdit,
  onReleaseInternalNumber,
  onStatusChange
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [showCustomizePanel, setShowCustomizePanel] = useState(false);
  const [viewSettings, setViewSettings] = useState<ViewSettings>({
    showQuickStats: true,
    showRoles: true,
    showAgeInMonths: false,
    enableCompactView: false,
    defaultTab: 'overview',
    showCriticalOnly: false
  });

  // Reproduction timeline state
  const [reproEvents, setReproEvents] = useState<ReproEvent[]>([]);
  const [latestReproEvent, setLatestReproEvent] = useState<ReproEvent | null>(null);
  const [loadingReproEvents, setLoadingReproEvents] = useState(false);
  const [reproEventsError, setReproEventsError] = useState<string | null>(null);

  // Internal number management state
  const [showReleaseModal, setShowReleaseModal] = useState(false);
  const [isReleasing, setIsReleasing] = useState(false);

  // Load saved view settings
  useEffect(() => {
    const savedSettings = localStorage.getItem('animalProfileSettings');
    if (savedSettings) {
      try {
        const settings = JSON.parse(savedSettings);
        setViewSettings(settings);
        setActiveTab(settings.defaultTab || 'overview');
      } catch (e) {
        console.warn('Failed to load view settings:', e);
      }
    }
  }, []);

  // Load reproduction events
  useEffect(() => {
    const loadReproEvents = async () => {
      if (!animal.currentInternalNumber?.internalNumber) {
        setReproEventsError('No internal number available');
        return;
      }

      setLoadingReproEvents(true);
      setReproEventsError(null);
      
      try {
        const events = await reproTimelineService.fetchReproEventsByInternalNumber(
          animal.currentInternalNumber.internalNumber,
          { sortBy: 'date', sortOrder: 'desc', limit: 50 }
        );
        
        setReproEvents(events);
        
        // Set latest event (most recent successful event)
        const latestEvent = events.find(event => event.status === 'Completed');
        setLatestReproEvent(latestEvent || null);
        
      } catch (error) {
        console.error('Error loading reproduction events:', error);
        setReproEventsError(error instanceof Error ? error.message : 'Failed to load events');
      } finally {
        setLoadingReproEvents(false);
      }
    };

    loadReproEvents();
  }, [animal.currentInternalNumber?.internalNumber]);

  // Save view settings
  const updateViewSettings = (newSettings: Partial<ViewSettings>) => {
    const updated = { ...viewSettings, ...newSettings };
    setViewSettings(updated);
    localStorage.setItem('animalProfileSettings', JSON.stringify(updated));
  };

  // Internal number management functions
  const handleReleaseInternalNumber = async () => {
    if (!animal.currentInternalNumber?.internalNumber || !onReleaseInternalNumber) return;

    setIsReleasing(true);
    try {
      await onReleaseInternalNumber(animal.id);
      setShowReleaseModal(false);
    } catch (error) {
      console.error('Error releasing internal number:', error);
      // Handle error (show toast, etc.)
    } finally {
      setIsReleasing(false);
    }
  };

  // Auto-release internal number when status changes to specific values
  const handleStatusChange = async (newStatus: string) => {
    if (!onStatusChange) return;

    // Check if new status requires auto-release
    const statusConfig = STATUS_CONFIG[newStatus as keyof typeof STATUS_CONFIG];
    if (statusConfig?.autoReleaseInternalNumber && animal.currentInternalNumber?.isActive) {
      // Auto-release internal number
      if (onReleaseInternalNumber) {
        await onReleaseInternalNumber(animal.id);
      }
    }

    // Update status
    await onStatusChange(animal.id, newStatus);
  };

  const exportAnimalData = () => {
    const exportData = {
      basicInfo: {
        id: animal.id,
        animalID: animal.animalID,
        name: animal.name,
        species: animal.species,
        sex: animal.sex,
        status: animal.status,
        breed: animal.breed,
        age: animal.age,
        weight: animal.weight,
        color: animal.color
      },
              roles: animal.roles?.map(role => ({
        role: role.role,
        assignedAt: role.assignedAt,
        isActive: role.isActive
      })),
      health: {
        currentLocation: animal.currentLocation,
        microchip: animal.microchip,
        lastHealthCheck: animal.lastHealthCheck
      },
      lineage: {
        fatherName: animal.fatherName,
        motherName: animal.motherName,
        fatherID: animal.fatherID,
        motherID: animal.motherID,
        family: animal.family
      },
      customer: animal.customer,
      metadata: {
        createdAt: animal.createdAt,
        updatedAt: animal.updatedAt,
        exportedAt: new Date().toISOString()
      }
    };

    const jsonData = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `animal_${animal.animalID}_profile.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getAgeDisplay = () => {
    if (!animal.age) return 'Unknown';
    if (viewSettings.showAgeInMonths) {
      const months = Math.round(animal.age * 12);
      return `${months} months`;
    }
    return `${animal.age} years`;
  };

  const activeRoles = animal.roles?.filter(r => r.isActive) || [];
  const criticalRoles = activeRoles.filter(r => ['Donor', 'Recipient', 'Breeder'].includes(r.role));
  const displayRoles = viewSettings.showCriticalOnly ? criticalRoles : activeRoles;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'health', label: 'Health Records', icon: Heart },
    { id: 'reproduction', label: 'Reproduction', icon: Activity },
    { id: 'repro-timeline', label: 'Reproduction Timeline', icon: Calendar },
    { id: 'lineage', label: 'Lineage', icon: UserCheck },
            { id: 'timeline', label: 'Timeline', icon: Clock },
    { id: 'location', label: 'Location History', icon: MapPin }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                onClick={onBack}
                variant="ghost"
                className="flex items-center text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{animal.name}</h1>
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <span>{animal.animalID}</span>
                  <span className="capitalize">{animal.species.toLowerCase()} ({animal.sex.toLowerCase()})</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_CONFIG[animal.status]?.color || 'bg-gray-100 text-gray-800'}`}>
                    {STATUS_CONFIG[animal.status]?.icon && (
                      <span className="mr-1">{STATUS_CONFIG[animal.status].icon}</span>
                    )}
                    {animal.status}
                  </span>
                </div>
                {animal.currentInternalNumber && (
                  <span className="text-sm text-gray-500">
                    <Hash className="h-3 w-3 inline mr-1" />
                    {animal.currentInternalNumber.internalNumber}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-3">
              {/* Release Internal Number Button */}
              {animal.currentInternalNumber?.isActive && (
                <Button
                  onClick={() => setShowReleaseModal(true)}
                  variant="outline"
                  size="sm"
                  className="text-orange-600 hover:text-orange-700 border-orange-200 hover:border-orange-300"
                >
                  <Unlock className="h-4 w-4 mr-2" />
                  Release Number
                </Button>
              )}

              <Button
                onClick={() => setShowCustomizePanel(!showCustomizePanel)}
                variant="outline"
                size="sm"
                className="relative"
              >
                <Settings className="h-4 w-4 mr-2" />
                Customize
                {showCustomizePanel && (
                  <div className="absolute top-full right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 p-4 z-50">
                    <h3 className="font-medium text-gray-900 mb-3">View Settings</h3>
                    
                    <div className="space-y-3">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={viewSettings.showQuickStats}
                          onChange={(e) => updateViewSettings({ showQuickStats: e.target.checked })}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Show Quick Stats</span>
                      </label>

                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={viewSettings.showRoles}
                          onChange={(e) => updateViewSettings({ showRoles: e.target.checked })}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Show Active Roles</span>
                      </label>

                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={viewSettings.showAgeInMonths}
                          onChange={(e) => updateViewSettings({ showAgeInMonths: e.target.checked })}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Show Age in Months</span>
                      </label>

                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={viewSettings.enableCompactView}
                          onChange={(e) => updateViewSettings({ enableCompactView: e.target.checked })}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Compact View</span>
                      </label>

                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={viewSettings.showCriticalOnly}
                          onChange={(e) => updateViewSettings({ showCriticalOnly: e.target.checked })}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Critical Roles Only</span>
                      </label>

                      <div className="pt-2 border-t border-gray-200">
                        <label className="block text-sm text-gray-700 mb-1">Default Tab</label>
                        <select
                          value={viewSettings.defaultTab}
                          onChange={(e) => updateViewSettings({ defaultTab: e.target.value })}
                          className="w-full px-3 py-1 border border-gray-300 rounded-md text-sm"
                        >
                          {tabs.map((tab) => (
                            <option key={tab.id} value={tab.id}>{tab.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </Button>

              <Button
                onClick={exportAnimalData}
                variant="outline"
                size="sm"
              >
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>

              <Button
                onClick={onEdit}
                variant="outline"
                size="sm"
              >
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* Sidebar */}
        <div className="w-80 bg-white p-6 border-r border-gray-200">
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Info</h2>

            {viewSettings.showQuickStats && (
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Age</span>
                  <span className="font-medium">{getAgeDisplay()}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Sex</span>
                  <span className="font-medium">{animal.sex}</span>
                </div>
                
                {animal.weight && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Weight</span>
                    <span className="font-medium">{animal.weight} kg</span>
                  </div>
                )}
                
                {animal.breed && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Breed</span>
                    <span className="font-medium">{animal.breed}</span>
                  </div>
                )}
                
                {animal.currentLocation && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Location</span>
                    <span className="font-medium">{animal.currentLocation}</span>
                  </div>
                )}
              </div>
            )}

            {/* Internal Number Section */}
            {animal.currentInternalNumber && (
              <div className="mt-6 pt-4 border-t border-gray-200">
                <h3 className="text-md font-semibold text-gray-900 mb-3 flex items-center">
                  <Hash className="h-4 w-4 mr-2" />
                  Internal Number
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Current</span>
                    <span className="font-medium text-blue-600">{animal.currentInternalNumber.internalNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      animal.currentInternalNumber.isActive 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {animal.currentInternalNumber.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Assigned</span>
                    <span className="text-sm text-gray-500">
                      {new Date(animal.currentInternalNumber.assignedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Latest Reproduction Event */}
            {latestReproEvent && (
              <div className="mt-6 pt-4 border-t border-gray-200">
                <h3 className="text-md font-semibold text-gray-900 mb-3 flex items-center">
                  <Activity className="h-4 w-4 mr-2" />
                  Latest Activity
                </h3>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-medium text-sm">{latestReproEvent.eventType}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      latestReproEvent.status === 'Completed'
                        ? 'bg-green-100 text-green-800'
                        : latestReproEvent.status === 'Failed'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {latestReproEvent.status}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {new Date(latestReproEvent.eventDate).toLocaleDateString()}
                  </div>
                </div>
              </div>
            )}

            {viewSettings.showRoles && displayRoles.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">
                  {viewSettings.showCriticalOnly ? 'Critical Roles' : 'Active Roles'}
                </h3>
                
                <div className="space-y-2">
                  {displayRoles.map((roleAssignment) => {
                    const roleInfo = getRoleDisplayInfo(roleAssignment.role);
                    return (
                      <div
                        key={roleAssignment.role}
                        className={`flex items-center p-2 rounded-lg ${viewSettings.enableCompactView ? 'text-xs' : 'text-sm'}`}
                        style={{ backgroundColor: roleInfo.color + '20' }}
                      >
                        <span className="text-lg mr-2">{roleInfo.icon}</span>
                        <div className="flex-1">
                          <div className="font-medium">{roleAssignment.role}</div>
                          {!viewSettings.enableCompactView && (
                            <div className="text-xs text-gray-500">
                              Since {new Date(roleAssignment.assignedAt).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          {/* Tab Navigation */}
          <div className="bg-white border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-gray-600">Animal ID</label>
                        <p className="text-gray-900">{animal.animalID}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Name</label>
                        <p className="text-gray-900">{animal.name}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Species</label>
                        <p className="text-gray-900 capitalize">{animal.species.toLowerCase()}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Registration Date</label>
                        <p className="text-gray-900">
                          {new Date(animal.registrationDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Physical Characteristics</h3>
                    <div className="space-y-3">
                      {animal.age && (
                        <div>
                          <label className="text-sm font-medium text-gray-600">Age</label>
                          <p className="text-gray-900">{getAgeDisplay()}</p>
                        </div>
                      )}
                      {animal.weight && (
                        <div>
                          <label className="text-sm font-medium text-gray-600">Weight</label>
                          <p className="text-gray-900">{animal.weight} kg</p>
                        </div>
                      )}
                      {animal.height && (
                        <div>
                          <label className="text-sm font-medium text-gray-600">Height</label>
                          <p className="text-gray-900">{animal.height} cm</p>
                        </div>
                      )}
                      {animal.color && (
                        <div>
                          <label className="text-sm font-medium text-gray-600">Color</label>
                          <p className="text-gray-900">{animal.color}</p>
                        </div>
                      )}
                      {animal.microchip && (
                        <div>
                          <label className="text-sm font-medium text-gray-600">Microchip</label>
                          <p className="text-gray-900 font-mono text-sm">{animal.microchip}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {animal.customer && (
                  <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-600">Name</label>
                        <p className="text-gray-900">{animal.customer.name}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Customer ID</label>
                        <p className="text-gray-900">{animal.customer.customerID}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Region</label>
                        <p className="text-gray-900">{animal.customer.region}</p>
                      </div>
                      {animal.customer.contactNumber && (
                        <div>
                          <label className="text-sm font-medium text-gray-600">Contact</label>
                          <p className="text-gray-900">{animal.customer.contactNumber}</p>
                        </div>
                      )}
                      {animal.customer.email && (
                        <div>
                          <label className="text-sm font-medium text-gray-600">Email</label>
                          <p className="text-gray-900">{animal.customer.email}</p>
                        </div>
                      )}
                      <div>
                        <label className="text-sm font-medium text-gray-600">Category</label>
                        <p className="text-gray-900">{animal.customer.category}</p>
                      </div>
                    </div>
                  </div>
                )}

                {animal.notes && (
                  <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Notes</h3>
                    <p className="text-gray-700 whitespace-pre-wrap">{animal.notes}</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'health' && (
              <div className="bg-white p-6 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Health Records</h3>
                <p className="text-gray-600">Health records and medical history would be displayed here.</p>
              </div>
            )}

            {activeTab === 'reproduction' && (
              <div className="bg-white p-6 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Reproduction History</h3>
                <p className="text-gray-600">Breeding records, offspring, and reproductive health data would be shown here.</p>
              </div>
            )}

            {activeTab === 'repro-timeline' && (
              <div className="bg-white rounded-lg border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Reproduction Timeline</h3>
                  <p className="text-gray-600">Complete timeline of all reproductive events for this animal</p>
                </div>
                
                {loadingReproEvents ? (
                  <div className="p-6 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading reproduction events...</p>
                  </div>
                ) : reproEventsError ? (
                  <div className="p-6 text-center">
                    <AlertTriangle className="h-8 w-8 text-yellow-500 mx-auto mb-4" />
                    <p className="text-gray-600">{reproEventsError}</p>
                  </div>
                ) : (
                  <div className="p-6 text-center">
                    <Hash className="h-8 w-8 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No internal number assigned. Timeline unavailable.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'lineage' && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Lineage Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Father</h4>
                      <div className="space-y-2">
                        {animal.fatherName && (
                          <div>
                            <label className="text-sm font-medium text-gray-600">Name</label>
                            <p className="text-gray-900">{animal.fatherName}</p>
                          </div>
                        )}
                        {animal.fatherID && (
                          <div>
                            <label className="text-sm font-medium text-gray-600">ID</label>
                            <p className="text-gray-900">{animal.fatherID}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Mother</h4>
                      <div className="space-y-2">
                        {animal.motherName && (
                          <div>
                            <label className="text-sm font-medium text-gray-600">Name</label>
                            <p className="text-gray-900">{animal.motherName}</p>
                          </div>
                        )}
                        {animal.motherID && (
                          <div>
                            <label className="text-sm font-medium text-gray-600">ID</label>
                            <p className="text-gray-900">{animal.motherID}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {animal.family && (
                    <div className="mt-4">
                      <label className="text-sm font-medium text-gray-600">Family Line</label>
                      <p className="text-gray-900">{animal.family}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'timeline' && (
              <div className="bg-white rounded-lg border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Animal Timeline</h3>
                  <p className="text-gray-600">Timeline of animal management activities (create, update, delete)</p>
                </div>
                
                <div className="p-6 text-center">
                  <AlertTriangle className="h-8 w-8 text-yellow-500 mx-auto mb-4" />
                  <p className="text-gray-600">Timeline feature has been removed. Use breeding and fertilization modules for reproduction management.</p>
                </div>
              </div>
            )}

            {activeTab === 'location' && (
              <div className="bg-white p-6 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Location History</h3>
                {animal.currentLocation ? (
                  <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <MapPin className="h-5 w-5 text-blue-500 mt-0.5" />
                      <div>
                        <p className="font-medium text-gray-900">Current Location</p>
                        <p className="text-gray-600">{animal.currentLocation}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-600">No location information available.</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Click outside to close customize panel */}
      {showCustomizePanel && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowCustomizePanel(false)}
        />
      )}

      {/* Release Internal Number Modal */}
      {showReleaseModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowReleaseModal(false)} />
            
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-orange-100 sm:mx-0 sm:h-10 sm:w-10">
                    <AlertTriangle className="h-6 w-6 text-orange-600" />
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">
                      Release Internal Number
                    </h3>
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">
                        Are you sure you want to release internal number <strong>{animal.currentInternalNumber?.internalNumber}</strong> for animal <strong>{animal.name}</strong>?
                      </p>
                      <p className="text-sm text-gray-500 mt-2">
                        This action will:
                      </p>
                      <ul className="text-sm text-gray-500 mt-1 list-disc list-inside">
                        <li>Set the internal number status to inactive</li>
                        <li>Free the number for use by other animals</li>
                        <li>Create an audit trail entry</li>
                        <li>Cannot be undone</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <Button
                  onClick={handleReleaseInternalNumber}
                  disabled={isReleasing}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-orange-600 text-base font-medium text-white hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  {isReleasing ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Releasing...
                    </>
                  ) : (
                    <>
                      <Unlock className="h-4 w-4 mr-2" />
                      Release Number
                    </>
                  )}
                </Button>
                <Button
                  onClick={() => setShowReleaseModal(false)}
                  disabled={isReleasing}
                  variant="outline"
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}; 
