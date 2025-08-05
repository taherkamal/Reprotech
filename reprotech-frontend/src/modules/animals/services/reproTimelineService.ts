// Simplified Animal Timeline Service
// Only tracks animal management activities (create, update, delete)

import apiClient from '@/services/api';

// Simple event types for animal management only
export type AnimalEventType = 'Animal_Created' | 'Animal_Updated' | 'Animal_Deleted';

// Simplified event interface
export interface AnimalEvent {
  id: string;
  type: AnimalEventType;
  title: string;
  description: string;
  date: string;
  status: 'completed' | 'pending' | 'failed';
  performer: string;
  animalId: string;
  metadata: {
    animalID?: string;
    internalNumber?: string;
    species?: string;
    sex?: string;
    breed?: string;
    name?: string;
    changes?: string[];
  };
}

// Simple filter interface
export interface AnimalTimelineFilter {
  eventType?: AnimalEventType | 'all';
  dateRange?: {
    start: string;
    end: string;
  };
  performer?: string;
}

// Simple options interface
export interface AnimalTimelineOptions {
  limit?: number;
  offset?: number;
}

// Simple stats interface
export interface AnimalTimelineStats {
  totalEvents: number;
  byType: Record<AnimalEventType, number>;
  byPerformer: Record<string, number>;
  dateRange: {
    earliest: string;
    latest: string;
  };
}

// Simplified Animal Timeline Service
class SimpleAnimalTimelineService {
  // Fetch animal events by animal ID
  async fetchAnimalEventsByAnimalId(
    animalId: string,
    options: AnimalTimelineOptions = {}
  ): Promise<AnimalEvent[]> {
    try {
      const response = await apiClient.get(`/api/animals/${animalId}`);
      if (!response.data) return [];
      
      const animal = response.data;
      const events: AnimalEvent[] = [];
      
      // Animal creation event
      events.push({
        id: `animal-created-${animalId}`,
        type: 'Animal_Created',
        title: 'Animal Created',
        description: `Animal ${animal.name || animal.animalID || animal.internalNumber} was added to the system`,
        date: animal.createdAt,
        status: 'completed',
        performer: 'System',
        animalId: animalId,
        metadata: {
          animalID: animal.animalID,
          internalNumber: animal.internalNumber,
          species: animal.species,
          sex: animal.sex,
          breed: animal.breed,
          name: animal.name
        }
      });
      
      // Animal update event (if updated)
      if (animal.updatedAt !== animal.createdAt) {
        events.push({
          id: `animal-updated-${animalId}`,
          type: 'Animal_Updated',
          title: 'Animal Information Updated',
          description: `Animal ${animal.name || animal.animalID || animal.internalNumber} information was modified`,
          date: animal.updatedAt,
          status: 'completed',
          performer: 'System',
          animalId: animalId,
          metadata: {
            animalID: animal.animalID,
            internalNumber: animal.internalNumber,
            species: animal.species,
            sex: animal.sex,
            breed: animal.breed,
            name: animal.name
          }
        });
      }
      
      return events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    } catch (error) {
      console.error('Error fetching animal events by animal ID:', error);
      return [];
    }
  }

  // Fetch animal events by internal number
  async fetchAnimalEventsByInternalNumber(
    internalNumber: string,
    options: AnimalTimelineOptions = {}
  ): Promise<AnimalEvent[]> {
    try {
      // First get the animal ID from internal number
      const animalResponse = await apiClient.get(`/api/animals/internal/${internalNumber}`);
      if (!animalResponse.data) {
        return [];
      }
      
      const animalId = animalResponse.data.id;
      return await this.fetchAnimalEventsByAnimalId(animalId, options);
    } catch (error) {
      console.error('Error fetching animal events by internal number:', error);
      return [];
    }
  }

  // Filter events based on criteria
  async filterAnimalEvents(
    internalNumber: string,
    filter: AnimalTimelineFilter,
    options: AnimalTimelineOptions = {}
  ): Promise<AnimalEvent[]> {
    const allEvents = await this.fetchAnimalEventsByInternalNumber(internalNumber, options);
    
    return allEvents.filter(event => {
      // Filter by event type
      if (filter.eventType && filter.eventType !== 'all' && event.type !== filter.eventType) {
        return false;
      }
      
      // Filter by date range
      if (filter.dateRange) {
        const eventDate = new Date(event.date);
        const startDate = new Date(filter.dateRange.start);
        const endDate = new Date(filter.dateRange.end);
        
        if (eventDate < startDate || eventDate > endDate) {
          return false;
        }
      }
      
      // Filter by performer
      if (filter.performer && !event.performer.toLowerCase().includes(filter.performer.toLowerCase())) {
        return false;
      }
      
      return true;
    });
  }

  // Get timeline statistics
  async getAnimalTimelineStats(internalNumber: string): Promise<AnimalTimelineStats> {
    const events = await this.fetchAnimalEventsByInternalNumber(internalNumber);
    
    const byType: Record<AnimalEventType, number> = {
      'Animal_Created': 0,
      'Animal_Updated': 0,
      'Animal_Deleted': 0
    };
    
    const byPerformer: Record<string, number> = {};
    let earliest = new Date().toISOString();
    let latest = new Date(0).toISOString();
    
    events.forEach(event => {
      byType[event.type]++;
      byPerformer[event.performer] = (byPerformer[event.performer] || 0) + 1;
      
      const eventDate = new Date(event.date);
      if (eventDate < new Date(earliest)) {
        earliest = event.date;
      }
      if (eventDate > new Date(latest)) {
        latest = event.date;
      }
    });
    
    return {
      totalEvents: events.length,
      byType,
      byPerformer,
      dateRange: {
        earliest,
        latest
      }
    };
  }

  // Get filter options
  async getFilterOptions(internalNumber: string): Promise<{
    performers: string[];
    eventTypes: AnimalEventType[];
    dateRange: { earliest: string; latest: string };
  }> {
    const events = await this.fetchAnimalEventsByInternalNumber(internalNumber);
    
    const performers = [...new Set(events.map(event => event.performer))];
    const eventTypes = [...new Set(events.map(event => event.type))] as AnimalEventType[];
    
    let earliest = new Date().toISOString();
    let latest = new Date(0).toISOString();
    
    events.forEach(event => {
      const eventDate = new Date(event.date);
      if (eventDate < new Date(earliest)) {
        earliest = event.date;
      }
      if (eventDate > new Date(latest)) {
        latest = event.date;
      }
    });
    
    return {
      performers,
      eventTypes,
      dateRange: {
        earliest,
        latest
      }
    };
  }
}

// Create and export service instance
const animalTimelineService = new SimpleAnimalTimelineService();

// Export the service and types
export { animalTimelineService as reproTimelineService };
export type { AnimalEvent as ReproEvent, AnimalTimelineFilter as ReproTimelineFilter, AnimalTimelineStats as ReproTimelineStats, AnimalTimelineOptions as ReproTimelineOptions };

// Helper function to get event icon
export const getEventIcon = (eventType: AnimalEventType): string => {
  const iconMap: Record<AnimalEventType, string> = {
    'Animal_Created': '🐄',
    'Animal_Updated': '✏️',
    'Animal_Deleted': '🗑️'
  };
  return iconMap[eventType] || '🐄';
};

// Helper function to get event color
export const getEventColor = (eventType: AnimalEventType): string => {
  const colorMap: Record<AnimalEventType, string> = {
    'Animal_Created': 'bg-green-100 text-green-800 border-green-200',
    'Animal_Updated': 'bg-blue-100 text-blue-800 border-blue-200',
    'Animal_Deleted': 'bg-red-100 text-red-800 border-red-200'
  };
  return colorMap[eventType] || 'bg-gray-100 text-gray-800 border-gray-200';
};

// Helper function to get status icon
export const getStatusIcon = (status: string): string => {
  const statusMap: Record<string, string> = {
    'completed': '✅',
    'pending': '⏳',
    'failed': '❌'
  };
  return statusMap[status] || '❓';
};

// Helper function to get status color
export const getStatusColor = (status: string): string => {
  const colorMap: Record<string, string> = {
    'completed': 'text-green-600',
    'pending': 'text-yellow-600',
    'failed': 'text-red-600'
  };
  return colorMap[status] || 'text-gray-600';
};

// Get last event for an animal
export const getAnimalLastEvent = async (animalId: string): Promise<AnimalEvent | null> => {
  try {
    const events = await animalTimelineService.fetchAnimalEventsByAnimalId(animalId);
    return events.length > 0 ? events[0] : null;
  } catch (error) {
    console.error('Error getting last event:', error);
    return null;
  }
}; 
