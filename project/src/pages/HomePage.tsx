import React, { useState } from 'react';
import { Header } from '../components/layout/Header';
import { JourneySearchForm } from '../components/transport/JourneySearchForm';
import { JourneyResults } from '../components/transport/JourneyResults';
import { RouteMap } from '../components/transport/RouteMap';
import { TransportModeDetails } from '../components/transport/TransportModeDetails';
import { ActiveVehicles } from '../components/transport/ActiveVehicles';
import { FeedbackSection } from '../components/feedback/FeedbackSection';
import { useTransport } from '../contexts/TransportContext';
import { transportOperators } from '../data/mockData';
import { localPlaces } from '../data/mockData';
import { MapPin, Info, TrendingUp, Car, MessageSquare } from 'lucide-react';
import { Journey, TransportMode } from '../types';
import { PaymentModal } from '../components/payment/PaymentModal';
import { useAuth } from '../contexts/AuthContext';

// Helper to get today's date and a default time
function getTodayDate() {
  return new Date().toISOString().split('T')[0];
}
function getDefaultTime() {
  return '09:00';
}

export const HomePage: React.FC = () => {
  const [showResults, setShowResults] = useState(false);
  const [selectedJourney, setSelectedJourney] = useState<Journey | null>(null);
  const [activeTab, setActiveTab] = useState<'search' | 'operators' | 'feedback'>('search');
  const [modeFilter, setModeFilter] = useState<TransportMode | null>(null);
  const [showVehicles, setShowVehicles] = useState(false);
  const [selectedOperator, setSelectedOperator] = useState<string | null>(null);
  const [fromLocation, setFromLocation] = useState<string>('');
  const [toLocation, setToLocation] = useState<string>('');
  const [fromCoords, setFromCoords] = useState<[number, number] | null>(null);
  const [toCoords, setToCoords] = useState<[number, number] | null>(null);
  const { journeys, searchJourneys, loading, clearJourneys } = useTransport();
  const [localJourneys, setLocalJourneys] = useState<Journey[]>([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<any>(null);
  const { user } = useAuth();
  const [showQR, setShowQR] = useState(false);

  // Filter journeys based on selected transport mode
  const filteredJourneys = modeFilter 
    ? journeys.map(journey => ({
        ...journey,
        routes: journey.routes.filter(route => route.mode === modeFilter)
      })).filter(journey => journey.routes.length > 0)
    : journeys;

  const tabs = [
    { id: 'search', label: 'Journey Planner', icon: MapPin },
    { id: 'operators', label: 'Transport Info', icon: Info },
    { id: 'feedback', label: 'User Feedback', icon: MessageSquare },
  ];

  const transportStats = [
    { label: 'Active Routes', value: filteredJourneys.length, color: 'text-blue-600' },
    { label: 'Transport Modes', value: new Set(filteredJourneys.flatMap(j => j.routes.map(r => r.mode))).size, color: 'text-green-600' },
    { label: 'Avg Fare', value: `₹${filteredJourneys.length > 0 ? (filteredJourneys.reduce((sum, j) => sum + j.totalFare, 0) / filteredJourneys.length).toFixed(0) : '0'}`, color: 'text-purple-600' },
    { label: 'Avg Duration', value: `${filteredJourneys.length > 0 ? Math.round(filteredJourneys.reduce((sum, j) => sum + j.totalDuration, 0) / filteredJourneys.length) : 0}min`, color: 'text-orange-600' },
  ];

  const handleTransportModeClick = (mode: TransportMode) => {
    // Reset all states when changing mode
    setModeFilter(mode);
    setSelectedOperator(transportOperators.find(op => op.mode === mode)?.id || null);
    setShowVehicles(false);
    setShowResults(false);
    setFromLocation('');
    setToLocation('');
    setSelectedJourney(null);
  };

  // When search completes, set localJourneys to the filtered journeys
  const handleSearchComplete = (from: string, to: string) => {
    setFromLocation(from);
    setToLocation(to);
    setShowResults(true);
    if (modeFilter && selectedOperator) {
      setShowVehicles(true);
    }
    // Removed: setLocalJourneys(filteredJourneys);
  };

  const handleModeFilterChange = (mode: TransportMode | null) => {
    setModeFilter(mode);
    if (!mode) {
      // Reset everything when clearing mode
      setShowVehicles(false);
      setSelectedOperator(null);
      setShowResults(false);
      setFromLocation('');
      setToLocation('');
      setSelectedJourney(null);
    } else {
      // Set the operator when mode is selected
      setSelectedOperator(transportOperators.find(op => op.mode === mode)?.id || null);
      // Reset other states
      setShowVehicles(false);
      setShowResults(false);
      setFromLocation('');
      setToLocation('');
      setSelectedJourney(null);
    }
  };

  // Add a handler to sync journey selection with active vehicles
  const handleJourneySelect = (journey: Journey) => {
    setFromLocation(journey.origin.name);
    setToLocation(journey.destination.name);
    setModeFilter(journey.routes[0].mode);
    setShowVehicles(true);
    setSelectedJourney(journey);
  };

  // Add a callback to clear journeys and reset locations when city/location changes
  const handleLocationChange = () => {
    setLocalJourneys([]);
    setFromLocation('');
    setToLocation('');
    setShowResults(false);
    setSelectedJourney(null);
    clearJourneys();
  };

  const reverseGeocode = async (coords: [number, number]) => {
    // Use OpenStreetMap Nominatim API for reverse geocoding
    const [lng, lat] = coords;
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`;
    try {
      const response = await fetch(url);
      const data = await response.json();
      return data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    } catch {
      return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between relative">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              TransitHub Dashboard
            </h2>
            <p className="text-gray-600">
              Your comprehensive multimodal transport solution
            </p>
          </div>
          <div className="mt-4 sm:mt-0 sm:absolute sm:right-0 sm:top-0 flex items-center">
            <button
              className="px-6 py-4 bg-white text-black font-bold text-lg rounded-3xl shadow border border-gray-300 hover:bg-gray-100 transition"
              onClick={() => setShowQR(true)}
            >
              Download on Mobile
            </button>
          </div>
        </div>
        {/* QR Code Modal */}
        {showQR && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-lg p-6 relative w-80 flex flex-col items-center">
              <button
                className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
                onClick={() => setShowQR(false)}
                aria-label="Close"
              >
                ×
              </button>
              <h3 className="text-lg font-semibold mb-4">Scan to Download on Mobile</h3>
              <img src="GoviaApp.png" alt="Download QR Code" className="w-40 h-40 mb-2" />
              <p className="text-xs text-gray-500 text-center">Scan this QR code with your mobile device to open the app download page.</p>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        {showResults && activeTab === 'search' && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {transportStats.map((stat, index) => (
              <div key={index} className="bg-white rounded-xl shadow-sm p-4">
                <div className="text-center">
                  <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
                  <div className="text-sm text-gray-600">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Mode Filter Indicator */}
        {modeFilter && activeTab === 'search' && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <TrendingUp className="w-5 h-5 text-blue-600 mr-2" />
                <span className="text-blue-800 font-medium">
                  Selected transport mode: <strong>{modeFilter.toUpperCase()}</strong>
                  {showVehicles && fromLocation && toLocation && (
                    <span className="ml-2">
                      - Showing {fromLocation} → {toLocation} services
                    </span>
                  )}
                </span>
              </div>
              <button
                onClick={() => {
                  handleModeFilterChange(null);
                }}
                className="text-blue-600 hover:text-blue-800 underline text-sm"
              >
                Clear selection
              </button>
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                      activeTab === tab.id
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="w-4 h-4 mr-2" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'search' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              {/* Journey Search Form */}
              <JourneySearchForm 
                onSearchResults={handleSearchComplete}
                onModeFilter={handleModeFilterChange}
                onTransportModeClick={handleTransportModeClick}
                selectedMode={modeFilter}
                showModeSelection={true}
                onLocationChange={handleLocationChange}
                fromLocation={fromLocation}
                toLocation={toLocation}
                setFromLocation={setFromLocation}
                setToLocation={setToLocation}
                setLocalJourneys={setLocalJourneys}
              />

              {/* Available Services - Show after search */}
              {showResults && (
                <div className="animate-fade-in">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">
                    Available Services
                    {modeFilter && (
                      <span className="ml-2 text-sm font-normal text-gray-600">
                        ({modeFilter.toUpperCase()} services)
                      </span>
                    )}
                  </h3>
                  <JourneyResults 
                    journeys={filteredJourneys} 
                    onJourneySelect={handleJourneySelect}
                  />
                </div>
              )}
            </div>

            <div className="space-y-6">
              {/* Active Vehicles Section */}
              {showVehicles && selectedOperator && modeFilter && (
                <div className="bg-white rounded-2xl shadow-lg p-6 animate-fade-in">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Car className="w-5 h-5 mr-2 text-primary-600" />
                    Available {modeFilter.toUpperCase()} Vehicles
                  </h3>
                  <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-800">
                      ✅ <strong>Perfect!</strong> Here are the available {modeFilter} services for your route.
                      {fromLocation && toLocation && (
                        <span className="block mt-1">
                          📍 <strong>{fromLocation}</strong> → <strong>{toLocation}</strong>
                        </span>
                      )}
                    </p>
                  </div>
                  <ActiveVehicles 
                    operatorId={selectedOperator}
                    fromLocation={fromLocation}
                    toLocation={toLocation}
                    onVehicleSelect={(vehicle) => {
                      setSelectedVehicle(vehicle);
                      setShowPaymentModal(true);
                    }}
                  />
                </div>
              )}

              {/* Interactive Route Map - Pass location names */}
              {showResults && (
                <RouteMap 
                  key={fromLocation + '-' + toLocation}
                  journeys={localJourneys.length > 0 ? localJourneys : filteredJourneys}
                  selectedJourney={selectedJourney}
                  fromLocation={fromLocation}
                  toLocation={toLocation}
                  onOriginChange={async (coords) => {
                    if (modeFilter && ['auto', 'bike', 'taxi'].includes(modeFilter)) {
                      setFromCoords(coords);
                      const address = await reverseGeocode(coords);
                      let matchedOrigin = localPlaces.find(
                        (loc) =>
                          Math.abs(loc.coordinates[0] - coords[0]) < 0.0002 &&
                          Math.abs(loc.coordinates[1] - coords[1]) < 0.0002 &&
                          (fromLocation.toLowerCase().includes(loc.name.toLowerCase()) || loc.name.toLowerCase().includes(fromLocation.toLowerCase()))
                      );
                      if (!matchedOrigin) {
                        matchedOrigin = localPlaces.find(
                          (loc) =>
                            Math.abs(loc.coordinates[0] - coords[0]) < 0.0002 &&
                            Math.abs(loc.coordinates[1] - coords[1]) < 0.0002
                        );
                      }
                      const originLoc = matchedOrigin || {
                        id: `custom-origin-${Date.now()}`,
                        name: address,
                        coordinates: coords,
                        type: 'address' as const
                      };
                      setFromLocation(originLoc.name);
                      const currentDest = localJourneys[0]?.destination || (filteredJourneys[0]?.destination ?? null);
                      // --- Instant map update ---
                      if (currentDest) {
                        const instantJourney = {
                          ...localJourneys[0],
                          origin: originLoc,
                          destination: currentDest,
                        };
                        setLocalJourneys([instantJourney]);
                        // --- Async search for full data ---
                        const newJourneys = await searchJourneys(originLoc, currentDest, getTodayDate(), getDefaultTime(), [modeFilter]);
                        setLocalJourneys([...newJourneys]);
                      }
                    }
                  }}
                  onDestinationChange={async (coords) => {
                    if (modeFilter && ['auto', 'bike', 'taxi'].includes(modeFilter)) {
                      setToCoords(coords);
                      const address = await reverseGeocode(coords);
                      let matchedDest = localPlaces.find(
                        (loc) =>
                          Math.abs(loc.coordinates[0] - coords[0]) < 0.0002 &&
                          Math.abs(loc.coordinates[1] - coords[1]) < 0.0002 &&
                          (toLocation.toLowerCase().includes(loc.name.toLowerCase()) || loc.name.toLowerCase().includes(toLocation.toLowerCase()))
                      );
                      if (!matchedDest) {
                        matchedDest = localPlaces.find(
                          (loc) =>
                            Math.abs(loc.coordinates[0] - coords[0]) < 0.0002 &&
                            Math.abs(loc.coordinates[1] - coords[1]) < 0.0002
                        );
                      }
                      const destLoc = matchedDest || {
                        id: `custom-destination-${Date.now()}`,
                        name: address,
                        coordinates: coords,
                        type: 'address' as const
                      };
                      setToLocation(destLoc.name);
                      const currentOrigin = localJourneys[0]?.origin || (filteredJourneys[0]?.origin ?? null);
                      // --- Instant map update ---
                      if (currentOrigin) {
                        const instantJourney = {
                          ...localJourneys[0],
                          origin: currentOrigin,
                          destination: destLoc,
                        };
                        setLocalJourneys([instantJourney]);
                        // --- Async search for full data ---
                        const newJourneys = await searchJourneys(currentOrigin, destLoc, getTodayDate(), getDefaultTime(), [modeFilter]);
                        setLocalJourneys([...newJourneys]);
                      }
                    }
                  }}
                />
              )}

              {/* Quick Stats - Show when no mode selected */}
              {!modeFilter && (
                <div className="bg-gradient-to-r from-accent-500 to-accent-600 rounded-2xl shadow-lg p-6 text-white">
                  <h3 className="text-lg font-semibold mb-2">
                    Live Transport Status
                  </h3>
                  <div className="space-y-2 text-accent-100 text-sm">
                    <p>🚇 Metro: On Time</p>
                    <p>🚌 Bus: 2 min delay</p>
                    <p>🚄 Train: Normal service</p>
                    <p>🛺 Auto: Available</p>
                    <p>🚖 Taxi: High demand</p>
                  </div>
                </div>
              )}

              {/* Weather & Traffic - Show when no mode selected */}
              {!modeFilter && (
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Travel Conditions
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Weather</span>
                      <span className="text-green-600 font-medium">☀️ Clear</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Traffic</span>
                      <span className="text-yellow-600 font-medium">🟡 Moderate</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Air Quality</span>
                      <span className="text-green-600 font-medium">🟢 Good</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Instructions when mode is selected but no search yet */}
              {modeFilter && !showVehicles && (
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Next Steps
                  </h3>
                  <div className="space-y-3 text-sm text-gray-700">
                    <div className="flex items-center">
                      <div className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-xs font-bold mr-3">1</div>
                      <span>✅ Transport mode selected: <strong>{modeFilter.toUpperCase()}</strong></span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold mr-3">2</div>
                      <span>📍 Fill in From and To locations, then click "Find Routes"</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-6 h-6 bg-gray-300 text-white rounded-full flex items-center justify-center text-xs font-bold mr-3">3</div>
                      <span>🚗 Available {modeFilter} services will appear for selection</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'operators' && (
          <TransportModeDetails operators={transportOperators} />
        )}

        {activeTab === 'feedback' && (
          <FeedbackSection />
        )}
      </main>
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        amount={selectedVehicle ? selectedVehicle.fare || 95 : 95}
        description={selectedVehicle ? selectedVehicle.name || 'Selected Vehicle' : 'Selected Vehicle'}
        onSuccess={() => setShowPaymentModal(false)}
      />
    </div>
  );
};