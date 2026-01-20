export interface User {
  id: string;
  email: string;
  name: string;
  preferences: UserPreferences;
  paymentMethods: PaymentMethod[];
}

export interface UserPreferences {
  preferredModes: TransportMode[];
  accessibility: boolean;
  language: string;
  notifications: boolean;
}

export interface PaymentMethod {
  id: string;
  name: string;
  icon: string;
  description: string;
  available: boolean;
}

export interface PaymentDetails {
  amount: number;
  description: string;
  journeyId?: string;
  userId?: string;
}

export interface Journey {
  id: string;
  origin: Location;
  destination: Location;
  date: string;
  time: string;
  routes: Route[];
  totalFare: number;
  totalDuration: number;
  transfers: number;
}

export interface Route {
  id: string;
  mode: TransportMode;
  operator: string;
  departure: RoutePoint;
  arrival: RoutePoint;
  fare: number;
  duration: number;
  stops: RouteStop[];
  color: string;
  vehicleDetails: VehicleDetails;
}

export interface VehicleDetails {
  vehicleId: string;
  capacity: number;
  currentOccupancy: number;
  accessibility: boolean;
  amenities: string[];
  nextMaintenance?: string;
}

export interface RoutePoint {
  location: Location;
  time: string;
  platform?: string;
  gate?: string;
}

export interface RouteStop {
  location: Location;
  time: string;
  delay?: number;
}

export interface Location {
  id: string;
  name: string;
  coordinates: [number, number];
  type: 'station' | 'stop' | 'address';
}

export interface Ticket {
  id: string;
  journeyId: string;
  qrCode: string;
  status: 'active' | 'used' | 'expired';
  validUntil: string;
  passengerDetails?: {
    name: string;
    age: number;
    gender: 'male' | 'female' | 'other';
  };
  numberOfTickets?: number;
  totalFare?: number;
}

export interface UPITransaction {
  id: string;
  amount: number;
  upiId: string;
  description: string;
  status: 'pending' | 'completed' | 'failed';
  timestamp: Date;
  transactionId?: string;
  paymentMethod: 'UPI';
  journeyId?: string;
  userId?: string;
}

export type TransportMode = 'metro' | 'bus' | 'train' | 'auto' | 'bike' | 'walk' | 'taxi' | 'scooter';

export interface LiveUpdate {
  routeId: string;
  type: 'delay' | 'cancellation' | 'platform_change' | 'service_disruption';
  message: string;
  severity: 'low' | 'medium' | 'high';
  timestamp: string;
}

export interface TransportOperator {
  id: string;
  name: string;
  mode: TransportMode;
  color: string;
  logo: string;
  contact: string;
  website: string;
  coverage: string[];
  fleet: VehicleDetails[];
}