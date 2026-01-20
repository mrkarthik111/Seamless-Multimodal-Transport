import React, { useState } from 'react';
import { Clock, CreditCard, ArrowRight, Users } from 'lucide-react';
import { Journey } from '../../types';
import { PaymentModal } from '../payment/PaymentModal';
import { motion } from 'framer-motion';

interface JourneyResultsProps {
  journeys: Journey[];
  onJourneySelect?: (journey: Journey) => void;
}

export const JourneyResults: React.FC<JourneyResultsProps> = ({ journeys, onJourneySelect }) => {
  const [selectedJourney, setSelectedJourney] = useState<Journey | null>(null);
  const [showPayment, setShowPayment] = useState(false);

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const getTransportIcon = (mode: string) => {
    const icons = {
      metro: '🚇',
      bus: '🚌',
      train: '🚄',
      auto: '🛺',
      bike: '🚲',
      taxi: '🚖',
    };
    return icons[mode] || '🚌';
  };

  const handleBookTicket = (journey: Journey, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedJourney(journey);
    setShowPayment(true);
  };

  const handleJourneyClick = (journey: Journey) => {
    if (onJourneySelect) {
      onJourneySelect(journey);
    }
  };

  // Generate simple mock journeys if none exist
  const generateMockJourneys = () => {
    return [
      {
        id: 'mock-1',
        origin: { id: '1', name: 'Current Location', coordinates: [77.2090, 28.6328], type: 'station' as const },
        destination: { id: '2', name: 'Destination', coordinates: [77.2167, 28.6315], type: 'station' as const },
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
        totalFare: 12,
        totalDuration: 25,
        transfers: 0,
        routes: [{
          id: 'route-1',
          mode: 'bus' as const,
          operator: 'City Express',
          departure: {
            location: { id: '1', name: 'Current Location', coordinates: [77.2090, 28.6328], type: 'station' as const },
            time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
          },
          arrival: {
            location: { id: '2', name: 'Destination', coordinates: [77.2167, 28.6315], type: 'station' as const },
            time: new Date(Date.now() + 25 * 60000).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
          },
          fare: 12,
          duration: 25,
          stops: [],
          color: '#dc2626',
          vehicleDetails: {
            vehicleId: 'BUS-101',
            capacity: 50,
            currentOccupancy: 25,
            accessibility: true,
            amenities: ['AC', 'WiFi', 'GPS'],
          },
        }]
      },
      {
        id: 'mock-2',
        origin: { id: '1', name: 'Current Location', coordinates: [77.2090, 28.6328], type: 'station' as const },
        destination: { id: '2', name: 'Destination', coordinates: [77.2167, 28.6315], type: 'station' as const },
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
        totalFare: 8,
        totalDuration: 18,
        transfers: 0,
        routes: [{
          id: 'route-2',
          mode: 'metro' as const,
          operator: 'Metro Rail',
          departure: {
            location: { id: '1', name: 'Current Location', coordinates: [77.2090, 28.6328], type: 'station' as const },
            time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
          },
          arrival: {
            location: { id: '2', name: 'Destination', coordinates: [77.2167, 28.6315], type: 'station' as const },
            time: new Date(Date.now() + 18 * 60000).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
          },
          fare: 8,
          duration: 18,
          stops: [],
          color: '#1e40af',
          vehicleDetails: {
            vehicleId: 'MR-201',
            capacity: 300,
            currentOccupancy: 150,
            accessibility: true,
            amenities: ['AC', 'WiFi', 'USB'],
          },
        }]
      },
      {
        id: 'mock-3',
        origin: { id: '1', name: 'Current Location', coordinates: [77.2090, 28.6328], type: 'station' as const },
        destination: { id: '2', name: 'Destination', coordinates: [77.2167, 28.6315], type: 'station' as const },
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
        totalFare: 15,
        totalDuration: 35,
        transfers: 0,
        routes: [{
          id: 'route-3',
          mode: 'auto' as const,
          operator: 'Auto Service',
          departure: {
            location: { id: '1', name: 'Current Location', coordinates: [77.2090, 28.6328], type: 'station' as const },
            time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
          },
          arrival: {
            location: { id: '2', name: 'Destination', coordinates: [77.2167, 28.6315], type: 'station' as const },
            time: new Date(Date.now() + 35 * 60000).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
          },
          fare: 15,
          duration: 35,
          stops: [],
          color: '#fbbf24',
          vehicleDetails: {
            vehicleId: 'AUTO-301',
            capacity: 3,
            currentOccupancy: 0,
            accessibility: false,
            amenities: ['Meter', 'GPS'],
          },
        }]
      }
    ];
  };

  const displayJourneys = journeys.length > 0 ? journeys : generateMockJourneys();

  return (
    <motion.div
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: 'easeOut' }}
      className="space-y-3"
    >
      {displayJourneys.map((journey) => (
        <div 
          key={journey.id} 
          className="bg-white rounded-xl shadow-md p-4 hover:shadow-lg transition-all duration-200 cursor-pointer border border-gray-200"
          onClick={() => handleJourneyClick(journey)}
        >
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="text-2xl">
                {getTransportIcon(journey.routes[0]?.mode)}
              </div>
              <div>
                <div className="font-bold text-gray-900 text-lg">
                  {journey.routes[0]?.operator || 'Transport Service'}
                </div>
                <div className="flex items-center space-x-3 text-sm text-gray-600">
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    {formatDuration(journey.totalDuration)}
                  </div>
                  <div className="flex items-center">
                    <Users className="w-4 h-4 mr-1" />
                    {journey.routes[0]?.vehicleDetails.currentOccupancy}/{journey.routes[0]?.vehicleDetails.capacity}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-2xl font-bold text-primary-600 mb-2">
                ₹{journey.totalFare.toFixed(0)}
              </div>
              {/* Book Now button removed */}
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-gray-200">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center space-x-2">
                <span className="font-medium">{journey.routes[0]?.departure.time}</span>
                <span className="text-gray-500">{journey.origin.name}</span>
              </div>
              
              <ArrowRight className="w-4 h-4 text-gray-400" />
              
              <div className="flex items-center space-x-2">
                <span className="text-gray-500">{journey.destination.name}</span>
                <span className="font-medium">{journey.routes[0]?.arrival.time}</span>
              </div>
            </div>
          </div>
        </div>
      ))}

      {showPayment && selectedJourney && (
        <PaymentModal
          journey={selectedJourney}
          onClose={() => {
            setShowPayment(false);
            setSelectedJourney(null);
          }}
        />
      )}
    </motion.div>
  );
};