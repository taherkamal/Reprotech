import React, { useState, useEffect, useRef } from 'react';
import { Search, ChevronDown, X, FileText, DollarSign, Clock, Users } from 'lucide-react';

interface Service {
  id: string;
  name: string;
  code: string;
  category: 'Reproduction' | 'Finance' | 'CRM' | 'Laboratory' | 'Veterinary';
  description: string;
  price: number;
  duration: number; // in minutes
  currency: string;
  status: 'Active' | 'Inactive' | 'Deprecated';
  requirements?: string[];
  equipment?: string[];
}

interface ServiceSelectorProps {
  onSelect: (service: Service | null) => void;
  defaultValue?: Service;
  label?: string;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  className?: string;
  categoryFilter?: string;
  priceRange?: { min: number; max: number };
  showOnlyActive?: boolean;
  showPrice?: boolean;
  showDuration?: boolean;
}

const ServiceSelector: React.FC<ServiceSelectorProps> = ({
  onSelect,
  defaultValue,
  label = "Service",
  required = false,
  placeholder = "Search services...",
  disabled = false,
  error,
  className = "",
  categoryFilter,
  priceRange,
  showOnlyActive = true,
  showPrice = true,
  showDuration = true
}) => {
  const [selectedService, setSelectedService] = useState<Service | null>(defaultValue || null);
  const [searchTerm, setSearchTerm] = useState('');
  const [services, setServices] = useState<Service[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [cache, setCache] = useState<Map<string, Service[]>>(new Map());
  
  const searchRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | undefined>(undefined);

  // Mock service data - replace with actual API call
  const fetchServices = async (query: string): Promise<Service[]> => {
    // Check cache first
    const cacheKey = `${query}-${categoryFilter}-${priceRange?.min}-${priceRange?.max}-${showOnlyActive}`;
    if (cache.has(cacheKey)) {
      return cache.get(cacheKey)!;
    }

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const mockServices: Service[] = [
      { id: '1', name: 'Embryo Transfer', code: 'ET-001', category: 'Reproduction', description: 'Single embryo transfer procedure', price: 850, duration: 90, currency: 'SAR', status: 'Active', requirements: ['Recipient preparation', 'Quality embryo'], equipment: ['Ultrasound', 'ET catheter'] },
      { id: '2', name: 'IVF Procedure', code: 'IVF-001', category: 'Reproduction', description: 'In vitro fertilization complete cycle', price: 1200, duration: 180, currency: 'SAR', status: 'Active', requirements: ['Donor preparation', 'Laboratory setup'], equipment: ['Microscope', 'Incubator', 'Micromanipulator'] },
      { id: '3', name: 'Ultrasonography', code: 'US-001', category: 'Reproduction', description: 'Reproductive ultrasound examination', price: 300, duration: 45, currency: 'SAR', status: 'Active', requirements: ['Animal restraint'], equipment: ['Ultrasound machine', 'Probes'] },
      { id: '4', name: 'Superovulation', code: 'SOV-001', category: 'Reproduction', description: 'Hormone stimulation for multiple ovulation', price: 650, duration: 60, currency: 'SAR', status: 'Active', requirements: ['Hormone protocol', 'Monitoring'], equipment: ['Injections', 'Monitoring equipment'] },
      { id: '5', name: 'Semen Collection', code: 'SC-001', category: 'Reproduction', description: 'Semen collection and evaluation', price: 450, duration: 30, currency: 'SAR', status: 'Active', requirements: ['Male preparation'], equipment: ['AV', 'Collection equipment'] },
      { id: '6', name: 'CASA Analysis', code: 'CASA-001', category: 'Laboratory', description: 'Computer-assisted semen analysis', price: 200, duration: 20, currency: 'SAR', status: 'Active', requirements: ['Fresh semen sample'], equipment: ['CASA system', 'Microscope'] },
      { id: '7', name: 'Embryo Grading', code: 'EG-001', category: 'Laboratory', description: 'Morphological assessment of embryos', price: 150, duration: 15, currency: 'SAR', status: 'Active', requirements: ['Viable embryos'], equipment: ['Microscope', 'Grading system'] },
      { id: '8', name: 'Cryopreservation', code: 'CRYO-001', category: 'Laboratory', description: 'Freezing of genetic material', price: 350, duration: 40, currency: 'SAR', status: 'Active', requirements: ['Viable samples'], equipment: ['Freezer', 'Cryoprotectants'] },
      { id: '9', name: 'Consultation', code: 'CON-001', category: 'Veterinary', description: 'Veterinary consultation and advice', price: 250, duration: 30, currency: 'SAR', status: 'Active', requirements: ['Appointment'], equipment: [] },
      { id: '10', name: 'Health Check', code: 'HC-001', category: 'Veterinary', description: 'Comprehensive health examination', price: 400, duration: 45, currency: 'SAR', status: 'Active', requirements: ['Animal restraint'], equipment: ['Examination tools'] },
      { id: '11', name: 'Invoice Generation', code: 'INV-001', category: 'Finance', description: 'Generate customer invoice', price: 0, duration: 5, currency: 'SAR', status: 'Active', requirements: ['Service details'], equipment: [] },
      { id: '12', name: 'Payment Processing', code: 'PAY-001', category: 'Finance', description: 'Process customer payment', price: 0, duration: 10, currency: 'SAR', status: 'Active', requirements: ['Invoice'], equipment: ['Payment terminal'] },
      { id: '13', name: 'Customer Onboarding', code: 'CRM-001', category: 'CRM', description: 'New customer registration and setup', price: 0, duration: 30, currency: 'SAR', status: 'Active', requirements: ['Customer information'], equipment: [] },
      { id: '14', name: 'Follow-up Visit', code: 'CRM-002', category: 'CRM', description: 'Customer follow-up and support', price: 150, duration: 20, currency: 'SAR', status: 'Active', requirements: ['Previous service'], equipment: [] }
    ];

    let filtered = mockServices;

    // Apply filters
    if (categoryFilter) {
      filtered = filtered.filter(service => service.category === categoryFilter);
    }
    if (priceRange) {
      filtered = filtered.filter(service => 
        service.price >= priceRange.min && service.price <= priceRange.max
      );
    }
    if (showOnlyActive) {
      filtered = filtered.filter(service => service.status === 'Active');
    }

    // Apply search query
    if (query.length > 0) {
      filtered = filtered.filter(service =>
        service.name.toLowerCase().includes(query.toLowerCase()) ||
        service.code.toLowerCase().includes(query.toLowerCase()) ||
        service.description.toLowerCase().includes(query.toLowerCase()) ||
        service.category.toLowerCase().includes(query.toLowerCase())
      );
    }

    // Cache the results
    setCache(prev => new Map(prev).set(cacheKey, filtered));
    
    return filtered;
  };

  const debouncedSearch = (query: string) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    
    debounceRef.current = setTimeout(async () => {
      setIsLoading(true);
      try {
        const results = await fetchServices(query);
        setServices(results);
      } catch (error) {
        console.error('Error fetching services:', error);
        setServices([]);
      } finally {
        setIsLoading(false);
      }
    }, 300);
  };

  useEffect(() => {
    debouncedSearch(searchTerm);
  }, [searchTerm, categoryFilter, priceRange, showOnlyActive]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleServiceSelect = (service: Service) => {
    setSelectedService(service);
    setIsOpen(false);
    setSearchTerm('');
    onSelect(service);
  };

  const handleClear = () => {
    setSelectedService(null);
    setSearchTerm('');
    onSelect(null);
  };

  const handleInputFocus = () => {
    if (!disabled) {
      setIsOpen(true);
      debouncedSearch(searchTerm);
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Reproduction': return 'text-blue-600 bg-blue-100';
      case 'Finance': return 'text-green-600 bg-green-100';
      case 'CRM': return 'text-purple-600 bg-purple-100';
      case 'Laboratory': return 'text-orange-600 bg-orange-100';
      case 'Veterinary': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Reproduction': return <Users className="h-3 w-3" />;
      case 'Finance': return <DollarSign className="h-3 w-3" />;
      case 'CRM': return <FileText className="h-3 w-3" />;
      case 'Laboratory': return <FileText className="h-3 w-3" />;
      case 'Veterinary': return <Users className="h-3 w-3" />;
      default: return <FileText className="h-3 w-3" />;
    }
  };

  const formatPrice = (price: number, currency: string) => {
    if (price === 0) return 'Free';
    return `${price} ${currency}`;
  };

  const formatDuration = (duration: number) => {
    if (duration < 60) return `${duration}min`;
    const hours = Math.floor(duration / 60);
    const minutes = duration % 60;
    return minutes > 0 ? `${hours}h ${minutes}min` : `${hours}h`;
  };

  return (
    <div className={`relative ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <div className="relative" ref={dropdownRef}>
        <div className={`
          flex items-center border rounded-md px-3 py-2 bg-white
          ${error ? 'border-red-500' : 'border-gray-300'}
          ${disabled ? 'bg-gray-50 cursor-not-allowed' : 'hover:border-gray-400'}
          ${isOpen ? 'ring-2 ring-blue-500 ring-opacity-50' : ''}
        `}>
          {selectedService ? (
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center space-x-2">
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(selectedService.category)}`}>
                  <div className="flex items-center space-x-1">
                    {getCategoryIcon(selectedService.category)}
                    <span>{selectedService.category}</span>
                  </div>
                </div>
                <div>
                  <div className="font-medium text-gray-900">{selectedService.name}</div>
                  <div className="text-sm text-gray-500">{selectedService.code}</div>
                </div>
              </div>
              <div className="text-right">
                {showPrice && (
                  <div className="text-sm font-medium text-gray-900">
                    {formatPrice(selectedService.price, selectedService.currency)}
                  </div>
                )}
                {showDuration && (
                  <div className="text-sm text-gray-500">
                    {formatDuration(selectedService.duration)}
                  </div>
                )}
              </div>
              {!disabled && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-gray-400 hover:text-gray-600 ml-2"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center w-full">
              <Search className="h-4 w-4 text-gray-400 mr-2" />
              <input
                ref={searchRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={handleInputFocus}
                placeholder={placeholder}
                disabled={disabled}
                className="flex-1 outline-none bg-transparent"
              />
              <ChevronDown className="h-4 w-4 text-gray-400 ml-2" />
            </div>
          )}
        </div>

        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
            {isLoading ? (
              <div className="px-3 py-2 text-sm text-gray-500">
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                  <span>Searching...</span>
                </div>
              </div>
            ) : services.length > 0 ? (
              services.map((service) => (
                <div
                  key={service.id}
                  onClick={() => handleServiceSelect(service)}
                  className="px-3 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(service.category)}`}>
                        <div className="flex items-center space-x-1">
                          {getCategoryIcon(service.category)}
                          <span>{service.category}</span>
                        </div>
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{service.name}</div>
                        <div className="text-sm text-gray-500">{service.description}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      {showPrice && (
                        <div className="text-sm font-medium text-gray-900">
                          {formatPrice(service.price, service.currency)}
                        </div>
                      )}
                      {showDuration && (
                        <div className="flex items-center text-sm text-gray-500 space-x-1">
                          <Clock className="h-3 w-3" />
                          <span>{formatDuration(service.duration)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : searchTerm.length > 0 ? (
              <div className="px-3 py-2 text-sm text-gray-500">
                No services found matching "{searchTerm}"
              </div>
            ) : (
              <div className="px-3 py-2 text-sm text-gray-500">
                Start typing to search services
              </div>
            )}
          </div>
        )}
      </div>
      
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
};

export default ServiceSelector; 
