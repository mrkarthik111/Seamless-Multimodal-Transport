import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyAqpXYGd6LNV6Xl2mvqxD_Gu39CRfAE8yc",
  authDomain: "transithub-auth.firebaseapp.com",
  projectId: "transithub-auth",
  storageBucket: "transithub-auth.firebasestorage.app",
  messagingSenderId: "948988664133",
  appId: "1:948988664133:web:69a22441ba7c7e15bd462c",
  measurementId: "G-7VCTVXGCJD"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
const analytics = getAnalytics(app);

// Analytics event mocks for compatibility
export const trackTransportEvent = {
  paymentInitiated: (amount: number, method: string) => {
    console.log('Payment initiated:', { amount, method });
  },
  journeySearched: (origin: string, destination: string) => {
    console.log('Journey searched:', { origin, destination });
  },
  bookingCompleted: (journeyId: string, amount: number) => {
    console.log('Booking completed:', { journeyId, amount });
  }
};

export default app; 