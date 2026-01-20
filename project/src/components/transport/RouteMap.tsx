import React, { useEffect, useRef } from 'react';
import { Journey } from '../../types';
import { motion } from 'framer-motion';

interface RouteMapProps {
  journeys: Journey[];
  selectedJourney?: Journey | null;
  fromLocation?: string;
  toLocation?: string;
  onOriginChange?: (coords: [number, number]) => void;
  onDestinationChange?: (coords: [number, number]) => void;
}

export const RouteMap: React.FC<RouteMapProps> = ({ journeys, selectedJourney, fromLocation, toLocation, onOriginChange, onDestinationChange }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  // User-friendly check for valid journeys and coordinates
  const hasValidJourney = journeys.length > 0 &&
    journeys[0].origin?.coordinates?.length === 2 &&
    journeys[0].destination?.coordinates?.length === 2 &&
    typeof journeys[0].origin.coordinates[0] === 'number' &&
    typeof journeys[0].origin.coordinates[1] === 'number' &&
    typeof journeys[0].destination.coordinates[0] === 'number' &&
    typeof journeys[0].destination.coordinates[1] === 'number';

  if (!hasValidJourney) {
    return (
      <div className="w-full h-64 flex items-center justify-center bg-gray-100 rounded-xl border border-gray-200 text-gray-500 text-lg">
        No route found for the selected mode and locations.
      </div>
    );
  }

  useEffect(() => {
    // Load Leaflet dynamically
    const loadLeaflet = async () => {
      if (typeof window === 'undefined') return;

      // Check if Leaflet is already loaded
      if (!(window as any).L) {
        // Load Leaflet CSS
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);

        // Load Leaflet JS
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.onload = () => initializeMap();
        document.head.appendChild(script);
      } else {
        initializeMap();
      }
    };

    const initializeMap = () => {
      if (!mapRef.current) return;

      // Remove existing map if it exists
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      const L = (window as any).L;
      
      // Default center (India)
      let center = [20.5937, 78.9629]; // Center of India
      let zoom = 5;

      // If we have journeys, center on the first journey
      if (journeys.length > 0) {
        const journey = selectedJourney || journeys[0];
        const originLat = journey.origin.coordinates[1];
        const originLng = journey.origin.coordinates[0];
        const destLat = journey.destination.coordinates[1];
        const destLng = journey.destination.coordinates[0];
        
        // Calculate center point between origin and destination
        center = [(originLat + destLat) / 2, (originLng + destLng) / 2];
        
        // Calculate appropriate zoom level based on distance
        const distance = Math.sqrt(
          Math.pow(destLat - originLat, 2) + Math.pow(destLng - originLng, 2)
        );
        
        if (distance < 0.1) zoom = 13; // Very close locations
        else if (distance < 0.5) zoom = 11; // City level
        else if (distance < 2) zoom = 9; // Regional level
        else if (distance < 5) zoom = 7; // State level
        else zoom = 6; // Multi-state level
      }

      // Initialize map
      const map = L.map(mapRef.current).setView(center, zoom);

      // Add OpenStreetMap tiles (free, no API key required)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      // Add markers and routes if journeys exist
      if (journeys.length > 0) {
        const bounds = L.latLngBounds([]);
        
        journeys.forEach((journey, index) => {
          const isSelected = selectedJourney?.id === journey.id;
          const opacity = isSelected ? 1.0 : 0.7;
          const routeColor = getRouteColor(journey.routes[0]?.mode || 'bus');
          const mode = journey.routes[0]?.mode;
          const draggable = ['auto', 'bike', 'taxi'].includes(mode);

          // Origin marker
          const originIcon = L.divIcon({
            html: `<div style="background-color: #10b981; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; display: flex; align-items: center; justify-content: center; color: white; font-size: 14px; font-weight: bold; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">A</div>`,
            iconSize: [24, 24],
            className: 'custom-marker'
          });

          const originMarker = L.marker([journey.origin.coordinates[1], journey.origin.coordinates[0]], { icon: originIcon, draggable })
            .addTo(map)
            .bindPopup(`
              <div style="font-family: system-ui; padding: 12px; min-width: 200px;">
                <div style="display: flex; align-items: center; margin-bottom: 8px;">
                  <div style="background-color: #10b981; width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; margin-right: 8px;">A</div>
                  <strong style="color: #10b981;">ORIGIN</strong>
                </div>
                <div style="font-size: 16px; font-weight: bold; margin-bottom: 4px;">${journey.origin.name}</div>
                <div style="color: #6b7280; font-size: 14px;">📍 Starting Point</div>
                ${fromLocation ? `<div style="color: #3b82f6; font-size: 12px; margin-top: 4px;">🔍 Searched: "${fromLocation}"</div>` : ''}
              </div>
            `);
          if (draggable && onOriginChange) {
            originMarker.on('dragend', (e: any) => {
              const latlng = e.target.getLatLng();
              onOriginChange([latlng.lng, latlng.lat]);
            });
          }

          // Destination marker
          const destIcon = L.divIcon({
            html: `<div style="background-color: #dc2626; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; display: flex; align-items: center; justify-content: center; color: white; font-size: 14px; font-weight: bold; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">B</div>`,
            iconSize: [24, 24],
            className: 'custom-marker'
          });

          const destMarker = L.marker([journey.destination.coordinates[1], journey.destination.coordinates[0]], { icon: destIcon, draggable })
            .addTo(map)
            .bindPopup(`
              <div style="font-family: system-ui; padding: 12px; min-width: 200px;">
                <div style="display: flex; align-items: center; margin-bottom: 8px;">
                  <div style="background-color: #dc2626; width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; margin-right: 8px;">B</div>
                  <strong style="color: #dc2626;">DESTINATION</strong>
                </div>
                <div style="font-size: 16px; font-weight: bold; margin-bottom: 4px;">${journey.destination.name}</div>
                <div style="color: #6b7280; font-size: 14px;">🎯 End Point</div>
                ${toLocation ? `<div style="color: #3b82f6; font-size: 12px; margin-top: 4px;">🔍 Searched: "${toLocation}"</div>` : ''}
              </div>
            `);
          if (draggable && onDestinationChange) {
            destMarker.on('dragend', (e: any) => {
              const latlng = e.target.getLatLng();
              onDestinationChange([latlng.lng, latlng.lat]);
            });
          }

          // Add to bounds for auto-fitting
          bounds.extend([journey.origin.coordinates[1], journey.origin.coordinates[0]]);
          bounds.extend([journey.destination.coordinates[1], journey.destination.coordinates[0]]);

          // Draw route line with animation effect
          const routeLine = L.polyline([
            [journey.origin.coordinates[1], journey.origin.coordinates[0]],
            [journey.destination.coordinates[1], journey.destination.coordinates[0]]
          ], {
            color: routeColor,
            weight: isSelected ? 6 : 4,
            opacity: opacity,
            dashArray: journey.routes[0]?.mode === 'walk' ? '10, 15' : undefined,
            className: 'route-line'
          }).addTo(map);

          // Add route popup with enhanced information
          const routeInfo = journey.routes[0];
          if (routeInfo) {
            routeLine.bindPopup(`
              <div style="font-family: system-ui; padding: 12px; min-width: 250px;">
                <div style="display: flex; align-items: center; justify-between; margin-bottom: 8px;">
                  <strong style="font-size: 16px;">${routeInfo.operator}</strong>
                  <span style="background: ${routeColor}; color: white; padding: 4px 8px; border-radius: 6px; font-size: 12px; font-weight: bold;">
                    ${routeInfo.mode.toUpperCase()}
                  </span>
                </div>
                
                <div style="background: #f9fafb; padding: 8px; border-radius: 6px; margin-bottom: 8px;">
                  <div style="font-size: 14px; color: #374151; line-height: 1.5;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                      <span>💰 <strong>Fare:</strong></span>
                      <span style="color: #059669; font-weight: bold;">₹${routeInfo.fare.toFixed(2)}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                      <span>⏱️ <strong>Duration:</strong></span>
                      <span>${routeInfo.duration} min</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                      <span>🚗 <strong>Vehicle:</strong></span>
                      <span>${routeInfo.vehicleDetails.vehicleId}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                      <span>👥 <strong>Occupancy:</strong></span>
                      <span>${routeInfo.vehicleDetails.currentOccupancy}/${routeInfo.vehicleDetails.capacity}</span>
                    </div>
                  </div>
                </div>
                
                <div style="font-size: 12px; color: #6b7280; text-align: center;">
                  Click markers for location details
                </div>
              </div>
            `);
          }

          // Add midpoint marker for transport mode
          const midLat = (journey.origin.coordinates[1] + journey.destination.coordinates[1]) / 2;
          const midLng = (journey.origin.coordinates[0] + journey.destination.coordinates[0]) / 2;
          
          const modeIcon = getModeIcon(journey.routes[0]?.mode || 'bus');
          const modeMarker = L.divIcon({
            html: `<div style="background-color: white; border: 2px solid ${routeColor}; border-radius: 50%; width: 30px; height: 30px; display: flex; align-items: center; justify-content: center; font-size: 16px; box-shadow: 0 2px 4px rgba(0,0,0,0.2);">${modeIcon}</div>`,
            iconSize: [30, 30],
            className: 'mode-marker'
          });

          L.marker([midLat, midLng], { icon: modeMarker })
            .addTo(map)
            .bindPopup(`
              <div style="font-family: system-ui; padding: 8px; text-align: center;">
                <div style="font-size: 18px; margin-bottom: 4px;">${modeIcon}</div>
                <div style="font-weight: bold; color: ${routeColor};">${(journey.routes[0]?.mode || 'transport').toUpperCase()}</div>
                <div style="font-size: 12px; color: #6b7280;">Transport Mode</div>
              </div>
            `);
        });

        // Fit map to show all markers with padding
        if (bounds.isValid()) {
          map.fitBounds(bounds, { 
            padding: [50, 50],
            maxZoom: 15 // Prevent zooming too close
          });
        }
      }

      mapInstanceRef.current = map;

      // Add custom CSS for animations
      const style = document.createElement('style');
      style.textContent = `
        .route-line {
          animation: routeAppear 1s ease-in-out;
        }
        
        @keyframes routeAppear {
          from {
            stroke-dasharray: 1000;
            stroke-dashoffset: 1000;
          }
          to {
            stroke-dasharray: 1000;
            stroke-dashoffset: 0;
          }
        }
        
        .custom-marker, .mode-marker {
          animation: markerBounce 0.6s ease-out;
        }
        
        @keyframes markerBounce {
          0% { transform: translateY(-20px) scale(0.8); opacity: 0; }
          50% { transform: translateY(-5px) scale(1.1); opacity: 0.8; }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }
      `;
      document.head.appendChild(style);
    };

    loadLeaflet();

    // Cleanup
    return () => {
      if (mapInstanceRef.current) {
        try {
        mapInstanceRef.current.remove();
        } catch (e) {
          // Ignore errors if map is already removed
        }
        mapInstanceRef.current = null;
      }
    };
  }, [journeys, selectedJourney, fromLocation, toLocation]);

  const getRouteColor = (mode: string) => {
    const colors: { [key: string]: string } = {
      metro: '#1e40af',
      bus: '#dc2626',
      train: '#059669',
      auto: '#fbbf24',
      bike: '#ea580c',
      taxi: '#10b981',
      walk: '#6b7280',
      scooter: '#06b6d4',
    };
    return colors[mode] || '#6b7280';
  };

  const getModeIcon = (mode: string) => {
    const icons: { [key: string]: string } = {
      metro: '🚇',
      bus: '🚌',
      train: '🚄',
      auto: '🛺',
      bike: '🚲',
      taxi: '🚖',
      walk: '🚶',
      scooter: '🛴',
    };
    return icons[mode] || '🚌';
  };

  const getRouteInfo = () => {
    if (journeys.length === 0) return null;
    
    const journey = selectedJourney || journeys[0];
    return {
      origin: journey.origin.name,
      destination: journey.destination.name,
      mode: journey.routes[0]?.mode || 'mixed',
      fare: journey.totalFare,
      duration: journey.totalDuration
    };
  };

  const routeInfo = getRouteInfo();

  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: 'easeOut' }}
      className="bg-white rounded-2xl shadow-lg overflow-hidden"
    >
      <div className="p-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Route Visualization</h3>
        <p className="text-sm text-gray-600">Interactive map showing transport routes across India</p>
        
        {/* Show search context */}
        {fromLocation && toLocation && (
          <div className="mt-3 p-3 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg border border-blue-200">
            <div className="flex items-center justify-between text-sm">
              <div>
                <div className="font-medium text-gray-900 mb-1">
                  🔍 <strong>Your Search:</strong> {fromLocation} → {toLocation}
                </div>
                {routeInfo && (
                  <div className="text-gray-700">
                    <span className="inline-block bg-white px-2 py-1 rounded text-xs mr-2">
                      {routeInfo.mode.toUpperCase()}
                    </span>
                    <span className="text-green-600 font-medium">₹{routeInfo.fare.toFixed(2)}</span>
                    <span className="mx-2">•</span>
                    <span>{routeInfo.duration} min</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
      
      <div className="relative">
        {/* Map Container */}
        <div 
          ref={mapRef} 
          className="w-full h-[500px] bg-gray-100"
          style={{ minHeight: '500px' }}
        />
        
        {/* Loading overlay */}
        {!mapInstanceRef.current && (
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600 font-medium">Loading interactive map...</p>
              <p className="text-gray-500 text-sm mt-1">Preparing route visualization</p>
            </div>
          </div>
        )}

        {/* Enhanced Map Legend */}
        {journeys.length > 0 && (
          <div className="absolute top-4 right-4 bg-white bg-opacity-95 rounded-lg p-4 shadow-lg border border-gray-200">
            <h4 className="font-semibold text-gray-900 text-sm mb-3">Map Legend</h4>
            <div className="space-y-2 text-xs">
              <div className="flex items-center">
                <div className="w-4 h-4 bg-green-500 rounded-full mr-2 border-2 border-white shadow-sm"></div>
                <span><strong>A</strong> - Origin ({fromLocation || 'Start'})</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-red-600 rounded-full mr-2 border-2 border-white shadow-sm"></div>
                <span><strong>B</strong> - Destination ({toLocation || 'End'})</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-2 bg-blue-600 mr-2 rounded"></div>
                <span>Route Path</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-white border-2 border-blue-600 rounded-full mr-2 flex items-center justify-center text-xs">🚌</div>
                <span>Transport Mode</span>
              </div>
            </div>
            <div className="mt-3 pt-2 border-t border-gray-200 text-xs text-gray-500">
              💡 Click markers for details
            </div>
          </div>
        )}

        {/* No routes placeholder */}
        {journeys.length === 0 && (
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center">
            <div className="text-center max-w-md mx-auto p-6">
              <div className="text-6xl mb-4">🗺️</div>
              <h4 className="text-xl font-semibold text-gray-900 mb-2">Interactive Route Map</h4>
              <p className="text-gray-600 mb-4">
                {fromLocation && toLocation 
                  ? `Ready to show routes from ${fromLocation} to ${toLocation}`
                  : 'Search for routes to view directions on the map'
                }
              </p>
              
              <div className="bg-white rounded-lg p-4 shadow-md">
                <h5 className="font-medium text-gray-900 mb-3">🌍 All India Coverage:</h5>
                <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                  <div className="flex items-center">
                    <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                    Delhi NCR
                  </div>
                  <div className="flex items-center">
                    <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                    Mumbai
                  </div>
                  <div className="flex items-center">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                    Bangalore
                  </div>
                  <div className="flex items-center">
                    <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                    Chennai
                  </div>
                  <div className="flex items-center">
                    <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></span>
                    Hyderabad
                  </div>
                  <div className="flex items-center">
                    <span className="w-2 h-2 bg-pink-500 rounded-full mr-2"></span>
                    Andhra Pradesh
                  </div>
                </div>
                <div className="mt-3 text-xs text-gray-500">
                  + Kolkata, Pune, Ahmedabad, Jaipur, Kochi & more
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Enhanced Map Features */}
      <div className="p-4 bg-gray-50">
        <div className="flex justify-between items-start">
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Map Features</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs text-gray-600">
              <div className="flex items-center">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                Interactive Routes
              </div>
              <div className="flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                Live Markers
              </div>
              <div className="flex items-center">
                <span className="w-2 h-2 bg-orange-500 rounded-full mr-2"></span>
                Route Details
              </div>
              <div className="flex items-center">
                <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                Pan & Zoom
              </div>
            </div>
          </div>
          
          {journeys.length > 0 && (
            <div className="text-right">
              <div className="text-xs text-gray-500 mb-1">Showing Routes</div>
              <div className="text-lg font-bold text-blue-600">{journeys.length}</div>
            </div>
          )}
        </div>
        
        <div className="mt-3 text-xs text-gray-500">
          💡 <strong>Interactive Map:</strong> {journeys.length > 0 
            ? `Showing ${fromLocation || 'origin'} to ${toLocation || 'destination'} routes. Click markers and lines for detailed information.`
            : "Enter your journey details above to see interactive route visualization with real-time transport options."
          }
        </div>
        
        <div className="mt-2 text-xs text-green-600">
          🌍 <strong>Powered by OpenStreetMap</strong> - Free, accurate mapping across all Indian states
        </div>
      </div>
    </motion.div>
  );
};