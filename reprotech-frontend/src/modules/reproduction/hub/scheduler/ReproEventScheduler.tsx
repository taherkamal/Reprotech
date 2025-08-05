import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  Syringe, 
  MapPin, 
  Save, 
  X, 
  AlertCircle, 
  CheckCircle,
  User,
  Stethoscope,
  Heart,
  Activity,
  Baby,
  Zap,
  TestTube,
  Eye,
  Shield,
  Microscope,
  FlaskConical
} from 'lucide-react';
import { addReproEvent } from '../../../../data/reproEvents';
import { PlannedEvent, InjectionProtocol, YardOption } from '../../../../shared/types/plannedEvents';

interface Animal {
  animalId: string;
  name: string;
  internalNumber: string;
  species: string;
  role: string;
  location?: string;
}

interface ReproEventSchedulerProps {
  selectedAnimals: Animal[];
  isOpen: boolean;
  onClose: () => void;
  onScheduleComplete?: (scheduledEvents: PlannedEvent[]) => void;
  mode?: 'single' | 'bulk';
}

// Interfaces moved to shared types file

const ReproEventScheduler: React.FC<ReproEventSchedulerProps> = ({
  selectedAnimals,
  isOpen,
  onClose,
  onScheduleComplete,
  mode = 'bulk'
}) => {
  // Form Fields (exactly 4 as requested)
  const [nextEvent, setNextEvent] = useState('Ultrasound');
  const [plannedDate, setPlannedDate] = useState('');
  const [injectionToday, setInjectionToday] = useState('');
  const [yard, setYard] = useState('');

  // UI State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Initialize form with default values
  useEffect(() => {
    if (isOpen) {
      // Default planned date = today + 2 days
      const defaultDate = new Date();
      defaultDate.setDate(defaultDate.getDate() + 2);
      setPlannedDate(defaultDate.toISOString().split('T')[0]);
      
      // Reset other fields
      setNextEvent('Ultrasound');
      setInjectionToday('');
      setYard('');
      setError(null);
      setSuccess(null);
    }
  }, [isOpen]);

  // Event Types Options
  const eventTypes = [
    { value: 'Ultrasound', label: 'Ultrasound Examination', icon: <Stethoscope className="w-4 h-4" />, color: 'text-blue-600' },
    { value: 'Breeding', label: 'Breeding Session', icon: <Heart className="w-4 h-4" />, color: 'text-pink-600' },
    { value: 'Flushing', label: 'Embryo Flushing', icon: <FlaskConical className="w-4 h-4" />, color: 'text-green-600' },
    { value: 'Embryo Transfer', label: 'Embryo Transfer', icon: <Baby className="w-4 h-4" />, color: 'text-purple-600' },
    { value: 'OPU', label: 'Ovum Pick-Up (OPU)', icon: <Zap className="w-4 h-4" />, color: 'text-yellow-600' },
    { value: 'AI', label: 'Artificial Insemination', icon: <TestTube className="w-4 h-4" />, color: 'text-indigo-600' },
    { value: 'Pregnancy Check', label: 'Pregnancy Check', icon: <Eye className="w-4 h-4" />, color: 'text-emerald-600' },
    { value: 'Vaccination', label: 'Vaccination', icon: <Shield className="w-4 h-4" />, color: 'text-red-600' },
    { value: 'ICSI', label: 'ICSI Procedure', icon: <Microscope className="w-4 h-4" />, color: 'text-teal-600' }
  ];

  // Injection Protocols (loaded from defined protocols)
  const injectionProtocols: InjectionProtocol[] = [
    { id: 'gnrh-100', name: 'GnRH - 100μg', medication: 'GnRH', dosage: '100μg', route: 'IM', purpose: 'Ovulation Induction' },
    { id: 'fsh-5ml', name: 'FSH - 5ml', medication: 'FSH', dosage: '5ml', route: 'IM', purpose: 'Superovulation' },
    { id: 'pgf2a-5ml', name: 'PGF2α - 5ml', medication: 'PGF2α', dosage: '5ml', route: 'IM', purpose: 'Luteolysis' },
    { id: 'estradiol-1mg', name: 'Estradiol - 1mg', medication: 'Estradiol', dosage: '1mg', route: 'IM', purpose: 'Synchronization' },
    { id: 'hcg-1500', name: 'hCG - 1500IU', medication: 'hCG', dosage: '1500IU', route: 'IM', purpose: 'Ovulation Trigger' },
    { id: 'pmsg-1000', name: 'PMSG - 1000IU', medication: 'PMSG', dosage: '1000IU', route: 'IM', purpose: 'Follicular Stimulation' },
    { id: 'oxytocin-20', name: 'Oxytocin - 20IU', medication: 'Oxytocin', dosage: '20IU', route: 'IM', purpose: 'Contraction' },
    { id: 'no-injection', name: 'No Injection Required', medication: 'None', dosage: '0', route: 'IM', purpose: 'None' }
  ];

  // Available Yards (preloaded from available yards)
  const availableYards: YardOption[] = [
    { value: 'A1', label: 'Yard A1 - Donor Section', capacity: 12, current: 8, type: 'DONOR' },
    { value: 'A2', label: 'Yard A2 - Donor Section', capacity: 12, current: 10, type: 'DONOR' },
    { value: 'B1', label: 'Yard B1 - Recipient Section', capacity: 20, current: 15, type: 'RECIPIENT' },
    { value: 'B2', label: 'Yard B2 - Recipient Section', capacity: 20, current: 12, type: 'RECIPIENT' },
    { value: 'C1', label: 'Yard C1 - Recovery Section', capacity: 8, current: 3, type: 'RECOVERY' },
    { value: 'C2', label: 'Yard C2 - Recovery Section', capacity: 8, current: 5, type: 'RECOVERY' },
    { value: 'ISOLATION', label: 'Isolation Yard', capacity: 4, current: 1, type: 'ISOLATION' },
    { value: 'QUARANTINE', label: 'Quarantine Yard', capacity: 6, current: 2, type: 'QUARANTINE' }
  ];

  // Validation
  const validateForm = (): boolean => {
    const errors: string[] = [];

    if (!nextEvent) errors.push('Next Event is required');
    if (!plannedDate) errors.push('Planned Date is required');
    if (!injectionToday) errors.push('Injection Today is required');
    if (!yard) errors.push('Yard is required');

    // Planned Date must be >= today
    if (plannedDate) {
      const selected = new Date(plannedDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (selected < today) {
        errors.push('Planned Date must be today or in the future');
      }
    }

    if (errors.length > 0) {
      setError(errors.join(', '));
      return false;
    }

    setError(null);
    return true;
  };

  // Handle submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const plannedEvents: PlannedEvent[] = [];

      // Create planned events for each selected animal
      for (const animal of selectedAnimals) {
        const plannedEvent: PlannedEvent = {
          id: `planned-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          animalId: animal.animalId,
          animalName: animal.name,
          internalNumber: animal.internalNumber,
          eventType: nextEvent,
          plannedDate,
          injectionProtocol: injectionToday,
          yard,
          createdAt: new Date().toISOString(),
          status: 'pending',
          isPlanned: true
        };

        plannedEvents.push(plannedEvent);

        // Add to central ReproEvents database
        await addReproEvent({
          animalId: animal.animalId,
          animalName: animal.name,
          internalNumber: animal.internalNumber,
          eventType: nextEvent as any,
          module: getModuleForEventType(nextEvent),
          date: plannedDate,
          time: '09:00', // Default morning time
          performedBy: 'System Scheduler',
          employeeId: 'system',
          location: `Yard ${yard}`,
          status: 'Planned',
          priority: 'Medium',
          notes: `Scheduled via Reproduction Hub - Injection: ${injectionToday}`,
          eventData: {
            plannedEvent: true,
            injectionProtocol: injectionToday,
            assignedYard: yard
          },
          duration: 60,
          cost: 0,
          success: false // Will be updated when actual event occurs
        });
      }

      setSuccess(`Successfully scheduled ${plannedEvents.length} events`);
      onScheduleComplete?.(plannedEvents);

      // Auto-close after success (optional)
      setTimeout(() => {
        onClose();
      }, 2000);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to schedule events');
    } finally {
      setLoading(false);
    }
  };

  // Get module for event type
  const getModuleForEventType = (eventType: string): any => {
    const moduleMap: Record<string, any> = {
      'Ultrasound': 'ultrasound',
      'Injection': 'injection',
      'Breeding': 'breeding',
      'Flushing': 'flushing',
      'Embryo Transfer': 'embryo-transfer',
      'OPU': 'opu',
      'AI': 'ai',
      'Pregnancy Check': 'pregnancy-check',
      'Vaccination': 'vaccination',
      'ICSI': 'icsi'
    };
    return moduleMap[eventType] || 'ultrasound';
  };

  // Smart defaults based on animal role
  const getSmartDefaults = (animals: Animal[]) => {
    if (animals.length === 1) {
      const animal = animals[0];
      switch (animal.role?.toUpperCase()) {
        case 'DONOR':
          return { nextEvent: 'Flushing', injection: 'fsh-5ml' };
        case 'RECIPIENT':
          return { nextEvent: 'Embryo Transfer', injection: 'gnrh-100' };
        case 'SIRE':
          return { nextEvent: 'Ultrasound', injection: 'no-injection' };
        default:
          return { nextEvent: 'Ultrasound', injection: 'gnrh-100' };
      }
    }
    return { nextEvent: 'Ultrasound', injection: 'gnrh-100' };
  };

  // Apply smart defaults when animals change
  useEffect(() => {
    if (selectedAnimals.length > 0) {
      const defaults = getSmartDefaults(selectedAnimals);
      setNextEvent(defaults.nextEvent);
      setInjectionToday(defaults.injection);
    }
  }, [selectedAnimals]);

  if (!isOpen) return null;

  const selectedEventType = eventTypes.find(et => et.value === nextEvent);

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex items-center justify-center min-h-full p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold">Reproduction Event Scheduler</h2>
                  <p className="text-blue-100 text-sm">
                    {mode === 'bulk' ? `Schedule events for ${selectedAnimals.length} animals` : 'Schedule event for animal'}
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6">
              {/* Selected Animals Summary */}
              {selectedAnimals.length > 0 && (
                <div className="mb-6 bg-gray-50 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">Selected Animals ({selectedAnimals.length})</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedAnimals.slice(0, 5).map(animal => (
                      <span key={animal.animalId} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                        {animal.name} ({animal.internalNumber})
                      </span>
                    ))}
                    {selectedAnimals.length > 5 && (
                      <span className="px-3 py-1 bg-gray-100 text-gray-800 text-sm rounded-full">
                        +{selectedAnimals.length - 5} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Error/Success Messages */}
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center">
                    <AlertCircle className="w-5 h-5 text-red-600 mr-2" />
                    <span className="text-red-800">{error}</span>
                  </div>
                </div>
              )}

              {success && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center">
                    <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                    <span className="text-green-800">{success}</span>
                  </div>
                </div>
              )}

              {/* The 4 Required Form Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 1. Next Event */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar className="w-4 h-4 inline mr-1" />
                    Next Event *
                  </label>
                  <select
                    value={nextEvent}
                    onChange={(e) => setNextEvent(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    {eventTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                  {selectedEventType && (
                    <div className="mt-2 flex items-center text-sm text-gray-600">
                      <span className={selectedEventType.color}>
                        {selectedEventType.icon}
                      </span>
                      <span className="ml-2">{selectedEventType.label}</span>
                    </div>
                  )}
                </div>

                {/* 2. Planned Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Clock className="w-4 h-4 inline mr-1" />
                    Planned Date *
                  </label>
                  <input
                    type="date"
                    value={plannedDate}
                    onChange={(e) => setPlannedDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Default: Today + 2 days
                  </p>
                </div>

                {/* 3. Injection Today */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Syringe className="w-4 h-4 inline mr-1" />
                    Injection Today *
                  </label>
                  <select
                    value={injectionToday}
                    onChange={(e) => setInjectionToday(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select injection protocol...</option>
                    {injectionProtocols.map(protocol => (
                      <option key={protocol.id} value={protocol.id}>
                        {protocol.name} - {protocol.purpose}
                      </option>
                    ))}
                  </select>
                  {injectionToday && (
                    <div className="mt-2 text-sm text-gray-600">
                      <p>Protocol: {injectionProtocols.find(p => p.id === injectionToday)?.name}</p>
                      <p>Purpose: {injectionProtocols.find(p => p.id === injectionToday)?.purpose}</p>
                    </div>
                  )}
                </div>

                {/* 4. Yard */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <MapPin className="w-4 h-4 inline mr-1" />
                    Yard *
                  </label>
                  <select
                    value={yard}
                    onChange={(e) => setYard(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select yard...</option>
                    {availableYards.map(yardOption => (
                      <option key={yardOption.value} value={yardOption.value}>
                        {yardOption.label} ({yardOption.current}/{yardOption.capacity})
                      </option>
                    ))}
                  </select>
                  {yard && (
                    <div className="mt-2 text-sm text-gray-600">
                      {(() => {
                        const selectedYard = availableYards.find(y => y.value === yard);
                        if (selectedYard) {
                          const usage = (selectedYard.current / selectedYard.capacity) * 100;
                          return (
                            <p className={usage > 80 ? 'text-orange-600' : 'text-green-600'}>
                              Capacity: {selectedYard.current}/{selectedYard.capacity} ({usage.toFixed(0)}% full)
                            </p>
                          );
                        }
                        return null;
                      })()}
                    </div>
                  )}
                </div>
              </div>

              {/* Submit Button */}
              <div className="mt-8 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  {loading ? 'Scheduling...' : 'Schedule Events'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default ReproEventScheduler; 