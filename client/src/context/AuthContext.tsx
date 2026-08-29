import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Customer, Address } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  customer: Customer | null;
  isAuthenticated: boolean;
  isAuthModalOpen: boolean;
  selectedAddress: Address | null;
  savedAddresses: Address[];
  openAuthModal: () => void;
  closeAuthModal: () => void;
  login: (phone: string, otp: string) => Promise<boolean>;
  logout: () => void;
  selectAddress: (address: Address) => void;
  refreshAddresses: () => Promise<void>;
  updateProfile: (profile: Partial<Customer>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);

  const refreshAddresses = async () => {
    try {
      const res = await api.getAddresses();
      setSavedAddresses(res.addresses);
      const defaultAddr = res.addresses.find((a) => a.is_default) || res.addresses[0] || null;
      if (!selectedAddress && defaultAddr) {
        setSelectedAddress(defaultAddr);
      }
    } catch (err) {
      console.warn('Failed to load addresses:', err);
    }
  };

  useEffect(() => {
    // Initial fetch of current customer & addresses
    api
      .getMe()
      .then((res) => {
        setCustomer(res.customer);
      })
      .catch((err) => {
        console.warn('User not authenticated yet:', err);
      });

    refreshAddresses();
  }, []);

  
  const login = async (phone: string, otp: string): Promise<boolean> => {
  try {
    const res = await api.verifyOtp(phone, otp);

    console.log('LOGIN RESPONSE:', res);
    console.log('TOKEN RECEIVED:', res.token);

    localStorage.setItem('auth_token', res.token);

    console.log('TOKEN SAVED:', localStorage.getItem('auth_token'));

    setCustomer(res.customer);
    setIsAuthModalOpen(false);
    await refreshAddresses();

    return true;
  } catch (err: any) {
    console.error('LOGIN ERROR:', err);
    alert(err.message || 'OTP verification failed');
    return false;
  }
};


  const logout = () => {
  localStorage.removeItem('auth_token');
  setCustomer(null);
  };

  const selectAddress = (address: Address) => {
    setSelectedAddress(address);
  };

  const updateProfile = async (profile: Partial<Customer>) => {
    const res = await api.updateProfile(profile);
    setCustomer(res.customer);
  };

  return (
    <AuthContext.Provider
      value={{
        customer,
        isAuthenticated: !!customer,
        isAuthModalOpen,
        selectedAddress,
        savedAddresses,
        openAuthModal: () => setIsAuthModalOpen(true),
        closeAuthModal: () => setIsAuthModalOpen(false),
        login,
        logout,
        selectAddress,
        refreshAddresses,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
