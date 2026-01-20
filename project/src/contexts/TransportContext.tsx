import React, { createContext, useContext, useState } from 'react';
import { Journey, Location, LiveUpdate, Ticket, TransportMode } from '../types';
import { metroAvailableCities, metroStationsAndPlaces, cityLocations, localPlaces, mockJourneys, mockLiveUpdates } from '../data/mockData';

interface TransportContextType {
  searchLocations: (query: string, transportMode?: TransportMode | null, selectedLocation?: string) => Location[];
  searchJourneys: (origin: Location, destination: Location, date: string, time: string, modes: TransportMode[]) => Promise<Journey[]>;
  bookTicket: (journeyId: string) => Promise<Ticket>;
  getLiveUpdates: (routeId: string) => LiveUpdate[];
  journeys: Journey[];
  loading: boolean;
  checkMetroAvailability: (origin: Location, destination: Location) => { available: boolean; message?: string };
  clearJourneys: () => void;
}

const TransportContext = createContext<TransportContextType | null>(null);

export const useTransport = () => {
  const context = useContext(TransportContext);
  if (!context) {
    throw new Error('useTransport must be used within a TransportProvider');
  }
  return context;
};

export const TransportProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [journeys, setJourneys] = useState<Journey[]>([]);
  const [loading, setLoading] = useState(false);

  const searchLocations = (query: string, transportMode?: TransportMode | null, selectedLocation?: string): Location[] => {
    if (!query || query.length < 2) return [];
    
    const normalizedQuery = query.toLowerCase().trim();
    console.log('searchLocations called with:', { query, transportMode, selectedLocation });
    
    // Determine which location set to search based on transport mode and selected location
    let locationsToSearch: Location[] = [];
    
    if (transportMode === 'metro') {
      if (selectedLocation) {
        // For metro: Show metro stations within the selected city AND all other metro cities
        const selectedLocationNormalized = selectedLocation.toLowerCase();
        console.log('Searching metro locations for:', selectedLocationNormalized);
        
        // Get metro stations within the selected city
        const localMetroStations = metroStationsAndPlaces.filter(place => {
          const placeName = place.name.toLowerCase();
          const placeId = place.id.toLowerCase();
          
          // Check if the place belongs to the selected city
          const belongsToCity = placeName.includes(selectedLocationNormalized) || 
                 placeId.includes(selectedLocationNormalized) ||
                 (selectedLocationNormalized === 'bengaluru' && (placeName.includes('bangalore') || placeId.includes('bangalore'))) ||
                 (selectedLocationNormalized === 'bangalore' && (placeName.includes('bengaluru') || placeId.includes('bengaluru')));
          
          return belongsToCity;
        });
        
        // Also include ALL metro cities (for inter-city metro travel)
        const allMetroCities = metroAvailableCities;
        
        // Combine local stations and all metro cities
        locationsToSearch = [...localMetroStations, ...allMetroCities];
        
        console.log('Metro search - Local stations:', localMetroStations.length, 'All metro cities:', allMetroCities.length);
      } else {
        // Show only metro-available cities for selection
        locationsToSearch = metroAvailableCities;
      }
    } else if (transportMode === 'bus' || transportMode === 'train') {
      // For bus, train: show all cities, towns, villages (no location filtering)
      locationsToSearch = cityLocations;
    } else if (transportMode === 'auto' || transportMode === 'bike' || transportMode === 'taxi') {
      // For auto, bike, taxi: Show places specific to the selected location
      if (selectedLocation) {
        const selectedLocationNormalized = selectedLocation.toLowerCase();
        console.log('Searching auto/bike/taxi locations for:', selectedLocationNormalized);
        
        // Get local places within the selected city/location
        const localPlacesInCity = localPlaces.filter(place => {
          const placeName = place.name.toLowerCase();
          const placeId = place.id.toLowerCase();
          
          // Check if the place belongs to the selected city
          const belongsToCity = placeName.includes(selectedLocationNormalized) || 
                 placeId.includes(selectedLocationNormalized) ||
                 (selectedLocationNormalized === 'bengaluru' && (placeName.includes('bangalore') || placeId.includes('bangalore'))) ||
                 (selectedLocationNormalized === 'bangalore' && (placeName.includes('bengaluru') || placeId.includes('bengaluru'))) ||
                 (selectedLocationNormalized === 'vijayawada' && placeName.includes('vijayawada')) ||
                 (selectedLocationNormalized === 'guntur' && placeName.includes('guntur')) ||
                 (selectedLocationNormalized === 'tenali' && placeName.includes('tenali')) ||
                 (selectedLocationNormalized === 'delhi' && placeName.includes('delhi')) ||
                 (selectedLocationNormalized === 'mumbai' && placeName.includes('mumbai')) ||
                 (selectedLocationNormalized === 'chennai' && placeName.includes('chennai')) ||
                 (selectedLocationNormalized === 'hyderabad' && placeName.includes('hyderabad'));
          
          return belongsToCity;
        });
        
        // Get metro stations within the selected city (if it's a metro city)
        const metroStationsInCity = metroStationsAndPlaces.filter(place => {
          const placeName = place.name.toLowerCase();
          const placeId = place.id.toLowerCase();
          
          const belongsToCity = placeName.includes(selectedLocationNormalized) || 
                 placeId.includes(selectedLocationNormalized) ||
                 (selectedLocationNormalized === 'bengaluru' && (placeName.includes('bangalore') || placeId.includes('bangalore'))) ||
                 (selectedLocationNormalized === 'bangalore' && (placeName.includes('bengaluru') || placeId.includes('bengaluru')));
          
          return belongsToCity;
        });
        
        // Get the selected city itself
        const selectedCityLocation = cityLocations.filter(city => 
          city.name.toLowerCase() === selectedLocationNormalized ||
          (selectedLocationNormalized === 'bengaluru' && city.name.toLowerCase() === 'bangalore') ||
          (selectedLocationNormalized === 'bangalore' && city.name.toLowerCase() === 'bengaluru')
        );
        
        // Combine all places within the selected location
        locationsToSearch = [...localPlacesInCity, ...metroStationsInCity, ...selectedCityLocation];
        
        console.log('Auto/Bike/Taxi search - Local places:', localPlacesInCity.length, 'Metro stations:', metroStationsInCity.length, 'City:', selectedCityLocation.length);
      } else {
        // Show all cities for location selection
        locationsToSearch = [...cityLocations, ...metroAvailableCities];
      }
    } else {
      // If no mode selected, show all locations
      locationsToSearch = [...metroAvailableCities, ...cityLocations, ...localPlaces, ...metroStationsAndPlaces];
    }
    
    console.log('Total locations to search:', locationsToSearch.length);
    
    // Enhanced search that includes partial matches and common variations
    const results = locationsToSearch.filter(location => {
      const locationName = location.name.toLowerCase();
      
      // Direct match
      if (locationName.includes(normalizedQuery)) return true;
      
      // Handle common variations and abbreviations
      const variations: { [key: string]: string[] } = {
        'tenali': ['tenali railway station', 'tenali bus stand'],
        'guntur': ['guntur railway station', 'guntur bus station'],
        'vijayawada': ['vijayawada railway station', 'vijayawada airport'],
        'delhi': ['rajiv chowk', 'connaught place', 'indira gandhi airport', 'red fort'],
        'mumbai': ['chhatrapati shivaji', 'gateway of india', 'mumbai airport'],
        'bangalore': ['kempegowda', 'mg road', 'electronic city'],
        'bengaluru': ['kempegowda', 'mg road', 'electronic city'],
        'chennai': ['chennai central', 'marina beach', 'chennai airport'],
        'hyderabad': ['rajiv gandhi airport', 'hitec city', 'charminar'],
        'kolkata': ['howrah', 'victoria memorial', 'netaji subhash'],
        'pune': ['pune railway', 'pune airport', 'hinjewadi'],
        'ahmedabad': ['ahmedabad railway', 'sardar vallabhbhai'],
        'jaipur': ['jaipur railway', 'jaipur airport', 'hawa mahal'],
        'kochi': ['cochin airport', 'ernakulam', 'marine drive'],
        'lucknow': ['lucknow railway', 'lucknow airport', 'hazratganj'],
        'gurgaon': ['cyber city', 'dlf', 'mg road gurgaon']
      };
      
      // Check if query matches any variations
      for (const [key, values] of Object.entries(variations)) {
        if (normalizedQuery.includes(key) || key.includes(normalizedQuery)) {
          return values.some(variation => locationName.includes(variation.toLowerCase()));
        }
      }
      
      return false;
    });
    
    console.log('Search results:', results.length, results.map(r => r.name));
    
    // Remove duplicates based on name and coordinates
    const uniqueResults = results.filter((location, index, self) => 
      index === self.findIndex(l => 
        l.name.toLowerCase() === location.name.toLowerCase() && 
        l.coordinates[0] === location.coordinates[0] && 
        l.coordinates[1] === location.coordinates[1]
      )
    );
    
    // Sort results by relevance (exact matches first, then partial matches)
    return uniqueResults.sort((a, b) => {
      const aName = a.name.toLowerCase();
      const bName = b.name.toLowerCase();
      
      // Exact matches first
      if (aName === normalizedQuery) return -1;
      if (bName === normalizedQuery) return 1;
      
      // Starts with query
      if (aName.startsWith(normalizedQuery)) return -1;
      if (bName.startsWith(normalizedQuery)) return 1;
      
      // Contains query
      return aName.indexOf(normalizedQuery) - bName.indexOf(normalizedQuery);
    }).slice(0, 12); // Return top 12 results
  };

  const checkMetroAvailability = (origin: Location, destination: Location): { available: boolean; message?: string } => {
    // Get all metro-related locations (cities + stations)
    const allMetroLocations = [...metroAvailableCities, ...metroStationsAndPlaces];
    
    const originIsMetroLocation = allMetroLocations.some(loc => 
      loc.name.toLowerCase() === origin.name.toLowerCase() ||
      loc.id.toLowerCase() === origin.id.toLowerCase()
    );
    
    const destinationIsMetroLocation = allMetroLocations.some(loc => 
      loc.name.toLowerCase() === destination.name.toLowerCase() ||
      loc.id.toLowerCase() === destination.id.toLowerCase()
    );

    if (!originIsMetroLocation && !destinationIsMetroLocation) {
      return {
        available: false,
        message: `Metro services are not available between ${origin.name} and ${destination.name}. Metro is available in: ${metroAvailableCities.map(c => c.name).join(', ')}.`
      };
    } else if (!originIsMetroLocation) {
      return {
        available: false,
        message: `Metro services are not available from ${origin.name}. Please select a metro city or station. Available metro cities: ${metroAvailableCities.map(c => c.name).join(', ')}.`
      };
    } else if (!destinationIsMetroLocation) {
      return {
        available: false,
        message: `Metro services are not available to ${destination.name}. Please select a metro city or station. Available metro cities: ${metroAvailableCities.map(c => c.name).join(', ')}.`
      };
    }

    return { available: true };
  };

  const searchJourneys = async (
    origin: Location,
    destination: Location,
    date: string,
    time: string,
    modes: TransportMode[]
  ): Promise<Journey[]> => {
    setLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Check metro availability if metro is in selected modes
    if (modes.includes('metro')) {
      const metroCheck = checkMetroAvailability(origin, destination);
      if (!metroCheck.available) {
        // Remove metro from modes and show warning
        modes = modes.filter(mode => mode !== 'metro');
        console.warn(metroCheck.message);
        
        // If metro was the only mode, return empty with message
        if (modes.length === 0) {
          setJourneys([]);
          setLoading(false);
          alert(metroCheck.message);
          return [];
        }
      }
    }
    
    // Enhanced journey search that creates journeys even if exact matches don't exist
    let filteredJourneys = mockJourneys.filter(journey => 
      journey.origin.name.toLowerCase() === origin.name.toLowerCase() && 
      journey.destination.name.toLowerCase() === destination.name.toLowerCase()
    );
    
    // If no exact matches found, create mock journeys for the route
    if (filteredJourneys.length === 0) {
      filteredJourneys = createMockJourneysForRoute(origin, destination, modes);
    }
    
    // Apply mode filter and update journey details
    const finalJourneys = filteredJourneys
      .map(journey => ({
        ...journey,
        origin, // always use the current origin object (with up-to-date coordinates)
        destination, // always use the current destination object
        date,
        time,
        routes: journey.routes.filter(route => modes.includes(route.mode))
      }))
      .filter(journey => journey.routes.length > 0);
    
    setJourneys(finalJourneys);
    setLoading(false);
    return finalJourneys;
  };

  // Create mock journeys for any route
  const createMockJourneysForRoute = (origin: Location, destination: Location, modes: TransportMode[]): Journey[] => {
    const journeys: Journey[] = [];
    
    // Calculate distance for fare estimation
    const distance = calculateDistance(origin.coordinates, destination.coordinates);
    
    modes.forEach((mode, index) => {
      // Skip metro if not available between the locations
      if (mode === 'metro') {
        const metroCheck = checkMetroAvailability(origin, destination);
        if (!metroCheck.available) {
          return; // Skip this mode
        }
      }

      const baseFare = getBaseFareForMode(mode);
      const fare = Math.round(baseFare + (distance * 0.5)); // Distance-based pricing
      const duration = Math.round(distance * 2 + 15); // Estimated duration
      
      const journey: Journey = {
        id: `generated-${mode}-${origin.id}-${destination.id}-${index}`,
        origin,
        destination,
        date: '',
        time: '',
        totalFare: fare,
        totalDuration: duration,
        transfers: 0,
        routes: [{
          id: `route-${mode}-${origin.id}-${destination.id}`,
          mode,
          operator: getOperatorForMode(mode),
          departure: {
            location: origin,
            time: '09:00',
            platform: mode === 'metro' || mode === 'train' ? `Platform ${Math.floor(Math.random() * 10) + 1}` : undefined,
          },
          arrival: {
            location: destination,
            time: new Date(Date.now() + duration * 60000).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
            platform: mode === 'metro' || mode === 'train' ? `Platform ${Math.floor(Math.random() * 10) + 1}` : undefined,
          },
          fare,
          duration,
          stops: [],
          color: getModeColor(mode),
          vehicleDetails: {
            vehicleId: `${mode.toUpperCase()}-${Math.floor(Math.random() * 1000) + 100}`,
            capacity: getModeCapacity(mode),
            currentOccupancy: Math.floor(Math.random() * getModeCapacity(mode) * 0.8),
            accessibility: true,
            amenities: getModeAmenities(mode),
          },
        }]
      };
      
      journeys.push(journey);
    });
    
    return journeys;
  };

  // Helper functions
  const calculateDistance = (coord1: [number, number], coord2: [number, number]): number => {
    const [lon1, lat1] = coord1;
    const [lon2, lat2] = coord2;
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const getBaseFareForMode = (mode: TransportMode): number => {
    const baseFares: { [key: string]: number } = {
      metro: 18,
      bus: 15,
      train: 25,
      auto: 22,
      taxi: 28,
      bike: 8,
    };
    return baseFares[mode] || 20;
  };

  const getOperatorForMode = (mode: TransportMode): string => {
    const operators: { [key: string]: string } = {
      metro: 'Metro Rail Corporation',
      bus: 'State Road Transport Corporation',
      train: 'Indian Railways',
      auto: 'Auto Rickshaw Services',
      taxi: 'Premium Cab Services',
      bike: 'Bike Share Network',
    };
    return operators[mode] || 'Transport Service';
  };

  const getModeColor = (mode: TransportMode): string => {
    const colors: { [key: string]: string } = {
      metro: '#1e40af',
      bus: '#dc2626',
      train: '#059669',
      auto: '#fbbf24',
      bike: '#ea580c',
      taxi: '#10b981',
    };
    return colors[mode] || '#6b7280';
  };

  const getModeCapacity = (mode: TransportMode): number => {
    const capacities: { [key: string]: number } = {
      metro: 300,
      bus: 50,
      train: 400,
      auto: 3,
      taxi: 4,
      bike: 1,
    };
    return capacities[mode] || 50;
  };

  const getModeAmenities = (mode: TransportMode): string[] => {
    const amenities: { [key: string]: string[] } = {
      metro: ['WiFi', 'AC', 'USB', 'Audio', 'CCTV'],
      bus: ['AC', 'GPS', 'Low Floor', 'CCTV'],
      train: ['WiFi', 'AC', 'Food', 'Power', 'Bedding'],
      auto: ['Meter', 'Digital Pay', 'GPS'],
      taxi: ['AC', 'Digital Pay', 'GPS', 'Music'],
      bike: ['GPS', 'Mobile App', 'QR Unlock', 'Basket'],
    };
    return amenities[mode] || ['Basic Service'];
  };

  const bookTicket = async (journeyId: string): Promise<Ticket> => {
    // Simulate booking API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const ticket: Ticket = {
      id: `ticket-${Date.now()}`,
      journeyId,
      qrCode: generateQRCode(journeyId),
      status: 'active',
      validUntil: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    };
    
    return ticket;
  };

  const getLiveUpdates = (routeId: string): LiveUpdate[] => {
    return mockLiveUpdates.filter(update => update.routeId === routeId);
  };

  const generateQRCode = (journeyId: string): string => {
    // In a real app, this would generate an actual QR code
    return `QR-${journeyId}-${Date.now()}`;
  };

  const clearJourneys = () => setJourneys([]);

  return (
    <TransportContext.Provider
      value={{
        searchLocations,
        searchJourneys,
        bookTicket,
        getLiveUpdates,
        journeys,
        loading,
        checkMetroAvailability,
        clearJourneys,
      }}
    >
      {children}
    </TransportContext.Provider>
  );
};