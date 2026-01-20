import React, { useState, useEffect } from 'react';
import { Search, MapPin, Calendar, Clock, AlertTriangle, ChevronDown } from 'lucide-react';
import { TransportMode } from '../../types';
import { Journey } from '../../types';
import { useTransport } from '../../contexts/TransportContext';
import { motion } from 'framer-motion';
import { localPlaces } from '../../data/mockData';

interface Location {
  id: string;
  name: string;
  coordinates: [number, number];
  type: 'station' | 'stop' | 'address';
}

interface JourneySearchFormProps {
  onSearchResults: (from: string, to: string) => void;
  onModeFilter: (mode: TransportMode | null) => void;
  onTransportModeClick: (mode: TransportMode) => void;
  selectedMode?: TransportMode | null;
  showModeSelection?: boolean;
  onLocationChange?: () => void;
  fromLocation: string;
  toLocation: string;
  setFromLocation: (value: string) => void;
  setToLocation: (value: string) => void;
  setLocalJourneys: (journeys: Journey[]) => void;
}

export const JourneySearchForm: React.FC<JourneySearchFormProps> = ({
  onSearchResults,
  onModeFilter,
  onTransportModeClick,
  selectedMode = null,
  showModeSelection = true,
  onLocationChange,
  fromLocation,
  toLocation,
  setFromLocation,
  setToLocation,
  setLocalJourneys,
}) => {
  const [origin, setOrigin] = useState<Location | null>(null);
  const [destination, setDestination] = useState<Location | null>(null);
  const [originQuery, setOriginQuery] = useState('');
  const [destinationQuery, setDestinationQuery] = useState('');
  const [originSuggestions, setOriginSuggestions] = useState<Location[]>([]);
  const [destinationSuggestions, setDestinationSuggestions] = useState<Location[]>([]);
  const [showOriginSuggestions, setShowOriginSuggestions] = useState(false);
  const [showDestinationSuggestions, setShowDestinationSuggestions] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('09:00');
  const [selectedModes, setSelectedModes] = useState<TransportMode[]>(['metro', 'bus', 'train']);
  const [activeFilter, setActiveFilter] = useState<TransportMode | null>(null);
  const [showLocationFields, setShowLocationFields] = useState(false);
  const [searchCompleted, setSearchCompleted] = useState(false);
  const [metroWarning, setMetroWarning] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  
  // New state for location selection
  const [showLocationSelection, setShowLocationSelection] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<string>('');
  const [availableLocations, setAvailableLocations] = useState<string[]>([]);
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);

  const { searchLocations, searchJourneys, loading, checkMetroAvailability } = useTransport();

  // Define locations for each transport mode
  const locationsByMode: Record<Exclude<TransportMode, 'walk' | 'scooter'>, string[]> = {
    metro: ['Kolkata', 'Delhi', 'Chennai', 'Bengaluru', 'Hyderabad', 'Jaipur', 'Gurgaon', 'Mumbai', 'Kochi', 'Lucknow'],
    auto: ['Tenali', 'Guntur', 'Vijayawada', 'Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Hyderabad'],
    bike: ['Tenali', 'Guntur', 'Vijayawada', 'Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Hyderabad'],
    taxi: ['Tenali', 'Guntur', 'Vijayawada', 'Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Hyderabad'],
    bus: [], // No location selection needed for bus
    train: [], // No location selection needed for train
  };

  // Add this near the top of the component
  const validModes: TransportMode[] = ['metro', 'bus', 'train', 'auto', 'bike', 'taxi'];

  // Update when selectedMode changes from parent
  useEffect(() => {
    if (selectedMode !== activeFilter) {
      setActiveFilter(selectedMode);
      if (selectedMode) {
        // Check if this mode requires location selection
        const requiresLocationSelection = ['metro', 'auto', 'bike', 'taxi'].includes(selectedMode);
        
        if (requiresLocationSelection) {
          setAvailableLocations(locationsByMode[selectedMode as keyof typeof locationsByMode] || []);
          setShowLocationSelection(true);
          setShowLocationFields(false);
        } else {
          setShowLocationSelection(false);
          setShowLocationFields(true);
        }
        
        // Reset form when mode changes
        resetForm();
      } else {
        setShowLocationSelection(false);
        setShowLocationFields(false);
        resetForm();
      }
    }
  }, [selectedMode, activeFilter]);

  const resetForm = () => {
    setOrigin(null);
    setDestination(null);
    setOriginQuery('');
    setDestinationQuery('');
    setSearchCompleted(false);
    setMetroWarning('');
    setSelectedLocation('');
    setShowLocationDropdown(false);
    setOriginSuggestions([]);
    setDestinationSuggestions([]);
    setShowOriginSuggestions(false);
    setShowDestinationSuggestions(false);
    setError(null);
  };

  const transportModes = [
    { mode: 'metro', label: 'Metro', icon: '🚇', color: '#1e40af' },
    { mode: 'bus', label: 'Bus', icon: '🚌', color: '#dc2626' },
    { mode: 'train', label: 'Train', icon: '🚄', color: '#059669' },
    { mode: 'auto', label: 'Auto Rickshaw', icon: '🛺', color: '#fbbf24' },
    { mode: 'bike', label: 'Bike', icon: '🚲', color: '#ea580c' },
    { mode: 'taxi', label: 'Taxi', icon: '🚖', color: '#10b981' },
  ];

  const handleLocationSelect = (location: string) => {
    setSelectedLocation(location);
    setShowLocationSelection(false);
    setShowLocationFields(true);
    setShowLocationDropdown(false);
    // Reset form fields when location changes
    setOrigin(null);
    setDestination(null);
    setOriginQuery('');
    setDestinationQuery('');
    setMetroWarning('');
    setOriginSuggestions([]);
    setDestinationSuggestions([]);
    setShowOriginSuggestions(false);
    setShowDestinationSuggestions(false);
    setError(null);
    if (onLocationChange) onLocationChange();
  };

  const handleOriginChange = (value: string) => {
    setOriginQuery(value);
    setFromLocation(value);
    setMetroWarning(''); // Clear warning when user types
    setOrigin(null); // Clear selected origin when typing
    
    if (value.length >= 2) {
      console.log('Searching for origin:', value, 'Mode:', activeFilter, 'Location:', selectedLocation);
      // Pass the selected transport mode and location to get mode-specific locations
      const results = searchLocations(value, activeFilter, selectedLocation);
      console.log('Origin search results:', results);
      setOriginSuggestions(results);
      setShowOriginSuggestions(true);
    } else {
      setOriginSuggestions([]);
      setShowOriginSuggestions(false);
    }
  };

  const handleDestinationChange = (value: string) => {
    setDestinationQuery(value);
    setToLocation(value);
    setMetroWarning(''); // Clear warning when user types
    setDestination(null); // Clear selected destination when typing
    
    if (value.length >= 2) {
      console.log('Searching for destination:', value, 'Mode:', activeFilter, 'Location:', selectedLocation);
      // Pass the selected transport mode and location to get mode-specific locations
      const results = searchLocations(value, activeFilter, selectedLocation);
      console.log('Destination search results:', results);
      setDestinationSuggestions(results);
      setShowDestinationSuggestions(true);
    } else {
      setDestinationSuggestions([]);
      setShowDestinationSuggestions(false);
    }
  };

  const selectOrigin = (location: Location) => {
    console.log('Selected origin:', location);
    setOrigin(location);
    setOriginQuery(location.name);
    setFromLocation(location.name);
    setShowOriginSuggestions(false);
    setOriginSuggestions([]);
    checkMetroAvailabilityForRoute(location, destination);
  };

  const selectDestination = (location: Location) => {
    console.log('Selected destination:', location);
    setDestination(location);
    setDestinationQuery(location.name);
    setToLocation(location.name);
    setShowDestinationSuggestions(false);
    setDestinationSuggestions([]);
    checkMetroAvailabilityForRoute(origin, location);
  };

  const checkMetroAvailabilityForRoute = (originLoc: Location | null, destLoc: Location | null) => {
    if (activeFilter === 'metro' && originLoc && destLoc) {
      const metroCheck = checkMetroAvailability(originLoc, destLoc);
      if (!metroCheck.available && metroCheck.message) {
        setMetroWarning(metroCheck.message);
      } else {
        setMetroWarning('');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!activeFilter) {
      alert('Please select a transport mode first');
      return;
    }

    if (fromLocation === toLocation) {
      setError('Origin and destination cannot be the same.');
      return;
    }
    setError(null);

    // If no exact location match found, create a mock location
    let finalOrigin = origin;
    let finalDestination = destination;

    if (!finalOrigin && originQuery.trim()) {
      finalOrigin = {
        id: `custom-origin-${Date.now()}`,
        name: originQuery.trim(),
        coordinates: getCoordinatesForCity(originQuery.trim()),
        type: 'station' as const
      };
    }

    if (!finalDestination && destinationQuery.trim()) {
      finalDestination = {
        id: `custom-destination-${Date.now()}`,
        name: destinationQuery.trim(),
        coordinates: getCoordinatesForCity(destinationQuery.trim()),
        type: 'station' as const
      };
    }

    if (!finalOrigin || !finalDestination) {
      alert('Please fill in both From and To locations');
      return;
    }

    // Check metro availability before searching
    if (activeFilter === 'metro') {
      const metroCheck = checkMetroAvailability(finalOrigin, finalDestination);
      if (!metroCheck.available) {
        alert(metroCheck.message);
        return;
      }
    }

    try {
      const newJourneys = await searchJourneys(finalOrigin, finalDestination, date, time, selectedModes.filter((m): m is TransportMode => validModes.includes(m)));
      setLocalJourneys([...newJourneys]);
      setSearchCompleted(true);
      // Pass the location names to parent component
      onSearchResults(finalOrigin.name, finalDestination.name);
    } catch (error) {
      console.error('Search failed:', error);
      alert('Search failed. Please try again.');
    }
  };

  // Get coordinates for common Indian cities
  const getCoordinatesForCity = (placeName: string): [number, number] => {
    // 1. Try to find a match in localPlaces
    const localMatch = localPlaces.find(
      loc => loc.name.toLowerCase() === placeName.toLowerCase()
    );
    if (localMatch) return localMatch.coordinates;

    // 2. Try partial match in localPlaces
    const partialLocalMatch = localPlaces.find(
      loc => placeName.toLowerCase().includes(loc.name.toLowerCase()) || loc.name.toLowerCase().includes(placeName.toLowerCase())
    );
    if (partialLocalMatch) return partialLocalMatch.coordinates;

    // 3. Fallback to city coordinates (existing logic)
    const cityCoordinates: { [key: string]: [number, number] } = {
      // Andhra Pradesh
      'tenali': [80.6480, 16.2428],
      'guntur': [80.4365, 16.3067],
      'vijayawada': [80.6480, 16.5062],
      'visakhapatnam': [83.2185, 17.6868],
      'tirupati': [79.4192, 13.6288],
      
      // Major cities
      'delhi': [77.2090, 28.6139],
      'mumbai': [72.8777, 19.0760],
      'bangalore': [77.5946, 12.9716],
      'bengaluru': [77.5946, 12.9716],
      'chennai': [80.2707, 13.0827],
      'hyderabad': [78.4867, 17.3850],
      'kolkata': [88.3639, 22.5726],
      'pune': [73.8567, 18.5204],
      'ahmedabad': [72.5714, 23.0225],
      'jaipur': [75.7873, 26.9124],
      'kochi': [76.2673, 9.9312],
      'lucknow': [80.9462, 26.8467],
      'gurgaon': [77.0688, 28.4595],
      
      // Default fallback (center of India)
      'default': [78.9629, 20.5937]
    };

    const normalizedCity = placeName.toLowerCase().trim();
    
    // Try exact match first
    if (cityCoordinates[normalizedCity]) {
      return cityCoordinates[normalizedCity];
    }
    
    // Try partial match
    for (const [city, coords] of Object.entries(cityCoordinates)) {
      if (city.includes(normalizedCity) || normalizedCity.includes(city)) {
        return coords;
      }
    }
    
    // Return default coordinates
    return cityCoordinates['default'];
  };

  const handleModeFilter = (mode: any) => {
    if (!validModes.includes(mode)) return;
    setActiveFilter(mode as TransportMode);
    setSelectedModes([mode as TransportMode]);
    setSearchCompleted(false);
    setMetroWarning('');
    
    // Check if this mode requires location selection
    const requiresLocationSelection = ['metro', 'auto', 'bike', 'taxi'].includes(mode);
    
    if (requiresLocationSelection) {
      setAvailableLocations(locationsByMode[mode as keyof typeof locationsByMode] || []);
      setShowLocationSelection(true);
      setShowLocationFields(false);
    } else {
      setShowLocationSelection(false);
      setShowLocationFields(true);
    }
    
    // Reset form fields when changing mode
    resetForm();
    
    // Notify parent components
    onModeFilter(mode);
    onTransportModeClick(mode);
  };

  const resetSelection = () => {
    setActiveFilter(null);
    setShowLocationSelection(false);
    setShowLocationFields(false);
    resetForm();
    onModeFilter(null);
  };

  const isFormReady = Boolean((origin || originQuery.trim()) && (destination || destinationQuery.trim()) && activeFilter && !loading && !metroWarning);

  // Get placeholder text based on transport mode and selected location
  const getPlaceholderText = (isOrigin: boolean) => {
    if (!activeFilter) {
      return isOrigin ? 'Select transport mode first' : 'Select transport mode first';
    }

    if (!selectedLocation && ['metro', 'auto', 'bike', 'taxi'].includes(activeFilter)) {
      return isOrigin ? 'Select location first' : 'Select location first';
    }

    if (activeFilter === 'metro') {
      return isOrigin 
        ? `Enter metro station in ${selectedLocation || 'selected city'} or other metro cities`
        : `Enter destination metro station or metro city`;
    } else if (activeFilter === 'bus' || activeFilter === 'train') {
      return isOrigin 
        ? 'Enter city/town (e.g., Tenali, Guntur, Delhi)'
        : 'Enter destination city/town';
    } else {
      return isOrigin
        ? `Enter places in ${selectedLocation || 'selected city'} (e.g., Railway Station, Bus Stand, Market)`
        : `Enter destination places in ${selectedLocation || 'selected city'}`;
    }
  };

  // Get help text based on transport mode
  const getHelpText = () => {
    if (!activeFilter) return '';

    if (activeFilter === 'metro') {
      return `🚇 Metro stations within ${selectedLocation || 'selected city'} AND inter-city metro travel between metro cities`;
    } else if (activeFilter === 'bus' || activeFilter === 'train') {
      return '🏙️ Search cities, towns, and villages across India';
    } else {
      return `📍 Local places within ${selectedLocation || 'selected city'} - stations, markets, landmarks, etc.`;
    }
  };

  return (
    <motion.div
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: 'easeOut' }}
      className="space-y-6"
    >
      {/* Step 1: Transport Mode Selection */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            {activeFilter ? `✅ Selected: ${activeFilter.toUpperCase()}` : 'Step 1: Select Transport Mode'}
          </h3>
          {activeFilter && (
            <button
              type="button"
              onClick={resetSelection}
              className="text-sm text-blue-600 hover:text-blue-800 underline"
            >
              Change Mode
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {transportModes.map(({ mode, label, icon, color }) => (
            <button
              key={mode}
              type="button"
              onClick={() => handleModeFilter(mode)}
              className={`p-4 rounded-xl border-2 transition-all duration-200 hover:scale-105 ${
                activeFilter === mode
                  ? 'border-primary-500 bg-primary-50 shadow-lg ring-2 ring-primary-200'
                  : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
              }`}
              style={{
                backgroundColor: activeFilter === mode ? `${color}15` : undefined,
                borderColor: activeFilter === mode ? color : undefined,
              }}
            >
              <div className="text-center">
                <div className="text-3xl mb-2">{icon}</div>
                <div className="text-sm font-medium text-gray-900">{label}</div>
                {activeFilter === mode && (
                  <div className="text-xs font-semibold mt-1" style={{ color }}>
                    ✓ Selected
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Mode-specific information */}
        {activeFilter && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="text-sm text-blue-800">
              <strong>{activeFilter.toUpperCase()} Mode Selected:</strong> {getHelpText()}
            </div>
          </div>
        )}
      </div>

      {/* Step 2: Location Selection (for metro, auto, bike, taxi) */}
      {showLocationSelection && activeFilter && (
        <div className="bg-white rounded-2xl shadow-lg p-6 animate-fade-in">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Step 2: Select Location for {activeFilter.toUpperCase()} Service
          </h3>
          
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="text-sm text-yellow-800">
              <strong>📍 Location Required:</strong> Please select a city/location to see available {activeFilter} services and places.
              {activeFilter === 'metro' && (
                <div className="mt-1">
                  <strong>Note:</strong> Metro supports both local stations within cities AND inter-city travel between metro cities.
                </div>
              )}
              {(activeFilter === 'auto' || activeFilter === 'bike' || activeFilter === 'taxi') && (
                <div className="mt-1">
                  <strong>Note:</strong> {activeFilter.charAt(0).toUpperCase() + activeFilter.slice(1)} services show local places within the selected city.
                </div>
              )}
            </div>
          </div>

          {/* Location Dropdown */}
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <MapPin className="w-4 h-4 inline mr-1" />
              Select City/Location <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowLocationDropdown(!showLocationDropdown)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 flex items-center justify-between bg-white hover:bg-gray-50"
              >
                <span className={selectedLocation ? 'text-gray-900' : 'text-gray-500'}>
                  {selectedLocation || `Choose ${activeFilter} location...`}
                </span>
                <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${showLocationDropdown ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {showLocationDropdown && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto animate-slide-up">
                  {availableLocations.map((location) => (
                    <button
                      key={location}
                      type="button"
                      onClick={() => handleLocationSelect(location)}
                      className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0 flex items-center"
                    >
                      <span className="mr-3 text-lg">🏙️</span>
                      <div>
                        <div className="font-medium text-gray-900">{location}</div>
                        <div className="text-sm text-gray-500 capitalize">
                          {activeFilter === 'metro' ? 'Metro City' : `${activeFilter.charAt(0).toUpperCase() + activeFilter.slice(1)} Service Area`}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Progress Indicator */}
          <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-blue-900">
                Step 2 of 4: Select your city/location
              </span>
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
              </div>
            </div>
            <div className="text-sm text-blue-800">
              🎯 Choose your city to see available {activeFilter} services and places
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Location Form */}
      {showLocationFields && activeFilter && (
        <div className="bg-white rounded-2xl shadow-lg p-6 animate-fade-in">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {selectedLocation ? (
              <>Step 3: Plan Your {activeFilter.toUpperCase()} Journey in {selectedLocation}</>
            ) : (
              <>Step 2: Plan Your {activeFilter.toUpperCase()} Journey</>
            )}
          </h3>

          {/* Selected Location Display */}
          {selectedLocation && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="text-sm text-green-800">
                  <strong>📍 Selected Location:</strong> {selectedLocation} - {activeFilter.toUpperCase()} services
                  {activeFilter === 'metro' && (
                    <div className="mt-1">
                      <strong>Coverage:</strong> Local metro stations + Inter-city metro travel
                    </div>
                  )}
                  {(activeFilter === 'auto' || activeFilter === 'bike' || activeFilter === 'taxi') && (
                    <div className="mt-1">
                      <strong>Coverage:</strong> Local places within {selectedLocation}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => {
                    setShowLocationSelection(true);
                    setShowLocationFields(false);
                    resetForm();
                  }}
                  className="text-green-600 hover:text-green-800 underline text-sm"
                >
                  Change Location
                </button>
              </div>
            </div>
          )}

          {/* Metro Warning */}
          {metroWarning && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-start">
                <AlertTriangle className="w-5 h-5 text-red-600 mr-2 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-red-800">
                  <strong>Metro Not Available:</strong> {metroWarning}
                </div>
              </div>
            </div>
          )}

          {/* Show error message in the form */}
          {error && (
            <div className="text-red-600 font-semibold mb-2 flex items-center">
              <AlertTriangle className="w-4 h-4 mr-1" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  From <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder={getPlaceholderText(true)}
                  value={fromLocation}
                  onChange={(e) => handleOriginChange(e.target.value)}
                  onFocus={() => {
                    if (originSuggestions.length > 0) {
                      setShowOriginSuggestions(true);
                    }
                  }}
                  disabled={!activeFilter || (showLocationSelection && !selectedLocation)}
                />
                
                {/* Origin Suggestions */}
                {showOriginSuggestions && originSuggestions.length > 0 && (
                  <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    {originSuggestions.map((location) => (
                      <button
                        key={location.id}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault(); // Prevent input blur
                          selectOrigin(location);
                        }}
                        className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0"
                      >
                        <div className="flex items-center">
                          <span className="mr-3 text-lg">
                            {location.type === 'station' ? '🏢' : location.type === 'stop' ? '🚏' : '📍'}
                          </span>
                          <div>
                            <div className="font-medium text-gray-900">{location.name}</div>
                            <div className="text-sm text-gray-500 capitalize">{location.type}</div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  To <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder={getPlaceholderText(false)}
                  value={toLocation}
                  onChange={(e) => handleDestinationChange(e.target.value)}
                  onFocus={() => {
                    if (destinationSuggestions.length > 0) {
                      setShowDestinationSuggestions(true);
                    }
                  }}
                  disabled={!activeFilter || (showLocationSelection && !selectedLocation)}
                />
                
                {/* Destination Suggestions */}
                {showDestinationSuggestions && destinationSuggestions.length > 0 && (
                  <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    {destinationSuggestions.map((location) => (
                      <button
                        key={location.id}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault(); // Prevent input blur
                          selectDestination(location);
                        }}
                        className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0"
                      >
                        <div className="flex items-center">
                          <span className="mr-3 text-lg">
                            {location.type === 'station' ? '🏢' : location.type === 'stop' ? '🚏' : '📍'}
                          </span>
                          <div>
                            <div className="font-medium text-gray-900">{location.name}</div>
                            <div className="text-sm text-gray-500 capitalize">{location.type}</div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Clock className="w-4 h-4 inline mr-1" />
                  Time
                </label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Progress Indicator */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-blue-900">
                  {selectedLocation ? 'Step 3 of 4' : 'Step 2 of 4'}: Fill locations to see available vehicles
                </span>
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  {selectedLocation && <div className="w-2 h-2 bg-green-500 rounded-full"></div>}
                  <div className={`w-2 h-2 rounded-full ${isFormReady ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                  <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                </div>
              </div>
              <div className="text-sm text-blue-800">
                {!originQuery && !destinationQuery && (
                  <span>📍 Please enter both departure and destination locations</span>
                )}
                {originQuery && !destinationQuery && (
                  <span>✅ From: <strong>{originQuery}</strong> | 📍 Now enter destination</span>
                )}
                {originQuery && destinationQuery && !metroWarning && (
                  <span>🎉 Perfect! Click 'Find Routes' to see available {activeFilter?.toUpperCase()} vehicles</span>
                )}
                {metroWarning && (
                  <span>⚠️ Please select valid metro cities or choose a different transport mode</span>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={!isFormReady}
              className={`w-full py-3 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center ${
                isFormReady
                  ? 'bg-gradient-to-r from-green-600 to-blue-600 text-white hover:from-green-700 hover:to-blue-700 shadow-lg hover:shadow-xl transform hover:scale-105'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {loading ? (
                <div className="flex items-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Searching {activeFilter?.toUpperCase()} Routes...
                </div>
              ) : (
                <div className="flex items-center">
                  <Search className="w-5 h-5 mr-2" />
                  🚀 Find {activeFilter?.toUpperCase()} Routes
                </div>
              )}
            </button>

            {/* Help Text */}
            {!isFormReady && (
              <div className="text-center text-sm text-gray-500">
                {!activeFilter && '⚠️ Please select a transport mode first'}
                {activeFilter && showLocationSelection && '📍 Please select a location first'}
                {activeFilter && !showLocationSelection && (!originQuery || !destinationQuery) && '📍 Please fill in both From and To locations'}
                {metroWarning && '⚠️ Metro not available for selected route'}
              </div>
            )}
          </form>
        </div>
      )}
    </motion.div>
  );
};