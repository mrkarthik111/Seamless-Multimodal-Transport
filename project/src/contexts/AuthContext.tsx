import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { auth } from '../firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
  updateProfile,
  sendPasswordResetEmail,
  AuthError,
  AuthErrorCodes
} from 'firebase/auth';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<{ success: boolean, error?: string }>;
  signup: (email: string, password: string, name: string) => Promise<{ success: boolean, error?: string }>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean, error?: string }>;
  loading: boolean;
  authInitialized: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Helper function to get user-friendly error messages
const getAuthErrorMessage = (error: AuthError): string => {
  switch (error.code) {
    case AuthErrorCodes.USER_DELETED:
      return "No account found with this email address.";
    case AuthErrorCodes.INVALID_PASSWORD:
      return "Incorrect password. Please try again.";
    case AuthErrorCodes.INVALID_EMAIL:
      return "Invalid email format.";
    case AuthErrorCodes.EMAIL_EXISTS:
      return "An account with this email already exists.";
    case AuthErrorCodes.WEAK_PASSWORD:
      return "Password should be at least 6 characters long.";
    case AuthErrorCodes.TOO_MANY_ATTEMPTS_TRY_LATER:
      return "Too many failed attempts. Please try again later.";
    case AuthErrorCodes.NETWORK_REQUEST_FAILED:
      return "Network error. Please check your internet connection.";
    case AuthErrorCodes.USER_DISABLED:
      return "This account has been disabled.";
    case AuthErrorCodes.OPERATION_NOT_ALLOWED:
      return "Email/password sign-in is not enabled for this app.";
    default:
      return "Authentication failed. Please try again.";
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authInitialized, setAuthInitialized] = useState(false);

  // Listen for Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
      console.log('Auth state changed:', firebaseUser ? 'User logged in' : 'User logged out');
      
      if (firebaseUser) {
        const userData: User = {
          id: firebaseUser.uid,
          email: firebaseUser.email || '',
          name: firebaseUser.displayName || '',
          preferences: {
            preferredModes: ['metro', 'bus'],
            accessibility: false,
            language: 'en',
            notifications: true,
          },
          paymentMethods: [],
        };
        setUser(userData);
        console.log('User data set:', userData);
      } else {
        setUser(null);
        console.log('User cleared');
      }
      
      setLoading(false);
      setAuthInitialized(true);
    }, (error) => {
      console.error('Auth state change error:', error);
      setLoading(false);
      setAuthInitialized(true);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean, error?: string }> => {
    setLoading(true);
    try {
      console.log('Attempting login for:', email);
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      console.log('Login successful:', userCredential.user.email);
      setLoading(false);
      return { success: true };
    } catch (error: any) {
      console.error('Login error:', error);
      setLoading(false);
      const errorMessage = getAuthErrorMessage(error);
      return { success: false, error: errorMessage };
    }
  };

  const signup = async (email: string, password: string, name: string): Promise<{ success: boolean, error?: string }> => {
    setLoading(true);
    try {
      console.log('Attempting signup for:', email);
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update profile with display name
      if (userCredential.user) {
        await updateProfile(userCredential.user, { displayName: name });
        console.log('Profile updated with name:', name);
      }
      
      console.log('Signup successful:', userCredential.user.email);
      setLoading(false);
      return { success: true };
    } catch (error: any) {
      console.error('Signup error:', error);
      setLoading(false);
      const errorMessage = getAuthErrorMessage(error);
      return { success: false, error: errorMessage };
    }
  };

  const logout = async (): Promise<void> => {
    try {
      console.log('Attempting logout');
      await signOut(auth);
      console.log('Logout successful');
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  };

  const resetPassword = async (email: string): Promise<{ success: boolean, error?: string }> => {
    try {
      console.log('Attempting password reset for:', email);
      await sendPasswordResetEmail(auth, email);
      console.log('Password reset email sent');
      return { success: true };
    } catch (error: any) {
      console.error('Password reset error:', error);
      const errorMessage = getAuthErrorMessage(error);
      return { success: false, error: errorMessage };
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      signup, 
      logout, 
      resetPassword,
      loading, 
      authInitialized 
    }}>
      {children}
    </AuthContext.Provider>
  );
};