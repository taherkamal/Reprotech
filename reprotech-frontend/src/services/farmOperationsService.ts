// Farm Operations Service
// Comprehensive service for farm management, fattening, milking, and animal assignments

import { 
  Farm, 
  FarmType, 
  FarmStatus,
  AnimalAssignment,
  AssignmentStatus,
  FarmDashboard,
  FarmAlert,
  Facility,
  StaffMember,
  Equipment,
  MaintenanceRecord,
  VetVisit,
  FarmKPI,
  FarmTrend,
  WeatherInfo
} from '../shared/types/farmOperations';

// Mock data generation utilities
const generateFarmId = () => `FARM-${new Date().getFullYear()}-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;
const generateAssignmentId = () => `ASSIGN-${new Date().getFullYear()}-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;

// Mock weather data
const mockWeatherData: WeatherInfo = {
  current: {
    temperature: 35,
    humidity: 45,
    windSpeed: 12,
    conditions: 'Partly Cloudy'
  },
  forecast: [
    {
      date: new Date(),
      tempMin: 28,
      tempMax: 38,
      humidity: 40,
      precipitation: 0,
      conditions: 'Sunny'
    },
    {
      date: new Date(Date.now() + 86400000),
      tempMin: 29,
      tempMax: 37,
      humidity: 42,
      precipitation: 0,
      conditions: 'Partly Cloudy'
    }
  ],
  alerts: []
};

// Mock farms data
const mockFarms: Farm[] = [
  {
    id: '1',
    farmId: 'FARM-2024-0001',
    name: 'Green Valley Dairy Farm',
    nameAr: 'مزرعة الوادي الأخضر للألبان',
    type: 'DAIRY',
    status: 'ACTIVE',
    location: {
      address: '123 Farm Road, Riyadh',
      addressAr: '123 طريق المزرعة، الرياض',
      city: 'Riyadh',
      region: 'Central',
      country: 'Saudi Arabia',
      coordinates: {
        latitude: 24.7136,
        longitude: 46.6753
      },
      timezone: 'Asia/Riyadh',
      climate: 'ARID',
      elevation: 600,
      totalArea: 250,
      usableArea: 220
    },
    infrastructure: {
      facilities: [
        {
          id: 'F001',
          name: 'Main Dairy Barn',
          type: 'BARN',
          capacity: 500,
          currentOccupancy: 425,
          status: 'OPERATIONAL',
          dimensions: {
            length: 100,
            width: 50,
            height: 8,
            unit: 'METERS'
          },
          features: ['Automated Feeding', 'Climate Control', 'Milking Parlor'],
          maintenanceSchedule: {
            frequency: 'MONTHLY',
            lastMaintenance: new Date('2024-01-15'),
            nextScheduled: new Date('2024-02-15'),
            tasks: []
          },
          location: {
            zone: 'Zone A',
            gpsCoordinates: {
              latitude: 24.7140,
              longitude: 46.6755
            }
          }
        }
      ],
      equipment: [],
      utilities: {
        electricity: {
          provider: 'Saudi Electric Company',
          capacity: 500,
          backupGenerator: true,
          solarPanels: {
            capacity: 100,
            batteryStorage: 200
          }
        },
        water: {
          sources: [
            {
              type: 'WELL',
              capacity: 50000,
              quality: 'GOOD',
              treatmentRequired: true
            }
          ],
          storageCapacity: 100000,
          dailyConsumption: 30000,
          treatmentSystem: true
        },
        waste: {
          managementSystem: 'Biogas Digester',
          biogasPlant: true,
          compostingFacility: true,
          wasteWaterTreatment: true
        }
      },
      storage: {
        feed: {
          silos: 4,
          totalCapacity: 1000,
          currentStock: 750
        },
        milk: {
          tanks: 2,
          totalCapacity: 20000,
          coolingSystem: 'Direct Expansion'
        },
        equipment: {
          warehouses: 1,
          area: 500
        }
      },
      biosecurity: {
        level: 'HIGH',
        protocols: ['Entry Disinfection', 'Quarantine Protocol', 'Visitor Management'],
        accessControl: true,
        disinfectionStations: 4,
        quarantineCapacity: 20,
        lastInspection: new Date('2024-01-10'),
        certifications: ['ISO 22000', 'HACCP']
      }
    },
    managementInfo: {
      manager: {
        id: 'M001',
        name: 'Ahmed Al-Rashid',
        contact: {
          phone: '+966501234567',
          email: 'ahmed@greenvallyfarm.sa'
        },
        qualifications: ['BSc Animal Science', 'MSc Farm Management'],
        experienceYears: 15
      },
      staff: [],
      veterinarian: {
        id: 'V001',
        name: 'Dr. Fatima Hassan',
        licenseNumber: 'VET-SA-2024-001',
        contact: {
          phone: '+966507654321',
          email: 'dr.fatima@vetcare.sa'
        },
        visitSchedule: 'Weekly'
      },
      consultants: []
    },
    operations: {
      animalCapacity: {
        total: 600,
        byCategory: {
          'Milking Cows': 400,
          'Dry Cows': 100,
          'Heifers': 80,
          'Calves': 20
        }
      },
      currentAnimals: {
        total: 525,
        byCategory: {
          'Milking Cows': 350,
          'Dry Cows': 85,
          'Heifers': 70,
          'Calves': 20
        },
        byStatus: {
          'Healthy': 500,
          'Under Treatment': 20,
          'Quarantine': 5
        }
      },
      production: {
        type: 'MILK',
        dailyMilkProduction: 8750,
        monthlyMeatProduction: 0,
        annualBreedingTarget: 0
      },
      feeding: {
        system: 'TMR',
        feedTypes: [],
        dailyFeedConsumption: 15750,
        feedEfficiency: 1.8
      },
      health: {
        vaccinationProgram: {
          vaccines: [],
          schedule: 'QUARTERLY',
          compliance: 98,
          nextScheduledDate: new Date('2024-03-01')
        },
        diseasePrevalence: [],
        mortalityRate: 0.5,
        veterinaryVisits: []
      },
      reproduction: {
        breedingProgram: 'AI',
        pregnancyRate: 85,
        calvingInterval: 385,
        fertilityRate: 92
      }
    },
    financials: {
      revenue: {
        monthly: 1250000,
        annual: 15000000,
        sources: [
          {
            type: 'MILK',
            amount: 14000000,
            percentage: 93.3,
            trend: 'STABLE'
          },
          {
            type: 'MANURE',
            amount: 1000000,
            percentage: 6.7,
            trend: 'INCREASING'
          }
        ]
      },
      expenses: {
        monthly: 875000,
        annual: 10500000,
        categories: [
          {
            category: 'FEED',
            amount: 5250000,
            percentage: 50,
            trend: 'INCREASING'
          },
          {
            category: 'LABOR',
            amount: 2625000,
            percentage: 25,
            trend: 'STABLE'
          }
        ]
      },
      profitability: {
        grossMargin: 35,
        netMargin: 28.5,
        roi: 42.8
      },
      assets: {
        land: 25000000,
        buildings: 15000000,
        equipment: 8000000,
        livestock: 12000000,
        total: 60000000
      },
      budget: {
        annual: 11000000,
        utilized: 87.5,
        projectedEndYear: 10800000
      }
    },
    compliance: {
      licenses: [],
      certifications: [],
      inspections: [],
      environmentalCompliance: {
        wasteManagementPlan: true,
        emissionsMonitoring: true,
        waterUsagePermit: true,
        environmentalImpactAssessment: true,
        lastAudit: new Date('2024-01-05'),
        complianceScore: 95
      },
      animalWelfare: {
        standards: ['EU Animal Welfare', 'Global GAP'],
        spacingRequirements: 'COMPLIANT',
        housingConditions: 'EXCELLENT',
        feedingProtocols: true,
        healthProtocols: true,
        lastAssessment: new Date('2024-01-08'),
        score: 98
      }
    },
    analytics: {
      kpis: [],
      trends: [],
      benchmarks: [],
      predictions: [],
      alerts: []
    },
    createdAt: new Date('2023-01-01'),
    updatedAt: new Date('2024-01-20'),
    createdBy: 'admin',
    lastModifiedBy: 'admin'
  }
];

// Mock animal assignments
const mockAssignments: AnimalAssignment[] = [
  {
    id: '1',
    assignmentId: 'ASSIGN-2024-0001',
    animalId: 'ANI001',
    animalInternalNumber: 'RT-D-2024-001',
    animalName: 'Bella',
    species: 'BOVINE',
    breed: 'Holstein',
    farmId: 'FARM-2024-0001',
    farmName: 'Green Valley Dairy Farm',
    facilityId: 'F001',
    facilityName: 'Main Dairy Barn',
    facilityType: 'BARN',
    pen: 'A-12',
    position: 'Stall 5',
    group: 'High Producers',
    zone: 'Zone A',
    assignmentType: 'PERMANENT',
    purpose: 'PRODUCTION',
    status: 'ACTIVE',
    priority: 'HIGH',
    assignedDate: new Date('2024-01-01'),
    primaryCaretaker: 'John Smith',
    specialCare: [],
    movementRestrictions: [],
    previousAssignments: [],
    transferHistory: [],
    documents: [],
    createdBy: 'admin',
    createdAt: new Date('2024-01-01'),
    lastModifiedBy: 'admin',
    lastModifiedAt: new Date('2024-01-01')
  }
];

class FarmOperationsService {
  // Farm Management
  async getFarms(filters?: {
    type?: FarmType;
    status?: FarmStatus;
    region?: string;
    search?: string;
  }): Promise<{ success: boolean; data: Farm[]; total: number }> {
    try {
      let filteredFarms = [...mockFarms];

      if (filters) {
        if (filters.type) {
          filteredFarms = filteredFarms.filter(f => f.type === filters.type);
        }
        if (filters.status) {
          filteredFarms = filteredFarms.filter(f => f.status === filters.status);
        }
        if (filters.region) {
          filteredFarms = filteredFarms.filter(f => 
            f.location.region.toLowerCase().includes(filters.region.toLowerCase())
          );
        }
        if (filters.search) {
          const search = filters.search.toLowerCase();
          filteredFarms = filteredFarms.filter(f => 
            f.name.toLowerCase().includes(search) ||
            f.farmId.toLowerCase().includes(search) ||
            f.location.city.toLowerCase().includes(search)
          );
        }
      }

      return {
        success: true,
        data: filteredFarms,
        total: filteredFarms.length
      };
    } catch (error) {
      console.error('Error fetching farms:', error);
      return { success: false, data: [], total: 0 };
    }
  }

  async getFarmById(id: string): Promise<{ success: boolean; data: Farm | null }> {
    try {
      const farm = mockFarms.find(f => f.id === id || f.farmId === id);
      return {
        success: true,
        data: farm || null
      };
    } catch (error) {
      console.error('Error fetching farm:', error);
      return { success: false, data: null };
    }
  }

  async createFarm(farmData: Partial<Farm>): Promise<{ success: boolean; data: Farm | null }> {
    try {
      const newFarm: Farm = {
        ...farmData as Farm,
        id: Date.now().toString(),
        farmId: generateFarmId(),
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 'current-user',
        lastModifiedBy: 'current-user'
      };

      mockFarms.push(newFarm);
      return { success: true, data: newFarm };
    } catch (error) {
      console.error('Error creating farm:', error);
      return { success: false, data: null };
    }
  }

  async updateFarm(id: string, updates: Partial<Farm>): Promise<{ success: boolean; data: Farm | null }> {
    try {
      const index = mockFarms.findIndex(f => f.id === id || f.farmId === id);
      if (index === -1) {
        return { success: false, data: null };
      }

      mockFarms[index] = {
        ...mockFarms[index],
        ...updates,
        updatedAt: new Date(),
        lastModifiedBy: 'current-user'
      };

      return { success: true, data: mockFarms[index] };
    } catch (error) {
      console.error('Error updating farm:', error);
      return { success: false, data: null };
    }
  }

  async deleteFarm(id: string): Promise<{ success: boolean }> {
    try {
      const index = mockFarms.findIndex(f => f.id === id || f.farmId === id);
      if (index === -1) {
        return { success: false };
      }

      mockFarms.splice(index, 1);
      return { success: true };
    } catch (error) {
      console.error('Error deleting farm:', error);
      return { success: false };
    }
  }

  // Animal Assignments
  async getAssignments(filters?: {
    farmId?: string;
    animalId?: string;
    status?: AssignmentStatus;
    search?: string;
  }): Promise<{ success: boolean; data: AnimalAssignment[]; total: number }> {
    try {
      let filteredAssignments = [...mockAssignments];

      if (filters) {
        if (filters.farmId) {
          filteredAssignments = filteredAssignments.filter(a => a.farmId === filters.farmId);
        }
        if (filters.animalId) {
          filteredAssignments = filteredAssignments.filter(a => a.animalId === filters.animalId);
        }
        if (filters.status) {
          filteredAssignments = filteredAssignments.filter(a => a.status === filters.status);
        }
        if (filters.search) {
          const search = filters.search.toLowerCase();
          filteredAssignments = filteredAssignments.filter(a => 
            a.animalName.toLowerCase().includes(search) ||
            a.animalInternalNumber.toLowerCase().includes(search) ||
            a.assignmentId.toLowerCase().includes(search)
          );
        }
      }

      return {
        success: true,
        data: filteredAssignments,
        total: filteredAssignments.length
      };
    } catch (error) {
      console.error('Error fetching assignments:', error);
      return { success: false, data: [], total: 0 };
    }
  }

  async createAssignment(assignmentData: Partial<AnimalAssignment>): Promise<{ success: boolean; data: AnimalAssignment | null }> {
    try {
      const newAssignment: AnimalAssignment = {
        ...assignmentData as AnimalAssignment,
        id: Date.now().toString(),
        assignmentId: generateAssignmentId(),
        createdAt: new Date(),
        lastModifiedAt: new Date(),
        createdBy: 'current-user',
        lastModifiedBy: 'current-user'
      };

      mockAssignments.push(newAssignment);
      return { success: true, data: newAssignment };
    } catch (error) {
      console.error('Error creating assignment:', error);
      return { success: false, data: null };
    }
  }

  // Dashboard and Analytics
  async getFarmDashboard(): Promise<{ success: boolean; data: FarmDashboard | null }> {
    try {
      const dashboard: FarmDashboard = {
        overview: {
          totalFarms: mockFarms.length,
          activeFarms: mockFarms.filter(f => f.status === 'ACTIVE').length,
          totalAnimals: mockFarms.reduce((sum, f) => sum + f.operations.currentAnimals.total, 0),
          totalStaff: 125,
          totalCapacity: mockFarms.reduce((sum, f) => sum + f.operations.animalCapacity.total, 0),
          utilizationRate: 87.5,
          overallHealth: 'EXCELLENT'
        },
        realTimeMetrics: {
          temperature: {
            average: 32,
            min: 28,
            max: 36,
            alerts: 0
          },
          humidity: {
            average: 45,
            optimal: true
          },
          feedConsumption: {
            today: 15750,
            trend: 'NORMAL'
          },
          waterConsumption: {
            today: 30000,
            trend: 'NORMAL'
          },
          milkProduction: {
            today: 8750,
            quality: 'A',
            temperature: 4
          }
        },
        alerts: [],
        activities: [],
        weather: mockWeatherData
      };

      return { success: true, data: dashboard };
    } catch (error) {
      console.error('Error fetching dashboard:', error);
      return { success: false, data: null };
    }
  }

  // Facility Management
  async getFacilities(farmId: string): Promise<{ success: boolean; data: Facility[] }> {
    try {
      const farm = mockFarms.find(f => f.id === farmId || f.farmId === farmId);
      if (!farm) {
        return { success: false, data: [] };
      }

      return { success: true, data: farm.infrastructure.facilities };
    } catch (error) {
      console.error('Error fetching facilities:', error);
      return { success: false, data: [] };
    }
  }

  // Staff Management
  async getStaff(farmId: string): Promise<{ success: boolean; data: StaffMember[] }> {
    try {
      const farm = mockFarms.find(f => f.id === farmId || f.farmId === farmId);
      if (!farm) {
        return { success: false, data: [] };
      }

      return { success: true, data: farm.managementInfo.staff };
    } catch (error) {
      console.error('Error fetching staff:', error);
      return { success: false, data: [] };
    }
  }

  // Analytics
  async getFarmAnalytics(farmId: string, period: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY'): Promise<{ 
    success: boolean; 
    data: {
      kpis: FarmKPI[];
      trends: FarmTrend[];
    } | null 
  }> {
    try {
      const farm = mockFarms.find(f => f.id === farmId || f.farmId === farmId);
      if (!farm) {
        return { success: false, data: null };
      }

      // Generate mock analytics data
      const kpis: FarmKPI[] = [
        {
          metric: 'Milk Production',
          value: 8750,
          unit: 'liters/day',
          target: 8500,
          status: 'ABOVE_TARGET',
          trend: 'IMPROVING'
        },
        {
          metric: 'Feed Efficiency',
          value: 1.8,
          unit: 'kg milk/kg feed',
          target: 1.7,
          status: 'ABOVE_TARGET',
          trend: 'STABLE'
        },
        {
          metric: 'Animal Health',
          value: 95.2,
          unit: '%',
          target: 95,
          status: 'ON_TARGET',
          trend: 'STABLE'
        }
      ];

      const trends: FarmTrend[] = [
        {
          metric: 'Daily Milk Production',
          period: period,
          data: Array.from({ length: 7 }, (_, i) => ({
            date: new Date(Date.now() - i * 86400000),
            value: 8500 + Math.random() * 500
          }))
        }
      ];

      return { success: true, data: { kpis, trends } };
    } catch (error) {
      console.error('Error fetching analytics:', error);
      return { success: false, data: null };
    }
  }

  // Weather Service
  async getWeather(farmId: string): Promise<{ success: boolean; data: WeatherInfo | null }> {
    try {
      return { success: true, data: mockWeatherData };
    } catch (error) {
      console.error('Error fetching weather:', error);
      return { success: false, data: null };
    }
  }
}

export const farmOperationsService = new FarmOperationsService(); 