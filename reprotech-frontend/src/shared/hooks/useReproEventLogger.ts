import { useState, useCallback, useRef, useEffect } from 'react';
import { centralizedNotificationService } from '../services/centralizedNotificationService';

export interface ReproEvent {
  id: string;
  animalId: string;
  type: 'heat' | 'insemination' | 'pregnancy_check' | 'ultrasound' | 'flushing' | 'transfer' | 'birth' | 'medical' | 'vaccination';
  timestamp: string;
  userId: string;
  status: 'completed' | 'scheduled' | 'cancelled' | 'in_progress' | 'failed';
  details: {
    procedure?: string;
    result?: string;
    notes?: string;
    technician?: string;
    location?: string;
    medication?: string;
    dose?: string;
    outcome?: 'success' | 'partial' | 'failed';
    complications?: string[];
    duration?: number; // in minutes
  };
  metadata: {
    cycleDay?: number;
    gestationDay?: number;
    temperature?: number;
    score?: number;
    confidence?: number;
    breedingValue?: number;
    geneticIndex?: number;
    environmentalFactors?: string[];
    equipmentUsed?: string[];
  };
  relatedEvents?: string[];
  nextAction?: {
    type: string;
    scheduledDate: string;
    description: string;
    priority: 'low' | 'medium' | 'high' | 'urgent';
  };
}

export interface EventLogEntry {
  id: string;
  event: ReproEvent;
  action: 'created' | 'updated' | 'deleted' | 'completed' | 'cancelled';
  timestamp: string;
  userId: string;
  changes?: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
  reason?: string;
}

export interface UseReproEventLoggerReturn {
  // State
  events: ReproEvent[];
  eventLog: EventLogEntry[];
  isLogging: boolean;
  pendingEvents: ReproEvent[];
  
  // Actions
  logEvent: (event: Omit<ReproEvent, 'id' | 'timestamp' | 'userId'>) => Promise<string>;
  updateEvent: (eventId: string, updates: Partial<ReproEvent>, reason?: string) => Promise<boolean>;
  deleteEvent: (eventId: string, reason?: string) => Promise<boolean>;
  completeEvent: (eventId: string, result: any, notes?: string) => Promise<boolean>;
  cancelEvent: (eventId: string, reason: string) => Promise<boolean>;
  
  // Bulk operations
  logMultipleEvents: (events: Omit<ReproEvent, 'id' | 'timestamp' | 'userId'>[]) => Promise<string[]>;
  completeMultipleEvents: (eventIds: string[], results: any[]) => Promise<boolean[]>;
  
  // Queries
  getEventsByAnimal: (animalId: string) => ReproEvent[];
  getEventsByType: (type: ReproEvent['type']) => ReproEvent[];
  getEventsInDateRange: (startDate: string, endDate: string) => ReproEvent[];
  getRecentEvents: (limit?: number) => ReproEvent[];
  
  // Analytics
  getEventStatistics: () => {
    totalEvents: number;
    eventsByType: Record<string, number>;
    successRate: number;
    averageDuration: number;
    recentTrends: {
      period: string;
      count: number;
      change: number;
    }[];
  };
  
  // Sync and persistence
  syncEvents: () => Promise<void>;
  exportEvents: (format: 'json' | 'csv' | 'xlsx') => Promise<string>;
  importEvents: (data: any[], format: 'json' | 'csv') => Promise<number>;
  
  // Real-time subscriptions
  subscribeToAnimalEvents: (animalId: string, callback: (event: ReproEvent) => void) => () => void;
  subscribeToEventUpdates: (callback: (log: EventLogEntry) => void) => () => void;
}

interface UseReproEventLoggerOptions {
  animalId?: string;
  autoSync?: boolean;
  syncInterval?: number; // in milliseconds
  enableRealTimeUpdates?: boolean;
  enableNotifications?: boolean;
  maxCacheSize?: number;
  persistToLocalStorage?: boolean;
}

export const useReproEventLogger = (
  options: UseReproEventLoggerOptions = {}
): UseReproEventLoggerReturn => {
  const {
    animalId,
    autoSync = true,
    syncInterval = 30000, // 30 seconds
    enableRealTimeUpdates = true,
    enableNotifications = true,
    maxCacheSize = 1000,
    persistToLocalStorage = true
  } = options;

  const [events, setEvents] = useState<ReproEvent[]>([]);
  const [eventLog, setEventLog] = useState<EventLogEntry[]>([]);
  const [isLogging, setIsLogging] = useState(false);
  const [pendingEvents, setPendingEvents] = useState<ReproEvent[]>([]);
  
  const syncIntervalRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const subscriptionsRef = useRef<Map<string, Set<Function>>>(new Map());
  const currentUserRef = useRef<string>('current_user'); // In real app, get from auth context

  // Load initial data
  useEffect(() => {
    loadInitialData();
    
    if (autoSync) {
      startAutoSync();
    }
    
    return () => {
      if (syncIntervalRef.current) {
        clearInterval(syncIntervalRef.current);
      }
    };
  }, [autoSync, syncInterval]);

  // Filter events by animal if specified
  useEffect(() => {
    if (animalId) {
      loadAnimalEvents(animalId);
    }
  }, [animalId]);

  // Persist to localStorage
  useEffect(() => {
    if (persistToLocalStorage && events.length > 0) {
      localStorage.setItem('reproEvents', JSON.stringify(events));
    }
  }, [events, persistToLocalStorage]);

  useEffect(() => {
    if (persistToLocalStorage && eventLog.length > 0) {
      localStorage.setItem('reproEventLog', JSON.stringify(eventLog));
    }
  }, [eventLog, persistToLocalStorage]);

  const loadInitialData = async () => {
    try {
      // Load from localStorage first
      if (persistToLocalStorage) {
        const storedEvents = localStorage.getItem('reproEvents');
        const storedLog = localStorage.getItem('reproEventLog');
        
        if (storedEvents) {
          setEvents(JSON.parse(storedEvents));
        }
        
        if (storedLog) {
          setEventLog(JSON.parse(storedLog));
        }
      }
      
      // Then sync with server if auto-sync is enabled
      if (autoSync) {
        await syncEvents();
      }
    } catch (error) {
      console.error('Failed to load initial data:', error);
    }
  };

  const loadAnimalEvents = async (animalId: string) => {
    try {
      // In real implementation, this would be an API call
      const animalEvents = events.filter(event => event.animalId === animalId);
      setEvents(animalEvents);
    } catch (error) {
      console.error('Failed to load animal events:', error);
    }
  };

  const startAutoSync = () => {
    if (syncIntervalRef.current) {
      clearInterval(syncIntervalRef.current);
    }
    
    syncIntervalRef.current = setInterval(() => {
      syncEvents();
    }, syncInterval);
  };

  const generateEventId = (): string => {
    return `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  };

  const generateLogId = (): string => {
    return `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  };

  const createLogEntry = (
    event: ReproEvent,
    action: EventLogEntry['action'],
    changes?: EventLogEntry['changes'],
    reason?: string
  ): EventLogEntry => {
    return {
      id: generateLogId(),
      event,
      action,
      timestamp: new Date().toISOString(),
      userId: currentUserRef.current,
      changes,
      reason
    };
  };

  const notifySubscribers = (eventOrLog: ReproEvent | EventLogEntry, type: 'event' | 'log') => {
    if (type === 'event') {
      const event = eventOrLog as ReproEvent;
      const animalSubscribers = subscriptionsRef.current.get(`animal_${event.animalId}`);
      if (animalSubscribers) {
        animalSubscribers.forEach(callback => {
          try {
            callback(event);
          } catch (error) {
            console.error('Error in event subscriber callback:', error);
          }
        });
      }
    } else {
      const log = eventOrLog as EventLogEntry;
      const logSubscribers = subscriptionsRef.current.get('event_updates');
      if (logSubscribers) {
        logSubscribers.forEach(callback => {
          try {
            callback(log);
          } catch (error) {
            console.error('Error in log subscriber callback:', error);
          }
        });
      }
    }
  };

  const logEvent = useCallback(async (
    eventData: Omit<ReproEvent, 'id' | 'timestamp' | 'userId'>
  ): Promise<string> => {
    setIsLogging(true);
    
    try {
      const event: ReproEvent = {
        ...eventData,
        id: generateEventId(),
        timestamp: new Date().toISOString(),
        userId: currentUserRef.current
      };

      // Add to events
      setEvents(prev => [event, ...prev].slice(0, maxCacheSize));
      
      // Create log entry
      const logEntry = createLogEntry(event, 'created');
      setEventLog(prev => [logEntry, ...prev].slice(0, maxCacheSize));
      
      // Add to pending sync if auto-sync is disabled
      if (!autoSync) {
        setPendingEvents(prev => [...prev, event]);
      }
      
      // Show notification
      if (enableNotifications) {
        centralizedNotificationService.reproduction.procedureComplete(
          event.animalId,
          event.details.procedure || event.type
        );
      }
      
      // Notify subscribers
      notifySubscribers(event, 'event');
      notifySubscribers(logEntry, 'log');
      
      return event.id;
    } catch (error) {
      console.error('Failed to log event:', error);
      
      if (enableNotifications) {
        centralizedNotificationService.error(
          'Event Logging Failed',
          'Failed to record reproductive event. Please try again.'
        );
      }
      
      throw error;
    } finally {
      setIsLogging(false);
    }
  }, [autoSync, enableNotifications, maxCacheSize]);

  const updateEvent = useCallback(async (
    eventId: string,
    updates: Partial<ReproEvent>,
    reason?: string
  ): Promise<boolean> => {
    try {
      setEvents(prev => {
        const eventIndex = prev.findIndex(e => e.id === eventId);
        if (eventIndex === -1) return prev;
        
        const oldEvent = prev[eventIndex];
        const updatedEvent = { ...oldEvent, ...updates };
        
        // Track changes
        const changes: EventLogEntry['changes'] = [];
        Object.keys(updates).forEach(key => {
          const oldValue = (oldEvent as any)[key];
          const newValue = (updates as any)[key];
          if (oldValue !== newValue) {
            changes.push({ field: key, oldValue, newValue });
          }
        });
        
        // Create log entry
        const logEntry = createLogEntry(updatedEvent, 'updated', changes, reason);
        setEventLog(logPrev => [logEntry, ...logPrev].slice(0, maxCacheSize));
        
        // Notify subscribers
        notifySubscribers(updatedEvent, 'event');
        notifySubscribers(logEntry, 'log');
        
        const newEvents = [...prev];
        newEvents[eventIndex] = updatedEvent;
        return newEvents;
      });
      
      return true;
    } catch (error) {
      console.error('Failed to update event:', error);
      return false;
    }
  }, [maxCacheSize]);

  const deleteEvent = useCallback(async (eventId: string, reason?: string): Promise<boolean> => {
    try {
      const eventToDelete = events.find(e => e.id === eventId);
      if (!eventToDelete) return false;
      
      setEvents(prev => prev.filter(e => e.id !== eventId));
      
      // Create log entry
      const logEntry = createLogEntry(eventToDelete, 'deleted', undefined, reason);
      setEventLog(prev => [logEntry, ...prev].slice(0, maxCacheSize));
      
      // Notify subscribers
      notifySubscribers(logEntry, 'log');
      
      return true;
    } catch (error) {
      console.error('Failed to delete event:', error);
      return false;
    }
  }, [events, maxCacheSize]);

  const completeEvent = useCallback(async (
    eventId: string,
    result: any,
    notes?: string
  ): Promise<boolean> => {
    const updates: Partial<ReproEvent> = {
      status: 'completed',
      details: {
        ...events.find(e => e.id === eventId)?.details,
        result: typeof result === 'string' ? result : JSON.stringify(result),
        notes: notes || events.find(e => e.id === eventId)?.details?.notes
      }
    };
    
    return updateEvent(eventId, updates, 'Event completed');
  }, [events, updateEvent]);

  const cancelEvent = useCallback(async (eventId: string, reason: string): Promise<boolean> => {
    const updates: Partial<ReproEvent> = {
      status: 'cancelled'
    };
    
    return updateEvent(eventId, updates, reason);
  }, [updateEvent]);

  const logMultipleEvents = useCallback(async (
    eventsData: Omit<ReproEvent, 'id' | 'timestamp' | 'userId'>[]
  ): Promise<string[]> => {
    const eventIds: string[] = [];
    
    for (const eventData of eventsData) {
      try {
        const eventId = await logEvent(eventData);
        eventIds.push(eventId);
      } catch (error) {
        console.error('Failed to log event in batch:', error);
      }
    }
    
    return eventIds;
  }, [logEvent]);

  const completeMultipleEvents = useCallback(async (
    eventIds: string[],
    results: any[]
  ): Promise<boolean[]> => {
    const completionResults: boolean[] = [];
    
    for (let i = 0; i < eventIds.length; i++) {
      try {
        const success = await completeEvent(eventIds[i], results[i]);
        completionResults.push(success);
      } catch (error) {
        console.error('Failed to complete event in batch:', error);
        completionResults.push(false);
      }
    }
    
    return completionResults;
  }, [completeEvent]);

  // Query functions
  const getEventsByAnimal = useCallback((animalId: string): ReproEvent[] => {
    return events.filter(event => event.animalId === animalId);
  }, [events]);

  const getEventsByType = useCallback((type: ReproEvent['type']): ReproEvent[] => {
    return events.filter(event => event.type === type);
  }, [events]);

  const getEventsInDateRange = useCallback((startDate: string, endDate: string): ReproEvent[] => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    return events.filter(event => {
      const eventDate = new Date(event.timestamp);
      return eventDate >= start && eventDate <= end;
    });
  }, [events]);

  const getRecentEvents = useCallback((limit: number = 10): ReproEvent[] => {
    return events
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit);
  }, [events]);

  // Analytics
  const getEventStatistics = useCallback(() => {
    const totalEvents = events.length;
    
    const eventsByType = events.reduce((acc, event) => {
      acc[event.type] = (acc[event.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const completedEvents = events.filter(e => e.status === 'completed');
    const successfulEvents = completedEvents.filter(e => 
      e.details.outcome === 'success' || e.details.result?.toLowerCase().includes('success')
    );
    const successRate = completedEvents.length > 0 ? successfulEvents.length / completedEvents.length : 0;
    
    const eventsWithDuration = events.filter(e => e.details.duration);
    const averageDuration = eventsWithDuration.length > 0 
      ? eventsWithDuration.reduce((sum, e) => sum + (e.details.duration || 0), 0) / eventsWithDuration.length 
      : 0;
    
    // Calculate recent trends (last 7 days vs previous 7 days)
    const now = new Date();
    const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const previous7Days = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    
    const recentCount = events.filter(e => new Date(e.timestamp) >= last7Days).length;
    const previousCount = events.filter(e => {
      const date = new Date(e.timestamp);
      return date >= previous7Days && date < last7Days;
    }).length;
    
    const change = previousCount > 0 ? ((recentCount - previousCount) / previousCount) * 100 : 0;
    
    return {
      totalEvents,
      eventsByType,
      successRate,
      averageDuration,
      recentTrends: [
        {
          period: 'Last 7 days',
          count: recentCount,
          change
        }
      ]
    };
  }, [events]);

  // Sync and persistence
  const syncEvents = useCallback(async (): Promise<void> => {
    try {
      // In real implementation, this would sync with the server
      // For now, just simulate the sync
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Clear pending events after successful sync
      setPendingEvents([]);
    } catch (error) {
      console.error('Failed to sync events:', error);
      throw error;
    }
  }, []);

  const exportEvents = useCallback(async (format: 'json' | 'csv' | 'xlsx'): Promise<string> => {
    try {
      if (format === 'json') {
        return JSON.stringify(events, null, 2);
      } else if (format === 'csv') {
        const headers = ['ID', 'Animal ID', 'Type', 'Timestamp', 'Status', 'Procedure', 'Result', 'Notes'];
        const rows = events.map(event => [
          event.id,
          event.animalId,
          event.type,
          event.timestamp,
          event.status,
          event.details.procedure || '',
          event.details.result || '',
          event.details.notes || ''
        ]);
        
        return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
      }
      
      throw new Error(`Export format ${format} not yet implemented`);
    } catch (error) {
      console.error('Failed to export events:', error);
      throw error;
    }
  }, [events]);

  const importEvents = useCallback(async (data: any[], format: 'json' | 'csv'): Promise<number> => {
    try {
      let importedCount = 0;
      
      if (format === 'json') {
        for (const eventData of data) {
          if (eventData.animalId && eventData.type) {
            await logEvent(eventData);
            importedCount++;
          }
        }
      }
      
      return importedCount;
    } catch (error) {
      console.error('Failed to import events:', error);
      throw error;
    }
  }, [logEvent]);

  // Subscription functions
  const subscribeToAnimalEvents = useCallback((
    animalId: string,
    callback: (event: ReproEvent) => void
  ): (() => void) => {
    const key = `animal_${animalId}`;
    
    if (!subscriptionsRef.current.has(key)) {
      subscriptionsRef.current.set(key, new Set());
    }
    
    subscriptionsRef.current.get(key)!.add(callback);
    
    // Return unsubscribe function
    return () => {
      const subscribers = subscriptionsRef.current.get(key);
      if (subscribers) {
        subscribers.delete(callback);
        if (subscribers.size === 0) {
          subscriptionsRef.current.delete(key);
        }
      }
    };
  }, []);

  const subscribeToEventUpdates = useCallback((
    callback: (log: EventLogEntry) => void
  ): (() => void) => {
    const key = 'event_updates';
    
    if (!subscriptionsRef.current.has(key)) {
      subscriptionsRef.current.set(key, new Set());
    }
    
    subscriptionsRef.current.get(key)!.add(callback);
    
    // Return unsubscribe function
    return () => {
      const subscribers = subscriptionsRef.current.get(key);
      if (subscribers) {
        subscribers.delete(callback);
        if (subscribers.size === 0) {
          subscriptionsRef.current.delete(key);
        }
      }
    };
  }, []);

  return {
    // State
    events,
    eventLog,
    isLogging,
    pendingEvents,
    
    // Actions
    logEvent,
    updateEvent,
    deleteEvent,
    completeEvent,
    cancelEvent,
    
    // Bulk operations
    logMultipleEvents,
    completeMultipleEvents,
    
    // Queries
    getEventsByAnimal,
    getEventsByType,
    getEventsInDateRange,
    getRecentEvents,
    
    // Analytics
    getEventStatistics,
    
    // Sync and persistence
    syncEvents,
    exportEvents,
    importEvents,
    
    // Real-time subscriptions
    subscribeToAnimalEvents,
    subscribeToEventUpdates
  };
}; 
