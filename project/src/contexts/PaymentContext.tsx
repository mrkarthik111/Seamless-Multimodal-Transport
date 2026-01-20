import React, { createContext, useContext, useState, useEffect } from 'react';
import { UPITransaction, PaymentDetails } from '../types';
import { trackTransportEvent } from '../firebase';

interface PaymentContextType {
  transactions: UPITransaction[];
  initiatePayment: (details: PaymentDetails) => Promise<UPITransaction>;
  getTransactionHistory: () => UPITransaction[];
  getTransactionById: (id: string) => UPITransaction | undefined;
  clearTransactions: () => void;
  loading: boolean;
}

const PaymentContext = createContext<PaymentContextType | undefined>(undefined);

export const usePayment = () => {
  const context = useContext(PaymentContext);
  if (!context) {
    throw new Error('usePayment must be used within a PaymentProvider');
  }
  return context;
};

export const PaymentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [transactions, setTransactions] = useState<UPITransaction[]>([]);
  const [loading, setLoading] = useState(false);

  // Load transactions from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('transithub_transactions');
      if (stored) {
        const parsed = JSON.parse(stored);
        // Convert string dates back to Date objects
        const transactionsWithDates = parsed.map((t: any) => ({
          ...t,
          timestamp: new Date(t.timestamp)
        }));
        setTransactions(transactionsWithDates);
      }
    } catch (error) {
      console.error('Error loading transactions:', error);
    }
  }, []);

  // Save transactions to localStorage whenever they change
  useEffect(() => {
    if (transactions.length > 0) {
      localStorage.setItem('transithub_transactions', JSON.stringify(transactions));
    }
  }, [transactions]);

  const initiatePayment = async (details: PaymentDetails): Promise<UPITransaction> => {
    setLoading(true);
    
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const newTransaction: UPITransaction = {
        id: `TXN${Date.now()}`,
        amount: details.amount,
        upiId: 'transithub@okicici',
        description: details.description,
        status: 'completed',
        timestamp: new Date(),
        transactionId: `UPI${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        paymentMethod: 'UPI',
        journeyId: details.journeyId,
        userId: details.userId
      };

      setTransactions(prev => [newTransaction, ...prev]);
      
      // Track payment event
      trackTransportEvent.paymentInitiated(details.amount, 'UPI');
      
      setLoading(false);
      return newTransaction;
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const getTransactionHistory = (): UPITransaction[] => {
    return transactions;
  };

  const getTransactionById = (id: string): UPITransaction | undefined => {
    return transactions.find(t => t.id === id);
  };

  const clearTransactions = () => {
    setTransactions([]);
    localStorage.removeItem('transithub_transactions');
  };

  const value: PaymentContextType = {
    transactions,
    initiatePayment,
    getTransactionHistory,
    getTransactionById,
    clearTransactions,
    loading
  };

  return (
    <PaymentContext.Provider value={value}>
      {children}
    </PaymentContext.Provider>
  );
}; 