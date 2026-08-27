import React, { createContext, useContext, useState } from 'react';
import { ServiceCategory, Worker, Address, AIAssessmentResult, Booking } from '../types';

interface BookingDraft {
  service: ServiceCategory | null;
  problemDescription: string;
  photos: string[];
  aiAssessment: AIAssessmentResult | null;
  selectedWorker: Worker | null;
  preferredDate: string;
  preferredTimeSlot: string;
  urgency: 'Standard' | 'Emergency';
  address: Address | null;
}

interface BookingContextType {
  draft: BookingDraft;
  setService: (service: ServiceCategory) => void;
  setProblemDetails: (details: {
    description: string;
    photos?: string[];
    preferredDate?: string;
    preferredTimeSlot?: string;
    urgency?: 'Standard' | 'Emergency';
    address?: Address;
  }) => void;
  setAIAssessment: (assessment: AIAssessmentResult | null) => void;
  setSelectedWorker: (worker: Worker | null) => void;
  resetDraft: () => void;
  activeBooking: Booking | null;
  setActiveBooking: (booking: Booking | null) => void;
}

const defaultDraft: BookingDraft = {
  service: null,
  problemDescription: '',
  photos: [],
  aiAssessment: null,
  selectedWorker: null,
  preferredDate: new Date().toISOString().split('T')[0],
  preferredTimeSlot: 'Morning (8AM - 12PM)',
  urgency: 'Standard',
  address: null,
};

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export const BookingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [draft, setDraft] = useState<BookingDraft>(defaultDraft);
  const [activeBooking, setActiveBooking] = useState<Booking | null>(null);

  const setService = (service: ServiceCategory) => {
    setDraft((prev) => ({ ...prev, service }));
  };

  const setProblemDetails = (details: {
    description: string;
    photos?: string[];
    preferredDate?: string;
    preferredTimeSlot?: string;
    urgency?: 'Standard' | 'Emergency';
    address?: Address;
  }) => {
    setDraft((prev) => ({
      ...prev,
      problemDescription: details.description,
      photos: details.photos !== undefined ? details.photos : prev.photos,
      preferredDate: details.preferredDate || prev.preferredDate,
      preferredTimeSlot: details.preferredTimeSlot || prev.preferredTimeSlot,
      urgency: details.urgency || prev.urgency,
      address: details.address || prev.address,
    }));
  };

  const setAIAssessment = (aiAssessment: AIAssessmentResult | null) => {
    setDraft((prev) => ({ ...prev, aiAssessment }));
  };

  const setSelectedWorker = (selectedWorker: Worker | null) => {
    setDraft((prev) => ({ ...prev, selectedWorker }));
  };

  const resetDraft = () => {
    setDraft(defaultDraft);
  };

  return (
    <BookingContext.Provider
      value={{
        draft,
        setService,
        setProblemDetails,
        setAIAssessment,
        setSelectedWorker,
        resetDraft,
        activeBooking,
        setActiveBooking,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return context;
};
