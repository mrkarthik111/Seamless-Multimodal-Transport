import React, { useEffect, useState } from 'react';
import { Car, Users, Clock, CreditCard, MapPin, Navigation, Train, User, Phone } from 'lucide-react';
import { transportOperators } from '../../data/mockData';
import { PaymentModal } from '../payment/PaymentModal';
import { motion } from 'framer-motion';
import { mockLiveUpdates, mockJourneys, cityLocations, localPlaces, metroStationsAndPlaces, metroAvailableCities } from '../../data/mockData';
import type { Journey } from '../../types';
import { notificationBus } from '../layout/Header';

interface ActiveVehiclesProps {
  operatorId: string;
  onVehicleSelect: (vehicle: any) => void;
  fromLocation?: string;
  toLocation?: string;
}

export const ActiveVehicles: React.FC<ActiveVehiclesProps> = ({ 
  operatorId, 
  onVehicleSelect,
  fromLocation = '',
  toLocation = ''
}) => {
  // Early return before any hooks
  if (!fromLocation || !toLocation) {
    return null;
  }

  const [selectedVehicle, setSelectedVehicle] = useState<any>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [paidVehicles, setPaidVehicles] = useState<string[]>([]);

  useEffect(() => {
    const paid = localStorage.getItem('paidVehicles');
    if (paid) setPaidVehicles(JSON.parse(paid));
  }, []);

  // Real-time state for vehicles
  const [liveVehicles, setLiveVehicles] = useState<any[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const operator = transportOperators.find(op => op.id === operatorId);
  
  if (!operator) {
    return (
      <div className="text-center py-8">
        <Car className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">No operator found</p>
      </div>
    );
  }

  // Generate location-specific vehicles based on from/to locations
  const generateLocationSpecificVehicles = () => {
    const vehicles = [];
    const baseOperator = operator;
    
    // Generate different vehicles based on locations
    const locationHash = `${fromLocation}-${toLocation}`.toLowerCase();
    const hashValue = locationHash.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    // Generate 3-6 vehicles based on the route
    const numVehicles = 3 + (hashValue % 4); // 3-6 vehicles
    
    for (let i = 0; i < numVehicles; i++) {
      const vehicleId = `${baseOperator.id}-${locationHash.slice(0, 3)}-${i + 1}`;
      const occupancy = 20 + (hashValue + i) % 60; // 20-80% occupancy
      const capacity = baseOperator.fleet[0]?.capacity || 50;
      
      vehicles.push({
        vehicleId,
        capacity,
        currentOccupancy: Math.floor((occupancy / 100) * capacity),
        accessibility: true,
        amenities: baseOperator.fleet[0]?.amenities || ['AC', 'GPS'],
        nextMaintenance: '2024-02-15',
        locationSpecific: true,
        fromLocation,
        toLocation
      });
    }
    
    return vehicles;
  };

  const getOccupancyColor = (occupancy: number, capacity: number) => {
    const percentage = (occupancy / capacity) * 100;
    if (percentage < 50) return 'text-green-600 bg-green-100';
    if (percentage < 80) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  // Fixed base fares - consistent throughout the app
  const getBaseFare = (mode: string) => {
    const baseFares: { [key: string]: number } = {
      metro: 18,
      bus: 15,
      train: 25,
      auto: 22,
      taxi: 28,
      bike: 13,
    };
    return baseFares[mode] || 20;
  };

  const getEstimatedFare = (mode: string, distance: number = 1) => {
    const baseFare = getBaseFare(mode);
    // Use a fixed multiplier for consistency
    const distanceFare = distance * 1.5;
    return Math.round(baseFare + distanceFare);
  };

  // Generate train names and numbers based on location
  const getTrainDetails = (vehicleId: string, fromLocation: string, toLocation: string) => {
    const trainNames = [
      'Vande Bharat Express',
      'Rajdhani Express', 
      'Shatabdi Express',
      'Duronto Express',
      'Gatimaan Express',
      'Tejas Express'
    ];
    const trainNumbers = ['12001', '12002', '12003', '12004', '12005', '12006'];
    const locationHash = `${fromLocation}-${toLocation}`.toLowerCase();
    const hashValue = locationHash.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const index = hashValue % trainNames.length;
    return {
      name: trainNames[index],
      number: trainNumbers[index]
    };
  };

  // Generate realistic owner names and number plates for auto/bike/taxi based on location
  const getOwnerDetails = (vehicleId: string, mode: string, fromLocation: string, toLocation: string) => {
    const ownerNames = [
      'Rajesh Kumar',
      'Suresh Sharma', 
      'Amit Singh',
      'Vikash Yadav',
      'Ravi Gupta',
      'Manoj Verma',
      'Deepak Patel',
      'Sanjay Joshi',
      'Ramesh Yadav',
      'Prakash Reddy'
    ];
    
    const numberPlates: { [key: string]: string[] } = {
      auto: ['AP 09 AR 1234', 'AP 09 AR 5678', 'AP 09 AR 9012', 'AP 09 AR 3456', 'TN 01 AU 7890', 'KA 03 AU 2345'],
      bike: ['AP 09 EB 7890', 'AP 09 EB 2345', 'AP 09 EB 6789', 'AP 09 EB 0123', 'TN 01 EB 4567', 'KA 03 EB 8901'],
      taxi: ['AP 09 PC 4567', 'AP 09 PC 8901', 'AP 09 PC 2345', 'AP 09 PC 6789', 'TN 01 PC 1234', 'KA 03 PC 5678']
    };
    
    const phoneNumbers = [
      '+91 98765 43210',
      '+91 87654 32109',
      '+91 76543 21098',
      '+91 65432 10987',
      '+91 54321 09876',
      '+91 43210 98765'
    ];
    
    const locationHash = `${fromLocation}-${toLocation}`.toLowerCase();
    const hashValue = locationHash.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const index = hashValue % ownerNames.length;
    const plateIndex = hashValue % (numberPlates[mode]?.length || 1);
    const phoneIndex = hashValue % phoneNumbers.length;
    
    return {
      ownerName: ownerNames[index],
      numberPlate: numberPlates[mode]?.[plateIndex] || 'Unknown',
      phoneNumber: phoneNumbers[phoneIndex]
    };
  };

  // Generate bus service names based on location
  const getBusServiceName = (vehicleId: string, fromLocation: string, toLocation: string) => {
    const serviceNames = [
      'Express City Service',
      'Metro Link Express',
      'Airport Shuttle',
      'Inter-City Express',
      'Local City Service',
      'Premium AC Service'
    ];
    const locationHash = `${fromLocation}-${toLocation}`.toLowerCase();
    const hashValue = locationHash.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const index = hashValue % serviceNames.length;
    return serviceNames[index];
  };

  // Generate metro line names based on location
  const getMetroLineDetails = (vehicleId: string, fromLocation: string, toLocation: string) => {
    const lineDetails = [
      { name: 'Blue Line Express', code: 'BL', color: '#1e40af' },
      { name: 'Red Line Metro', code: 'RL', color: '#dc2626' },
      { name: 'Yellow Line Service', code: 'YL', color: '#fbbf24' },
      { name: 'Green Line Express', code: 'GL', color: '#059669' },
      { name: 'Purple Line Metro', code: 'PL', color: '#7c3aed' },
      { name: 'Orange Line Service', code: 'OL', color: '#ea580c' }
    ];
    const locationHash = `${fromLocation}-${toLocation}`.toLowerCase();
    const hashValue = locationHash.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const index = hashValue % lineDetails.length;
    return lineDetails[index];
  };

  const handleVehicleClick = (vehicle: any) => {
    // Prevent payment modal for already paid vehicles
    if (paidVehicles.includes(vehicle.vehicleId)) return;
    // Use the same fare as shown in the card, with train logic
    const avgFare = getAvgFare(vehicle);
    
    const mockJourney = {
      id: `journey-${vehicle.vehicleId}`,
      origin: { id: '1', name: fromLocation || 'Your Location', coordinates: [77.2090, 28.6328], type: 'station' as const },
      destination: { id: '2', name: toLocation || 'Destination', coordinates: [77.2167, 28.6315], type: 'station' as const },
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
      totalFare: avgFare,
      totalDuration: Math.floor(getDistanceKm(fromLocation, toLocation) / 2) + 10,
      transfers: 0,
      routes: [{
        id: `route-${vehicle.vehicleId}`,
        mode: operator.mode,
        operator: operator.name,
        departure: {
          location: { id: '1', name: fromLocation || 'Your Location', coordinates: [77.2090, 28.6328], type: 'station' as const },
          time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
        },
        arrival: {
          location: { id: '2', name: toLocation || 'Destination', coordinates: [77.2167, 28.6315], type: 'station' as const },
          time: new Date(Date.now() + (Math.floor(getDistanceKm(fromLocation, toLocation) / 2) + 10) * 60000).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
        },
        fare: avgFare,
        duration: Math.floor(getDistanceKm(fromLocation, toLocation) / 2) + 10,
        stops: [],
        color: operator.color,
        vehicleDetails: vehicle,
      }]
    };

    // Trigger notification
    notificationBus.notify(`Booking confirmed for ${operator.mode.toUpperCase()} from ${fromLocation} to ${toLocation}`);

    setSelectedVehicle(mockJourney);
    setShowPayment(true);
    onVehicleSelect(vehicle);
  };

  const renderVehicleCard = (vehicle: any, index?: number) => {
    const distance = getDistanceKm(fromLocation, toLocation);
    const avgFare = getAvgFare(vehicle);
    const { base, perKm } = getFareDetails(operator.mode);
    const estimatedTime = Math.floor(15 / 3) + Math.floor(Math.random() * 5) + 3;

    // Use live data if available
    const live = liveVehicles[index ?? 0] || vehicle;

    // Different display based on transport mode
    if (operator.mode === 'train') {
      // Use the real train info from vehicle
      const nextTime = live.nextTime;
      const liveUpdate = getLiveUpdate(vehicle);
      return (
        <div 
          key={vehicle.vehicleId} 
          className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-all duration-200 cursor-pointer hover:border-primary-300 bg-gradient-to-r from-white to-green-50 relative"
          onClick={() => handleVehicleClick(vehicle)}
        >
          {/* Live badge */}
          <span className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-0.5 rounded-full">Live</span>
          {/* Paid badge */}
          {paidVehicles.includes(vehicle.vehicleId) && (
            <span className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">Paid</span>
          )}
          {/* Live update banner */}
          {liveUpdate && (
            <div className="mb-2 p-2 bg-yellow-100 text-yellow-800 text-xs rounded flex items-center gap-2">
              ⚠️ {liveUpdate.message}
            </div>
          )}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              <Train className="w-8 h-8 text-blue-600" />
              <div>
                <h3 className="font-semibold text-gray-900">{vehicle.name}</h3>
                <p className="text-sm text-gray-600">Train #{vehicle.number}</p>
                <p className="text-xs text-gray-500">Dep: {vehicle.dep} | Arr: {vehicle.arr}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-primary-600" title={`Base: ₹${base} + ₹${perKm}/km × ${distance} km`}>₹{avgFare}</p>
              <p className="text-sm text-gray-500">{estimatedTime} min</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-gray-500" />
              <span className="text-gray-700">{fromLocation}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Navigation className="w-4 h-4 text-gray-500" />
              <span className="text-gray-700">{toLocation}</span>
            </div>
          </div>
          <div className="text-xs text-gray-500 mt-1">Distance: {distance} km</div>
          
          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4 text-gray-500" />
              <span className={`text-xs px-2 py-1 rounded-full ${getOccupancyColor(live.currentOccupancy, live.capacity)}`}>
                {live.currentOccupancy}/{live.capacity} seats
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-gray-500" />
              <span className="text-xs text-gray-600">Next: {nextTime} min</span>
            </div>
          </div>
          <div className="mt-2 text-right text-xs text-gray-400">Last updated: {lastUpdated.toLocaleTimeString()}</div>
        </div>
      );
    }

    if (operator.mode === 'bus') {
      const nextTime = live.nextTime;
      const liveUpdate = getLiveUpdate(vehicle);
      return (
        <div 
          key={vehicle.vehicleId} 
          className={`border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-all duration-200 cursor-pointer hover:border-primary-300 bg-gradient-to-r from-white to-red-50 relative ${paidVehicles.includes(vehicle.vehicleId) ? 'opacity-60 pointer-events-none' : ''}`}
          onClick={() => handleVehicleClick(vehicle)}
        >
          {/* Live badge */}
          <span className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-0.5 rounded-full">Live</span>
          {/* Paid badge */}
          {paidVehicles.includes(vehicle.vehicleId) && (
            <span className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">Paid</span>
          )}
          {/* Live update banner */}
          {liveUpdate && (
            <div className="mb-2 p-2 bg-yellow-100 text-yellow-800 text-xs rounded flex items-center gap-2">
              ⚠️ {liveUpdate.message}
            </div>
          )}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              <Car className="w-8 h-8 text-red-600" />
              <div>
                <h3 className="font-semibold text-gray-900">{vehicle.name}</h3>
                <p className="text-sm text-gray-600">Bus #{vehicle.number}</p>
                <p className="text-xs text-gray-500">Dep: {vehicle.dep} | Arr: {vehicle.arr}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-primary-600" title={`Base: ₹${base} + ₹${perKm}/km × ${distance} km`}>₹{avgFare}</p>
              <p className="text-sm text-gray-500">{estimatedTime} min</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-gray-500" />
              <span className="text-gray-700">{fromLocation}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Navigation className="w-4 h-4 text-gray-500" />
              <span className="text-gray-700">{toLocation}</span>
            </div>
          </div>
          <div className="text-xs text-gray-500 mt-1">Distance: {distance} km</div>
          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4 text-gray-500" />
              <span className={`text-xs px-2 py-1 rounded-full ${getOccupancyColor(live.currentOccupancy, live.capacity)}`}>
                {live.currentOccupancy}/{live.capacity} seats
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-gray-500" />
              <span className="text-xs text-gray-600">Next: {nextTime} min</span>
            </div>
          </div>
          <div className="mt-2 text-right text-xs text-gray-400">Last updated: {lastUpdated.toLocaleTimeString()}</div>
        </div>
      );
    }

    if (operator.mode === 'metro') {
      const nextTime = live.nextTime;
      const liveUpdate = getLiveUpdate(vehicle);
      return (
        <div 
          key={vehicle.vehicleId} 
          className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-all duration-200 cursor-pointer hover:border-primary-300 bg-blue-50 relative"
          onClick={() => handleVehicleClick(vehicle)}
        >
          {/* Live badge */}
          <span className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-0.5 rounded-full">Live</span>
          {/* Paid badge */}
          {paidVehicles.includes(vehicle.vehicleId) && (
            <span className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">Paid</span>
          )}
          {/* Live update banner */}
          {liveUpdate && (
            <div className="mb-2 p-2 bg-yellow-100 text-yellow-800 text-xs rounded flex items-center gap-2">
              ⚠️ {liveUpdate.message}
            </div>
          )}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: '#1e40af' }}>
                🚇
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{vehicle.name}</h3>
                <p className="text-sm text-gray-600">Line {vehicle.code}</p>
                <p className="text-xs text-gray-500">Dep: {vehicle.dep} | Arr: {vehicle.arr}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-primary-600" title={`Base: ₹${base} + ₹${perKm}/km × ${distance} km`}>₹{avgFare}</p>
              <p className="text-sm text-gray-500">{estimatedTime} min</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-gray-500" />
              <span className="text-gray-700">{fromLocation}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Navigation className="w-4 h-4 text-gray-500" />
              <span className="text-gray-700">{toLocation}</span>
            </div>
          </div>
          <div className="text-xs text-gray-500 mt-1">Distance: {distance} km</div>
          <div className="mt-3 flex items-center justify-end">
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-gray-500" />
              <span className="text-xs text-gray-600">Next: {nextTime} min</span>
            </div>
          </div>
          <div className="mt-2 text-right text-xs text-gray-400">Last updated: {lastUpdated.toLocaleTimeString()}</div>
        </div>
      );
    }

    // Auto, Bike, Taxi - show driver details
    const ownerDetails = getOwnerDetails(vehicle.vehicleId, operator.mode, fromLocation, toLocation);
    const nextTime = live.eta;
    const liveUpdate = getLiveUpdate(vehicle);
    return (
      <div 
        key={vehicle.vehicleId} 
        className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-all duration-200 cursor-pointer hover:border-primary-300 bg-gradient-to-r from-white to-yellow-50 relative"
        onClick={() => handleVehicleClick(vehicle)}
      >
        {/* Live badge */}
        <span className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-0.5 rounded-full">Live</span>
        {/* Paid badge */}
        {paidVehicles.includes(vehicle.vehicleId) && (
          <span className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">Paid</span>
        )}
        {/* Live update banner */}
        {liveUpdate && (
          <div className="mb-2 p-2 bg-yellow-100 text-yellow-800 text-xs rounded flex items-center gap-2">
            ⚠️ {liveUpdate.message}
          </div>
        )}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
              <User className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{vehicle.name}</h3>
              <p className="text-sm text-gray-600">{vehicle.plate}</p>
              <p className="text-xs text-gray-500">Phone: {vehicle.phone}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-primary-600">₹{avgFare}</p>
            <p className="text-sm text-gray-500">{estimatedTime} min</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center space-x-2">
            <MapPin className="w-4 h-4 text-gray-500" />
            <span className="text-gray-700">{fromLocation}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Navigation className="w-4 h-4 text-gray-500" />
            <span className="text-gray-700">{toLocation}</span>
          </div>
        </div>
        
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Phone className="w-4 h-4 text-gray-500" />
            <span className="text-xs text-gray-600">{vehicle.phone}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-gray-500" />
            <span className="text-xs text-gray-600">ETA: {nextTime} min</span>
          </div>
        </div>
        <div className="mt-2 text-right text-xs text-gray-400">Last updated: {lastUpdated.toLocaleTimeString()}</div>
      </div>
    );
  };

  // Helper to get coordinates for a location name
  const getCoordinates = (name: string): [number, number] | null => {
    const allPlaces = [
      ...cityLocations,
      ...localPlaces,
      ...metroStationsAndPlaces,
      ...metroAvailableCities,
    ];
    const found = allPlaces.find(loc => loc.name.toLowerCase() === name.toLowerCase());
    return found ? found.coordinates : null;
  };

  // Haversine formula to calculate distance between two lat/lng points (in km)
  const getDistanceKm = (from: string, to: string): number => {
    const fromCoords = getCoordinates(from);
    const toCoords = getCoordinates(to);
    if (!fromCoords || !toCoords) return 5; // fallback to 5km if not found
    const [lon1, lat1] = fromCoords;
    const [lon2, lat2] = toCoords;
    const R = 6371; // km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.max(1, Math.round(R * c)); // at least 1km
  };

  // Helper to get base fare and per km rate for tooltip
  const getFareDetails = (mode: string) => {
    const baseFares: { [key: string]: number } = {
      metro: 18,
      bus: 15,
      train: 25,
      auto: 22,
      taxi: 28,
      bike: 13,
    };
    const perKm: { [key: string]: number } = {
      metro: 1.5,
      bus: 1.5,
      train: 1.5,
      auto: 1.5,
      taxi: 1.5,
      bike: 1.5,
    };
    return { base: baseFares[mode] || 20, perKm: perKm[mode] || 1.5 };
  };

  // Realistic tiered/slab fare algorithm for all modes
  const getRealisticFare = (mode: string, distance: number) => {
    let base = 0, perKm = 0;
    if (mode === 'bus') {
      base = 10;
      if (distance <= 20) perKm = 1.0;
      else if (distance <= 100) perKm = 0.7;
      else perKm = 0.3;
    } else if (mode === 'train') {
      base = 10;
      if (distance <= 20) perKm = 1.0;
      else if (distance <= 100) perKm = 0.7;
      else perKm = 0.3;
    } else if (mode === 'metro') {
      base = 8;
      if (distance <= 20) perKm = 1.0;
      else if (distance <= 100) perKm = 0.5;
      else perKm = 0.2;
    } else if (mode === 'auto') {
      base = 15;
      perKm = 5;
    } else if (mode === 'taxi') {
      base = 20;
      perKm = 7;
    } else if (mode === 'bike') {
      base = 8;
      perKm = 3;
    } else {
      base = 10;
      perKm = 1;
    }
    const fare = Math.max(5, base + perKm * distance);
    return Math.round(fare);
  };

  // Helper to get average fare for the mode and route
  const getAvgFare = (vehicle?: any) => {
    const distance = getDistanceKm(fromLocation, toLocation);
    let fare = getRealisticFare(operator.mode, distance);
    // Special fare logic for all modes
    if (operator.mode === 'train' && vehicle && vehicle.name) {
      if (vehicle.name.toLowerCase().includes('vande bharat')) {
        fare += 100;
      } else if (vehicle.name.toLowerCase().includes('express')) {
        fare += 10;
      } // 'Passenger' gets no change
    } else if (operator.mode === 'bus' && vehicle && vehicle.name) {
      const name = vehicle.name.toLowerCase();
      if (name.includes('ac')) {
        fare += 10;
      } else if (name.includes('express')) {
        fare += 5;
      } else if (name.includes('shuttle')) {
        fare += 3;
      } // 'Local' gets no change
    } else if (operator.mode === 'metro' && vehicle && vehicle.name) {
      const name = vehicle.name.toLowerCase();
      if (name.includes('express')) {
        fare += 5;
      } else if (name.includes('line')) {
        fare += 2;
      }
    } else if (operator.mode === 'auto' && vehicle && vehicle.name) {
      const name = vehicle.name.toLowerCase();
      if (name.includes('premium')) {
        fare += 5;
      }
    } else if (operator.mode === 'taxi' && vehicle && vehicle.name) {
      const name = vehicle.name.toLowerCase();
      if (name.includes('ac')) {
        fare += 10;
      } else if (name.includes('prime')) {
        fare += 15;
      }
    } else if (operator.mode === 'bike' && vehicle && vehicle.name) {
      const name = vehicle.name.toLowerCase();
      if (name.includes('premium')) {
        fare += 5;
      }
    }
    return fare;
  };

  // Helper to get a deterministic hash for a route
  const getRouteHash = (from: string, to: string) => {
    const str = `${from}-${to}`.toLowerCase();
    return str.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  };

  // For train mode, generate a list of different trains for the route
  const getTrainListForRoute = () => {
    const pool = [
      { name: 'Duronto Express', number: '12004', dep: '09:00', arr: '09:25' },
      { name: 'Vande Bharat Express', number: '12001', dep: '10:00', arr: '10:25' },
      { name: 'Shatabdi Express', number: '12003', dep: '11:00', arr: '11:25' },
      { name: 'Rajdhani Express', number: '12002', dep: '12:00', arr: '12:25' },
      { name: 'Tejas Express', number: '12006', dep: '13:00', arr: '13:25' },
      { name: 'Gatimaan Express', number: '12005', dep: '14:00', arr: '14:25' },
      { name: 'Jan Shatabdi', number: '12007', dep: '15:00', arr: '15:25' },
      { name: 'Intercity Express', number: '12008', dep: '16:00', arr: '16:25' },
      { name: 'Garib Rath Express', number: '12201', dep: '17:00', arr: '17:30' },
      { name: 'Humsafar Express', number: '12202', dep: '18:00', arr: '18:30' },
      { name: 'Double Decker Express', number: '12203', dep: '19:00', arr: '19:30' },
      { name: 'Antyodaya Express', number: '12204', dep: '20:00', arr: '20:30' },
      { name: 'Passenger', number: '52201', dep: '21:00', arr: '21:50' },
      { name: 'MEMU Passenger', number: '52202', dep: '22:00', arr: '22:50' },
      { name: 'DEMU Passenger', number: '52203', dep: '23:00', arr: '23:50' },
      { name: 'Superfast Express', number: '12345', dep: '06:00', arr: '06:40' },
      { name: 'Mail Express', number: '12346', dep: '07:00', arr: '07:50' },
      { name: 'Jan Sadharan Express', number: '12347', dep: '08:00', arr: '08:50' },
      { name: 'Uday Express', number: '22666', dep: '05:00', arr: '05:45' },
      { name: 'Yuva Express', number: '12249', dep: '04:00', arr: '04:50' },
    ];
    const hash = getRouteHash(fromLocation, toLocation);
    // Pick a deterministic subset based on hash
    const start = hash % (pool.length - 3);
    const count = 3 + (hash % 3); // 3-5 trains
    return pool.slice(start, start + count);
  };

  // For bus mode, generate a list of different buses for the route
  const getBusListForRoute = () => {
    const pool = [
      { name: 'Express City Service', number: 'B101', dep: '09:10', arr: '09:55' },
      { name: 'Metro Link Express', number: 'B102', dep: '10:20', arr: '11:05' },
      { name: 'Airport Shuttle', number: 'B103', dep: '11:30', arr: '12:15' },
      { name: 'Inter-City Express', number: 'B104', dep: '12:40', arr: '13:25' },
      { name: 'Local City Service', number: 'B105', dep: '13:50', arr: '14:35' },
      { name: 'Premium AC Service', number: 'B106', dep: '15:00', arr: '15:45' },
      { name: 'Superfast Deluxe', number: 'B107', dep: '16:10', arr: '16:55' },
      { name: 'Night Rider', number: 'B108', dep: '17:20', arr: '18:05' },
    ];
    const hash = getRouteHash(fromLocation, toLocation);
    const start = hash % (pool.length - 3);
    const count = 3 + (hash % 3);
    return pool.slice(start, start + count);
  };

  // For metro mode, generate a list of different metro lines/services for the route
  const getMetroListForRoute = () => {
    const pool = [
      { name: 'Blue Line Express', code: 'BL', dep: '09:05', arr: '09:25' },
      { name: 'Red Line Metro', code: 'RL', dep: '09:20', arr: '09:40' },
      { name: 'Yellow Line Service', code: 'YL', dep: '09:35', arr: '09:55' },
      { name: 'Green Line Express', code: 'GL', dep: '09:50', arr: '10:10' },
      { name: 'Purple Line Metro', code: 'PL', dep: '10:05', arr: '10:25' },
      { name: 'Orange Line Service', code: 'OL', dep: '10:20', arr: '10:40' },
      { name: 'Pink Line', code: 'PK', dep: '10:35', arr: '10:55' },
      { name: 'Silver Line', code: 'SL', dep: '10:50', arr: '11:10' },
    ];
    const hash = getRouteHash(fromLocation, toLocation);
    const start = hash % (pool.length - 3);
    const count = 3 + (hash % 3);
    return pool.slice(start, start + count);
  };

  // For auto/taxi/bike, generate a list of different drivers/vehicles for the route
  const getLocalVehicleListForRoute = (mode: string) => {
    const names = [
      'Rajesh Kumar', 'Suresh Sharma', 'Amit Singh', 'Vikash Yadav', 'Ravi Gupta', 'Manoj Verma',
      'Deepak Patel', 'Sanjay Joshi', 'Ramesh Yadav', 'Prakash Reddy',
    ];
    const plates: { [key: string]: string[] } = {
      auto: ['AP 09 AR 1234', 'AP 09 AR 5678', 'AP 09 AR 9012', 'AP 09 AR 3456', 'TN 01 AU 7890', 'KA 03 AU 2345'],
      bike: ['AP 09 EB 7890', 'AP 09 EB 2345', 'AP 09 EB 6789', 'AP 09 EB 0123', 'TN 01 EB 4567', 'KA 03 EB 8901'],
      taxi: ['AP 09 PC 4567', 'AP 09 PC 8901', 'AP 09 PC 2345', 'AP 09 PC 6789', 'TN 01 PC 1234', 'KA 03 PC 5678']
    };
    const phoneNumbers = [
      '+91 98765 43210', '+91 87654 32109', '+91 76543 21098', '+91 65432 10987', '+91 54321 09876', '+91 43210 98765'
    ];
    const pool = Array.from({ length: 8 }, (_, idx) => ({
      name: names[idx % names.length],
      plate: plates[mode][idx % plates[mode].length],
      phone: phoneNumbers[idx % phoneNumbers.length],
      eta: 2 + idx * 2,
    }));
    const hash = getRouteHash(fromLocation, toLocation);
    const start = hash % (pool.length - 3);
    const count = 3 + (hash % 3);
    return pool.slice(start, start + count);
  };

  // Generate location-specific vehicles
  let locationVehicles = generateLocationSpecificVehicles();
  // For train mode, override with real train list
  if (operator.mode === 'train') {
    const trainList = getTrainListForRoute();
    locationVehicles = trainList.map((train, idx) => ({
      vehicleId: `train-${train.number}`,
      name: train.name,
      number: train.number,
      dep: train.dep,
      arr: train.arr,
      capacity: 400,
      currentOccupancy: 200 + idx * 3,
      accessibility: true,
      amenities: ['WiFi', 'AC', 'CCTV'],
      nextMaintenance: '2024-02-15',
      fromLocation,
      toLocation,
      locationSpecific: true,
    }));
  }
  // For bus mode, override with real bus list
  if (operator.mode === 'bus') {
    const busList = getBusListForRoute();
    locationVehicles = busList.map((bus, idx) => ({
      vehicleId: `bus-${bus.number}`,
      name: bus.name,
      number: bus.number,
      dep: bus.dep,
      arr: bus.arr,
      capacity: 50,
      currentOccupancy: 20 + idx * 5,
      accessibility: true,
      amenities: ['AC', 'Low Floor', 'GPS', 'CCTV'],
      nextMaintenance: '2024-02-10',
      fromLocation,
      toLocation,
      locationSpecific: true,
    }));
  }
  // For metro mode, override with real metro list
  if (operator.mode === 'metro') {
    const metroList = getMetroListForRoute();
    locationVehicles = metroList.map((metro, idx) => ({
      vehicleId: `metro-${metro.code}`,
      name: metro.name,
      code: metro.code,
      dep: metro.dep,
      arr: metro.arr,
      capacity: 300,
      currentOccupancy: 60 + idx * 7,
      accessibility: true,
      amenities: ['WiFi', 'AC', 'CCTV'],
      nextMaintenance: '2024-02-15',
      fromLocation,
      toLocation,
      locationSpecific: true,
    }));
  }
  // For auto/taxi/bike, override with real local vehicle list
  if (['auto', 'taxi', 'bike'].includes(operator.mode)) {
    const localList = getLocalVehicleListForRoute(operator.mode);
    locationVehicles = localList.map((v, idx) => ({
      vehicleId: `${operator.mode}-${v.plate}`,
      name: v.name,
      plate: v.plate,
      phone: v.phone,
      eta: v.eta,
      capacity: 4,
      currentOccupancy: 1 + idx,
      accessibility: true,
      amenities: ['AC'],
      nextMaintenance: '2024-02-15',
      fromLocation,
      toLocation,
      locationSpecific: true,
    }));
  }

  // Simulate real-time updates
  useEffect(() => {
    // Initialize with base vehicles
    setLiveVehicles(
      locationVehicles.map((v, idx) => ({
        ...v,
        nextTime: 2 + idx * 2,
        currentOccupancy: v.currentOccupancy,
      }))
    );
    setLastUpdated(new Date());
    const interval = setInterval(() => {
      setLiveVehicles((prev) =>
        prev.map((v, idx) => {
          // Simulate occupancy change (except for metro, if you want to keep it static, skip this for metro)
          let newOccupancy = v.currentOccupancy;
          if (operator.mode !== 'metro') {
            const delta = Math.floor(Math.random() * 5) - 2; // -2 to +2
            newOccupancy = Math.max(0, Math.min(v.capacity, v.currentOccupancy + delta));
          }
          // Simulate nextTime countdown
          let newNextTime = v.nextTime - 1;
          if (newNextTime <= 0) newNextTime = 2 + idx * 2 + Math.floor(Math.random() * 3); // reset
          return {
            ...v,
            currentOccupancy: newOccupancy,
            nextTime: newNextTime,
          };
        })
      );
      setLastUpdated(new Date());
    }, 5000);
    return () => clearInterval(interval);
    // eslint-disable-next-line
  }, [operatorId, fromLocation, toLocation]);

  // Helper to get live update for a vehicle
  const getLiveUpdate = (vehicle: any) => {
    // For demo, match by mode and from/to
    if (!mockLiveUpdates) return null;
    return mockLiveUpdates.find((u) => {
      // You can enhance this logic to match more precisely
      return (
        u.message.toLowerCase().includes(operator.mode) &&
        (fromLocation && u.message.toLowerCase().includes(fromLocation.toLowerCase()))
      );
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">
          Active {operator.mode.charAt(0).toUpperCase() + operator.mode.slice(1)} Vehicles
        </h3>
        <div className="text-sm text-gray-500">
          {locationVehicles.length} vehicles available
        </div>
      </div>
      
      <div className="flex flex-col gap-4 items-center">
        {liveVehicles.map((vehicle, idx) => (
          <motion.div
            key={vehicle.vehicleId}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-xs"
          >
            {renderVehicleCard(vehicle, idx)}
          </motion.div>
        ))}
      </div>

      {showPayment && selectedVehicle && (
        <PaymentModal
          journey={selectedVehicle}
          onClose={() => setShowPayment(false)}
        />
      )}
    </div>
  );
};