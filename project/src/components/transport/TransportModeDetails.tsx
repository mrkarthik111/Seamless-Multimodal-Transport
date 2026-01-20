import React from 'react';
import { TransportOperator } from '../../types';
import { Phone, Globe, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';

interface TransportModeDetailsProps {
  operators: TransportOperator[];
}

export const TransportModeDetails: React.FC<TransportModeDetailsProps> = ({ operators }) => {
  return (
    <motion.div
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: 'easeOut' }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Transport Operators</h2>
        <p className="text-gray-600">Information about available transport services</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {operators.map((operator) => (
          <div key={operator.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-200">
            <div 
              className="h-20 flex items-center justify-center text-white text-4xl font-bold"
              style={{ backgroundColor: operator.color }}
            >
              <span className="text-5xl">{operator.logo}</span>
            </div>
            
            <div className="p-6">
              <div className="mb-4">
                <h3 className="text-xl font-bold text-gray-900 mb-1">{operator.name}</h3>
                <p className="text-sm text-gray-600 capitalize">{operator.mode} Service</p>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center text-sm text-gray-600">
                  <Phone className="w-4 h-4 mr-2" />
                  {operator.contact}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Globe className="w-4 h-4 mr-2" />
                  {operator.website}
                </div>
              </div>

              <div className="mb-4">
                <h4 className="font-semibold text-gray-900 mb-2 flex items-center">
                  <MapPin className="w-4 h-4 mr-1" />
                  Coverage Areas
                </h4>
                <div className="flex flex-wrap gap-1">
                  {operator.coverage.map((area, index) => (
                    <span 
                      key={index}
                      className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">Service Stats</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="text-center">
                    <div className="text-lg font-bold text-blue-600">{operator.fleet.length}</div>
                    <div className="text-gray-600">Active Vehicles</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-green-600">
                      {Math.round(operator.fleet.reduce((sum, v) => sum + (v.currentOccupancy / v.capacity), 0) / operator.fleet.length * 100)}%
                    </div>
                    <div className="text-gray-600">Avg Occupancy</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};