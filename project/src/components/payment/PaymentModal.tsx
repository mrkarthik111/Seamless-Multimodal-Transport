import React, { useState } from 'react';
import { X, CreditCard, Smartphone, QrCode, CheckCircle, Copy, Download, Banknote, User, Users, Calendar } from 'lucide-react';
import { Journey, PaymentMethod } from '../../types';
import { useTransport } from '../../contexts/TransportContext';
import { useAuth } from '../../contexts/AuthContext';
import { QRCodeCanvas } from 'qrcode.react';

interface PaymentModalProps {
  journey: Journey;
  onClose: () => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({ journey, onClose }) => {
  if (!journey || !journey.routes || journey.routes.length === 0) {
    return null;
  }
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'qr' | 'cash'>('upi');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [ticket, setTicket] = useState<any>(null);
  const [upiId, setUpiId] = useState('');
  const [email, setEmail] = useState('');
  const [emailStatus, setEmailStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>("idle");
  const [emailError, setEmailError] = useState('');
  
  // Passenger details for train and bus
  const [passengerName, setPassengerName] = useState('');
  const [passengerAge, setPassengerAge] = useState('');
  const [passengerGender, setPassengerGender] = useState<'male' | 'female' | 'other'>('male');
  
  // Number of tickets for metro (max 10)
  const [numberOfTickets, setNumberOfTickets] = useState(1);
  
  const { bookTicket } = useTransport();
  const { user } = useAuth();

  const requiresPassengerDetails = journey.routes[0]?.mode === 'train' || journey.routes[0]?.mode === 'bus';
  const isMetro = journey.routes[0]?.mode === 'metro';
  const transportMode = journey.routes[0]?.mode;
  
  // Check if cash payment is allowed for this transport mode
  const isCashAllowed = transportMode === 'auto' || transportMode === 'bike' || transportMode === 'taxi';

  // Calculate total fare based on number of tickets
  const totalFare = isMetro ? journey.totalFare * numberOfTickets : journey.totalFare;

  // Set default payment method based on transport mode
  React.useEffect(() => {
    if (!isCashAllowed && paymentMethod === 'cash') {
      setPaymentMethod('upi');
    }
  }, [isCashAllowed, paymentMethod]);

  // Form validation
  const isFormValid = () => {
    // If processing, disable button
    if (processing) return false;
    
    // For cash payment (only for auto/bike/taxi), always enable the button
    if (paymentMethod === 'cash' && isCashAllowed) return true;
    
    // For UPI payment, check UPI ID
    if (paymentMethod === 'upi' && !upiId.trim()) return false;
    
    // Check passenger details if required
    if (requiresPassengerDetails) {
      if (!passengerName.trim() || !passengerAge.trim() || parseInt(passengerAge) < 1 || parseInt(passengerAge) > 120) {
        return false;
      }
    }

    // Metro ticket quantity validation
    if (isMetro && (numberOfTickets < 1 || numberOfTickets > 10)) return false;
    
    return true;
  };

  const handlePayment = async () => {
    // For cash payment (only auto/bike/taxi), minimal validation
    if (paymentMethod === 'cash' && isCashAllowed) {
      if (requiresPassengerDetails) {
        if (!passengerName.trim()) {
          alert('Please enter passenger name for train/bus booking');
          return;
        }
        if (!passengerAge.trim() || parseInt(passengerAge) < 1 || parseInt(passengerAge) > 120) {
          alert('Please enter a valid age (1-120) for train/bus booking');
          return;
        }
      }
    } else {
      // Validation for UPI payment
      if (paymentMethod === 'upi' && !upiId.trim()) {
        alert('Please enter your UPI ID');
        return;
      }
      
      // Validation for train/bus passenger details
      if (requiresPassengerDetails) {
        if (!passengerName.trim()) {
          alert('Please enter passenger name for train/bus booking');
          return;
        }
        if (!passengerAge.trim() || parseInt(passengerAge) < 1 || parseInt(passengerAge) > 120) {
          alert('Please enter a valid age (1-120) for train/bus booking');
          return;
        }
      }

      // Validation for metro ticket quantity
      if (isMetro && (numberOfTickets < 1 || numberOfTickets > 10)) {
        alert('Please select between 1-10 tickets for metro booking');
        return;
      }
    }
    
    setProcessing(true);
    
    try {
      // Simulate payment processing (shorter for cash)
      const processingTime = paymentMethod === 'cash' ? 800 : 2000;
      await new Promise(resolve => setTimeout(resolve, processingTime));
      
      const newTicket = await bookTicket(journey.id);
      
      // Add passenger details to ticket if required
      if (requiresPassengerDetails) {
        newTicket.passengerDetails = {
          name: passengerName,
          age: parseInt(passengerAge),
          gender: passengerGender
        };
      }

      // Add ticket quantity for metro
      if (isMetro) {
        newTicket.numberOfTickets = numberOfTickets;
        newTicket.totalFare = totalFare;
      }

      setTicket(newTicket);
      setSuccess(true);
      setProcessing(false);
    } catch (error) {
      console.error('Booking failed:', error);
      alert('Booking failed. Please try again.');
      setProcessing(false);
    }
  };

  const addPaymentMethod = () => {
    // Mock adding a payment method
    const newMethod: PaymentMethod = {
      id: Date.now().toString(),
      name: 'Visa ****4567',
      icon: '', // Provide a suitable icon if needed
      description: 'Visa card ending in 4567',
      available: true,
    };
    
    if (user) {
      user.paymentMethods.push(newMethod);
      setSelectedPayment(newMethod);
    }
  };

  const generateUPIQR = () => {
    const amount = totalFare;
    const merchantId = '8309505570@ibl'; // Updated UPI ID
    // Round to 2-minute intervals (120000 ms) to prevent constant QR code changes
    const twoMinuteInterval = Math.floor(Date.now() / 120000) * 120000;
    const transactionId = `TH${twoMinuteInterval}`;
    return `upi://pay?pa=${merchantId}&pn=TransitHub&am=${amount}&cu=INR&tn=Journey%20Booking%20${transactionId}`;
  };

  const copyUPILink = () => {
    navigator.clipboard.writeText(generateUPIQR());
  };

  const downloadCode = () => {
    const element = document.createElement('a');
    const file = new Blob([generateUPIQR()], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = 'payment_qr.txt';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Get transport specific names
  const getTransportName = (mode: string, vehicleId: string) => {
    const transportNames: { [key: string]: string[] } = {
      train: ['Vande Bharat Express', 'Rajdhani Express', 'Shatabdi Express', 'Duronto Express'],
      bus: ['Express Service', 'City Connect Service', 'Metro Link Bus', 'Airport Shuttle'],
      metro: ['Blue Line Express', 'Red Line Metro', 'Yellow Line Service', 'Green Line Express'],
      auto: ['City Auto Service', 'Quick Ride Auto', 'Metro Auto Connect', 'Local Auto Service'],
      bike: ['EcoBike Share', 'City Bike Rental', 'Quick Bike Service', 'Green Bike Network'],
      taxi: ['Premium Cab Service', 'City Taxi Express', 'Comfort Ride Service', 'Executive Cab']
    };
    
    const names = transportNames[mode] || ['Standard Service'];
    const index = parseInt(vehicleId.slice(-1)) % names.length;
    return names[index];
  };

  // UPI ID validation regex
  const isValidUpiId = (id: string) => /^[\w.-]+@[\w.-]+$/.test(id);



  if (success && ticket) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-md w-full p-6 animate-fade-in">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {paymentMethod === 'cash' ? 'Booking Confirmed!' : 'Payment Successful!'}
            </h3>
            <p className="text-gray-600 mb-6">
              {paymentMethod === 'cash' ? (
                <>Your booking is confirmed. Pay ₹{totalFare.toFixed(2)} to the driver when boarding.</>
              ) : (
                isMetro && numberOfTickets > 1 
                  ? `Your ${numberOfTickets} tickets have been generated successfully.`
                  : 'Your ticket has been generated successfully.'
              )}
            </p>
            
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="flex items-center justify-center mb-3">
                <QrCode className="w-16 h-16 text-gray-700" />
              </div>
              <div className="text-sm text-gray-600 space-y-1">
                <p><strong>Booking ID:</strong> {ticket.id}</p>
                <p><strong>Service:</strong> {getTransportName(journey.routes[0]?.mode, journey.routes[0]?.vehicleDetails.vehicleId)}</p>
                
                {/* Metro ticket quantity */}
                {isMetro && numberOfTickets > 1 && (
                  <p><strong>Number of Tickets:</strong> {numberOfTickets}</p>
                )}
                
                {/* Train/Bus passenger details */}
                {ticket.passengerDetails && (
                  <>
                    <p><strong>Passenger:</strong> {ticket.passengerDetails.name}</p>
                    <p><strong>Age:</strong> {ticket.passengerDetails.age} years</p>
                    <p><strong>Gender:</strong> {ticket.passengerDetails.gender.charAt(0).toUpperCase() + ticket.passengerDetails.gender.slice(1)}</p>
                  </>
                )}
                
                <p><strong>Valid Until:</strong> {new Date(ticket.validUntil).toLocaleString()}</p>
                
                {/* Payment status */}
                {paymentMethod === 'cash' ? (
                  <div className="bg-yellow-50 border border-yellow-200 rounded p-2 mt-2">
                    <p className="text-yellow-800 text-xs">
                      <strong>💰 Cash Payment:</strong> Pay ₹{totalFare.toFixed(2)} to driver/conductor
                    </p>
                  </div>
                ) : (
                  <p><strong>Amount Paid:</strong> ₹{totalFare.toFixed(2)}</p>
                )}
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto animate-fade-in">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-gray-900">Complete Payment</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h4 className="font-medium text-gray-900 mb-2">Journey Summary</h4>
            <div className="space-y-1 text-sm text-gray-600">
              <p><strong>Service:</strong> {getTransportName(journey.routes[0]?.mode, journey.routes[0]?.vehicleDetails.vehicleId)}</p>
              <p><strong>Vehicle:</strong> {journey.routes[0]?.vehicleDetails.vehicleId}</p>
              <p><strong>From:</strong> {journey.origin.name}</p>
              <p><strong>To:</strong> {journey.destination.name}</p>
              <p><strong>Date:</strong> {journey.date} at {journey.time}</p>
              <p><strong>Duration:</strong> {journey.totalDuration} minutes</p>
              {isMetro && numberOfTickets > 1 && (
                <p><strong>Number of Tickets:</strong> {numberOfTickets}</p>
              )}
            </div>
            <div className="border-t border-gray-200 pt-2 mt-3">
              <div className="flex justify-between items-center font-semibold">
                <span>Total Fare:</span>
                <span className="text-primary-600">₹{totalFare.toFixed(2)}</span>
              </div>
              {isMetro && numberOfTickets > 1 && (
                <div className="text-xs text-gray-500 mt-1">
                  ₹{journey.totalFare.toFixed(2)} × {numberOfTickets} tickets
                </div>
              )}
            </div>
          </div>

          {/* Payment Method Restriction Notice */}
          {!isCashAllowed && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2 flex items-center">
                <CreditCard className="w-4 h-4 mr-2" />
                Digital Payment Required
              </h4>
              <div className="text-sm text-blue-800">
                <p>💳 <strong>{transportMode?.toUpperCase()} services require digital payment only</strong></p>
                <p>✅ Available options: UPI, QR Code, Credit/Debit Card</p>
                <p>🚫 Cash payment not accepted for {transportMode} bookings</p>
              </div>
            </div>
          )}

          {/* Number of Tickets for Metro Only */}
          {isMetro && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-3 flex items-center">
                <Users className="w-4 h-4 mr-2" />
                Number of Metro Tickets
              </h4>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Number of Tickets (Max 10) <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={numberOfTickets}
                    onChange={(e) => setNumberOfTickets(parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {[...Array(10)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {i + 1} {i + 1 === 1 ? 'Ticket' : 'Tickets'} - ₹{((i + 1) * journey.totalFare).toFixed(2)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-3 text-xs text-blue-700">
                ℹ️ Metro allows booking up to 10 tickets per transaction for group travel convenience.
              </div>
            </div>
          )}

          {/* Passenger Details for Train and Bus */}
          {requiresPassengerDetails && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-3 flex items-center">
                <Users className="w-4 h-4 mr-2" />
                Passenger Details Required
              </h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="text"
                      value={passengerName}
                      onChange={(e) => setPassengerName(e.target.value)}
                      placeholder="Enter passenger name"
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Age <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="number"
                      value={passengerAge}
                      onChange={(e) => setPassengerAge(e.target.value)}
                      placeholder="Enter age (1-120)"
                      min="1"
                      max="120"
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Gender <span className="text-red-500">*</span>
                  </label>
                  <div className="flex space-x-3">
                    {['male', 'female', 'other'].map((gender) => (
                      <label key={gender} className="flex items-center">
                        <input
                          type="radio"
                          name="gender"
                          value={gender}
                          checked={passengerGender === gender}
                          onChange={(e) => setPassengerGender(e.target.value as any)}
                          className="mr-2 text-blue-600"
                        />
                        <span className="text-sm text-gray-700 capitalize">{gender}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <div className="mt-3 text-xs text-blue-700">
                ℹ️ Passenger details are required for {journey.routes[0]?.mode} bookings as per transport regulations.
              </div>
            </div>
          )}

          {/* Payment Method Selection */}
          <div className="mb-6">
            <h4 className="font-medium text-gray-900 mb-3">Payment Method</h4>
            <div className={`grid gap-2 mb-4 ${isCashAllowed ? 'grid-cols-3' : 'grid-cols-2'}`}>
              <button
                onClick={() => setPaymentMethod('upi')}
                className={`p-3 border rounded-lg text-center transition-all duration-200 ${
                  paymentMethod === 'upi'
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <Smartphone className="w-6 h-6 mx-auto mb-1" />
                <div className="text-xs font-medium">UPI</div>
              </button>
              <button
                onClick={() => setPaymentMethod('qr')}
                className={`p-3 border rounded-lg text-center transition-all duration-200 ${
                  paymentMethod === 'qr'
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <QrCode className="w-6 h-6 mx-auto mb-1" />
                <div className="text-xs font-medium">QR Code</div>
              </button>
              {/* Cash option only for auto, bike, taxi */}
              {isCashAllowed && (
                <button
                  onClick={() => setPaymentMethod('cash')}
                  className={`p-3 border rounded-lg text-center transition-all duration-200 ${
                    paymentMethod === 'cash'
                      ? 'border-green-500 bg-green-50 text-green-700'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <Banknote className="w-6 h-6 mx-auto mb-1" />
                  <div className="text-xs font-medium">Cash</div>
                </button>
              )}
            </div>

            {/* UPI Payment */}
            {paymentMethod === 'upi' && (
              <div className="space-y-3">
                {/* For train and bus, require passenger details */}
                {requiresPassengerDetails && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                      <input
                        type="text"
                        value={passengerName}
                        onChange={(e) => setPassengerName(e.target.value)}
                        placeholder="Enter passenger name"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
                      <input
                        type="number"
                        value={passengerAge}
                        onChange={(e) => setPassengerAge(e.target.value)}
                        placeholder="Enter age (1-120)"
                        min="1"
                        max="120"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                      <div className="flex space-x-3">
                        {['male', 'female', 'other'].map((gender) => (
                          <label key={gender} className="flex items-center">
                            <input
                              type="radio"
                              name="gender"
                              value={gender}
                              checked={passengerGender === gender}
                              onChange={(e) => setPassengerGender(e.target.value as any)}
                              className="mr-2 text-blue-600"
                            />
                            <span className="text-sm text-gray-700 capitalize">{gender}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">UPI ID</label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@paytm"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                <div className="text-xs text-gray-500">Popular UPI apps: PhonePe, Google Pay, Paytm, BHIM</div>
                <button
                  onClick={async () => {
                    setEmailStatus('sending');
                    setEmailError('');
                    try {
                      const response = await fetch('http://localhost:5000/api/send-upi-link', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email, upiLink: generateUPIQR() })
                      });
                      const data = await response.json();
                      if (data.success) {
                        setEmailStatus('sent');
                      } else {
                        setEmailStatus('error');
                        setEmailError(data.error || 'Failed to send email');
                      }
                    } catch (err) {
                      setEmailStatus('error');
                      setEmailError('Failed to send email');
                    }
                  }}
                  disabled={
                    !isValidUpiId(upiId) ||
                    !email ||
                    (requiresPassengerDetails && (
                      !passengerName.trim() ||
                      !passengerAge.trim() ||
                      parseInt(passengerAge) < 1 ||
                      parseInt(passengerAge) > 120 ||
                      !passengerGender
                    )) ||
                    processing ||
                    emailStatus === 'sending'
                  }
                  className={`w-full flex items-center justify-center gap-2 py-3 rounded-lg font-semibold transition-all mb-2 ${
                    isValidUpiId(upiId) &&
                    email &&
                    (!requiresPassengerDetails || (
                      passengerName.trim() &&
                      passengerAge.trim() &&
                      parseInt(passengerAge) >= 1 &&
                      parseInt(passengerAge) <= 120 &&
                      passengerGender
                    )) &&
                    !processing &&
                    emailStatus !== 'sending'
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {emailStatus === 'sending' ? 'Sending Link...' : 'Send Payment Link to Email'}
                </button>
                {emailStatus === 'sent' && (
                  <div className="text-green-600 text-xs text-center">Payment link sent to {email}!</div>
                )}
                {emailStatus === 'error' && (
                  <div className="text-red-600 text-xs text-center">{emailError}</div>
                )}
              </div>
            )}

            {/* QR Code Payment */}
            {paymentMethod === 'qr' && (
              <div className="text-center space-y-4">
                {requiresPassengerDetails ? (
                  (() => {
                    const missing: string[] = [];
                    if (!passengerName.trim()) missing.push('Name');
                    if (!passengerAge.trim() || isNaN(Number(passengerAge)) || Number(passengerAge) < 1 || Number(passengerAge) > 120) missing.push('Valid Age');
                    if (!passengerGender) missing.push('Gender');
                    if (missing.length === 0) {
                      return (
                        <div className="bg-white border-2 border-gray-200 rounded-lg p-4 inline-block">
                          <QRCodeCanvas value={generateUPIQR()} size={192} level="H" includeMargin={true} />
                        </div>
                      );
                    } else {
                      return (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-yellow-700 text-sm">
                          Please fill all required fields to view the QR code.<br/>
                          <span className="text-xs">Missing: {missing.join(', ')}</span>
                        </div>
                      );
                    }
                  })()
                ) : (
                  <div className="bg-white border-2 border-gray-200 rounded-lg p-4 inline-block">
                    <QRCodeCanvas value={generateUPIQR()} size={192} level="H" includeMargin={true} />
                  </div>
                )}
                <div className="text-sm text-gray-600">
                  <p className="font-medium">Scan QR Code to Pay ₹{totalFare.toFixed(2)}</p>
                  <p className="text-xs mt-1">Use any UPI app to scan and pay</p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={copyUPILink}
                    className="flex-1 flex items-center justify-center px-3 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    <Copy className="w-4 h-4 mr-1" />
                    Copy UPI Link
                  </button>
                  <button
                    onClick={downloadCode}
                    className="flex-1 flex items-center justify-center px-3 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors"
                  >
                    <Download className="w-4 h-4 mr-1" />
                    Save QR
                  </button>
                </div>
                <button
                  onClick={handlePayment}
                  disabled={processing}
                  className={`w-full flex items-center justify-center gap-2 py-3 rounded-lg font-semibold transition-all mb-2 ${!processing ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
                  style={{ display: 'none' }} // Hide the Pay button for QR
                >
                  <Smartphone className="w-5 h-5" /> Pay ₹{totalFare.toFixed(2)} Now
                </button>
              </div>
            )}



            {/* Cash Payment - Only for auto, bike, taxi */}
            {paymentMethod === 'cash' && isCashAllowed && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center mb-3">
                  <Banknote className="w-6 h-6 text-green-600 mr-2" />
                  <h4 className="font-medium text-green-800">Cash Payment</h4>
                </div>
                <div className="text-sm text-green-700 space-y-2">
                  <p>✅ <strong>Your booking will be confirmed instantly</strong></p>
                  <p>💰 Pay ₹{totalFare.toFixed(2)} directly to the driver/conductor when boarding</p>
                  <p>📱 Show your booking confirmation to the driver</p>
                  <p>💡 Keep exact change ready for faster boarding</p>
                  <p>🚌 Cash payment accepted by {transportMode} services</p>
                </div>
                <div className="mt-3 p-3 bg-green-100 rounded text-xs text-green-800">
                  <strong>How it works:</strong> Click "Confirm Booking" below to reserve your seat. You'll get a booking confirmation that you can show to the driver. Pay the fare amount when you board the vehicle.
                </div>
                <button
                  onClick={handlePayment}
                  disabled={processing}
                  className={`w-full mt-4 flex items-center justify-center gap-2 py-3 rounded-lg font-semibold transition-all mb-2 ${!processing ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
                >
                  Confirm Booking
                </button>
              </div>
            )}
          </div>

          {/* Payment Button */}
          {/* The global payment button is removed as per the edit hint. */}

          {/* Payment Method Specific Messages */}
          {paymentMethod === 'upi' && (
            <div className="mt-3 text-xs text-gray-500 text-center">
              🔒 Secure payment powered by UPI. Your transaction is protected.
            </div>
          )}
          
          {paymentMethod === 'cash' && isCashAllowed && (
            <div className="mt-3 text-xs text-green-600 text-center bg-green-50 p-2 rounded">
              ✅ <strong>Cash payments are fully supported!</strong> Your booking will be confirmed immediately and you pay when boarding.
            </div>
          )}



          {paymentMethod === 'qr' && (
            <div className="mt-3 text-xs text-gray-500 text-center">
              📱 Scan with any UPI app for instant payment.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};