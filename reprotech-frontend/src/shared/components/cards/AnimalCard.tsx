import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  Calendar, 
  MapPin, 
  Tag, 
  Edit, 
  ExternalLink, 
  AlertCircle, 
  Crown,
  Activity,
  Info,
  Camera,
  User
} from 'lucide-react';
import { entityValidationService } from '../../../services/entityValidationService';

interface Animal {
  id: string;
  name: string;
  animalId: string;
  internalNumber: string;
  species: string;
  breed: string;
  age: number;
  gender: 'MALE' | 'FEMALE';
  status: 'ACTIVE' | 'INACTIVE' | 'SOLD' | 'DECEASED';
  location?: string;
  farm?: string;
  customer?: {
    name: string;
    customerID: string;
  };
  birthDate?: string;
  registrationDate?: string;
  weight?: number;
  color?: string;
  markings?: string;
  parentage?: {
    sire?: string;
    dam?: string;
  };
  healthStatus?: 'HEALTHY' | 'SICK' | 'QUARANTINE' | 'RECOVERY';
  reproductiveStatus?: string;
  lastExamDate?: string;
  avatar?: string;
}

interface AnimalCardProps {
  id: string;
  displayMode: 'compact' | 'full';
  showPhoto: boolean;
  editable: boolean;
  onClick?: () => void;
  onEdit?: (animal: Animal) => void;
  className?: string;
}

export const AnimalCard: React.FC<AnimalCardProps> = ({
  id,
  displayMode,
  showPhoto,
  editable,
  onClick,
  onEdit,
  className = ''
}) => {
  const [animal, setAnimal] = useState<Animal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAnimal = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const validation = await entityValidationService.validateAnimalExists(id);
        
        if (validation.exists && validation.entityData) {
          setAnimal(validation.entityData);
        } else {
          setError(validation.error || 'Animal not found');
        }
      } catch (err) {
        setError('Failed to load animal data');
        console.error('Error fetching animal:', err);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchAnimal();
    } else {
      setError('Invalid animal ID');
      setLoading(false);
    }
  }, [id]);

  const getStatusColor = (status: string) => {
    const colors = {
      'ACTIVE': 'bg-green-100 text-green-800 border-green-200',
      'INACTIVE': 'bg-gray-100 text-gray-800 border-gray-200',
      'SOLD': 'bg-blue-100 text-blue-800 border-blue-200',
      'DECEASED': 'bg-red-100 text-red-800 border-red-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getHealthStatusColor = (status: string) => {
    const colors = {
      'HEALTHY': 'text-green-600',
      'SICK': 'text-red-600',
      'QUARANTINE': 'text-yellow-600',
      'RECOVERY': 'text-blue-600'
    };
    return colors[status] || 'text-gray-600';
  };

  const getGenderIcon = (gender: string) => {
    return gender === 'MALE' ? '♂️' : '♀️';
  };

  const getSpeciesIcon = (species: string) => {
    const icons = {
      'BOVINE': '🐄',
      'CAMEL': '🐪',
      'HORSE': '🐴',
      'SHEEP': '🐑',
      'GOAT': '🐐'
    };
    return icons[species.toUpperCase()] || '🐾';
  };

  const handleEdit = () => {
    if (animal && onEdit) {
      onEdit(animal);
    }
  };

  const handleCardClick = () => {
    if (onClick) {
      onClick();
    }
  };

  if (loading) {
    return (
      <div className={`animate-pulse bg-gray-100 rounded-lg p-4 ${className}`}>
        <div className="flex items-center space-x-3">
          {showPhoto && (
            <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
          )}
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-300 rounded w-3/4"></div>
            <div className="h-3 bg-gray-300 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !animal) {
    return (
      <div className={`bg-red-50 border border-red-200 rounded-lg p-4 ${className}`}>
        <div className="flex items-center space-x-2">
          <AlertCircle className="h-5 w-5 text-red-500" />
          <span className="text-red-700 text-sm">{error || 'Animal not found'}</span>
        </div>
      </div>
    );
  }

  if (displayMode === 'compact') {
    return (
      <div 
        className={`bg-white border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow ${
          onClick ? 'cursor-pointer hover:border-blue-300' : ''
        } ${className}`}
        onClick={handleCardClick}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {showPhoto && (
              <div className="relative">
                {animal.avatar ? (
                  <img 
                    src={animal.avatar} 
                    alt={animal.name}
                    className="w-10 h-10 rounded-full object-cover border-2 border-gray-200"
                  />
                ) : (
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white text-lg font-bold">
                    {getSpeciesIcon(animal.species)}
                  </div>
                )}
                <div className="absolute -bottom-1 -right-1 text-lg">
                  {getGenderIcon(animal.gender)}
                </div>
              </div>
            )}
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                <h3 className="font-semibold text-gray-900 truncate">{animal.name}</h3>
                <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(animal.status)}`}>
                  {animal.status}
                </span>
              </div>
              <div className="flex items-center space-x-4 mt-1 text-sm text-gray-600">
                <span className="flex items-center space-x-1">
                  <Tag className="h-3 w-3" />
                  <span>{animal.animalId}</span>
                </span>
                <span>{animal.breed}</span>
                <span>{animal.age}y</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {animal.healthStatus && (
              <Activity className={`h-4 w-4 ${getHealthStatusColor(animal.healthStatus)}`} />
            )}
            {editable && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleEdit();
                }}
                className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
              >
                <Edit className="h-4 w-4" />
              </button>
            )}
            {onClick && (
              <ExternalLink className="h-4 w-4 text-gray-400" />
            )}
          </div>
        </div>
      </div>
    );
  }

  // Full display mode
  return (
    <div 
      className={`bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden ${
        onClick ? 'cursor-pointer hover:shadow-lg' : ''
      } ${className}`}
      onClick={handleCardClick}
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {showPhoto && (
              <div className="relative">
                {animal.avatar ? (
                  <img 
                    src={animal.avatar} 
                    alt={animal.name}
                    className="w-16 h-16 rounded-full object-cover border-3 border-white shadow-md"
                  />
                ) : (
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-md">
                    {getSpeciesIcon(animal.species)}
                  </div>
                )}
                <div className="absolute -bottom-1 -right-1 text-2xl bg-white rounded-full p-1">
                  {getGenderIcon(animal.gender)}
                </div>
              </div>
            )}
            
            <div>
              <div className="flex items-center space-x-3">
                <h2 className="text-xl font-bold text-gray-900">{animal.name}</h2>
                <span className={`px-3 py-1 text-sm font-medium rounded-full border ${getStatusColor(animal.status)}`}>
                  {animal.status}
                </span>
                {animal.healthStatus && (
                  <span className={`flex items-center space-x-1 ${getHealthStatusColor(animal.healthStatus)}`}>
                    <Activity className="h-4 w-4" />
                    <span className="text-sm font-medium">{animal.healthStatus}</span>
                  </span>
                )}
              </div>
              <div className="flex items-center space-x-4 mt-2 text-gray-600">
                <span className="flex items-center space-x-1">
                  <Tag className="h-4 w-4" />
                  <span className="font-medium">{animal.animalId}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Crown className="h-4 w-4" />
                  <span>{animal.internalNumber}</span>
                </span>
              </div>
            </div>
          </div>

          {editable && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleEdit();
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <Edit className="h-4 w-4" />
              <span>Edit</span>
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <Info className="h-5 w-5 text-blue-600" />
              <span>Basic Information</span>
            </h3>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Species:</span>
                <span className="font-medium flex items-center space-x-1">
                  <span>{getSpeciesIcon(animal.species)}</span>
                  <span>{animal.species}</span>
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Breed:</span>
                <span className="font-medium">{animal.breed}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Age:</span>
                <span className="font-medium">{animal.age} years</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Gender:</span>
                <span className="font-medium flex items-center space-x-1">
                  <span>{getGenderIcon(animal.gender)}</span>
                  <span>{animal.gender}</span>
                </span>
              </div>
              {animal.weight && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Weight:</span>
                  <span className="font-medium">{animal.weight} kg</span>
                </div>
              )}
              {animal.color && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Color:</span>
                  <span className="font-medium">{animal.color}</span>
                </div>
              )}
            </div>
          </div>

          {/* Location & Ownership */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <MapPin className="h-5 w-5 text-green-600" />
              <span>Location & Ownership</span>
            </h3>
            
            <div className="space-y-3">
              {animal.location && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Location:</span>
                  <span className="font-medium">{animal.location}</span>
                </div>
              )}
              {animal.farm && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Farm:</span>
                  <span className="font-medium">{animal.farm}</span>
                </div>
              )}
              {animal.customer && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Customer:</span>
                  <span className="font-medium">{animal.customer.name}</span>
                </div>
              )}
              {animal.birthDate && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Birth Date:</span>
                  <span className="font-medium flex items-center space-x-1">
                    <Calendar className="h-4 w-4" />
                    <span>{new Date(animal.birthDate).toLocaleDateString()}</span>
                  </span>
                </div>
              )}
              {animal.registrationDate && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Registered:</span>
                  <span className="font-medium">{new Date(animal.registrationDate).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Additional Information */}
        {(animal.parentage || animal.reproductiveStatus || animal.lastExamDate || animal.markings) && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Parentage */}
              {animal.parentage && (animal.parentage.sire || animal.parentage.dam) && (
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-900">Parentage</h4>
                  {animal.parentage.sire && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Sire:</span>
                      <span className="font-medium">{animal.parentage.sire}</span>
                    </div>
                  )}
                  {animal.parentage.dam && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Dam:</span>
                      <span className="font-medium">{animal.parentage.dam}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Health & Reproduction */}
              <div className="space-y-3">
                <h4 className="font-semibold text-gray-900">Health & Reproduction</h4>
                {animal.reproductiveStatus && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Reproductive Status:</span>
                    <span className="font-medium">{animal.reproductiveStatus}</span>
                  </div>
                )}
                {animal.lastExamDate && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Last Exam:</span>
                    <span className="font-medium">{new Date(animal.lastExamDate).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Markings */}
            {animal.markings && (
              <div className="mt-4 space-y-2">
                <h4 className="font-semibold text-gray-900">Markings & Notes</h4>
                <p className="text-gray-700 bg-gray-50 p-3 rounded-md">{animal.markings}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AnimalCard; 
