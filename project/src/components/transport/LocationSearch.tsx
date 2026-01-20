import React, { useState, useRef, useEffect } from 'react';
import { MapPin, Search } from 'lucide-react';
import { Location } from '../../types';
import { useTransport } from '../../contexts/TransportContext';

interface LocationSearchProps {
  placeholder: string;
  onLocationSelect: (location: Location) => void;
  selectedLocation: Location | null;
}

export const LocationSearch: React.FC<LocationSearchProps> = ({
  placeholder,
  onLocationSelect,
  selectedLocation,
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Location[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  
  const { searchLocations } = useTransport();

  useEffect(() => {
    if (selectedLocation) {
      setQuery(selectedLocation.name);
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [selectedLocation]);

  const handleInputChange = (value: string) => {
    setQuery(value);
    if (value.length >= 2) {
      const results = searchLocations(value);
      setSuggestions(results);
      setShowSuggestions(true);
      setFocusedIndex(-1);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleLocationSelect = (location: Location) => {
    onLocationSelect(location);
    setShowSuggestions(false);
    setFocusedIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setFocusedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setFocusedIndex(prev => 
          prev > 0 ? prev - 1 : suggestions.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (focusedIndex >= 0 && focusedIndex < suggestions.length) {
          handleLocationSelect(suggestions[focusedIndex]);
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        setFocusedIndex(-1);
        break;
    }
  };

  const getLocationTypeIcon = (type: Location['type']) => {
    switch (type) {
      case 'station':
        return '🏢';
      case 'stop':
        return '🚏';
      case 'address':
        return '📍';
      default:
        return '📍';
    }
  };

  return (
    <div className="relative">
      <div className="relative">
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (suggestions.length > 0) {
              setShowSuggestions(true);
            }
          }}
          onBlur={() => {
            // Delay hiding suggestions to allow for clicks
            setTimeout(() => setShowSuggestions(false), 200);
          }}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
          placeholder={placeholder}
        />
      </div>

      {showSuggestions && suggestions.length > 0 && (
        <div
          ref={suggestionsRef}
          className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto animate-slide-up"
        >
          {suggestions.map((location, index) => (
            <button
              key={location.id}
              onClick={() => handleLocationSelect(location)}
              className={`w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0 ${
                index === focusedIndex ? 'bg-primary-50' : ''
              }`}
            >
              <div className="flex items-center">
                <span className="mr-3 text-lg">
                  {getLocationTypeIcon(location.type)}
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
  );
};