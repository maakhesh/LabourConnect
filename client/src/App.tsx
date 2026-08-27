import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { BookingProvider } from './context/BookingContext';
import { NotificationProvider } from './context/NotificationContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { AuthModal } from './pages/AuthModal';

import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { AllServicesPage } from './pages/AllServicesPage';
import { ServiceRequestPage } from './pages/ServiceRequestPage';
import { AIAssessmentPage } from './pages/AIAssessmentPage';
import { WorkerSearchPage } from './pages/WorkerSearchPage';
import { WorkerProfilePage } from './pages/WorkerProfilePage';
import { BookingSummaryPage } from './pages/BookingSummaryPage';
import { PaymentGatewaysPage } from './pages/PaymentGatewaysPage';
import { BookingTrackingPage } from './pages/BookingTrackingPage';
import { AddressSetupPage } from './pages/AddressSetupPage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { CustomerProfilePage } from './pages/CustomerProfilePage';
import { SupportPage } from './pages/SupportPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <BookingProvider>
          <NotificationProvider>
            <div className="flex flex-col min-h-screen bg-background text-on-background font-sans antialiased selection:bg-primary-container selection:text-on-primary-container">
              <Navbar />
              <div className="flex-1 flex flex-col">
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/services" element={<AllServicesPage />} />
                  <Route path="/request/:serviceId" element={<ServiceRequestPage />} />
                  <Route path="/ai-assessment" element={<AIAssessmentPage />} />
                  <Route path="/workers" element={<WorkerSearchPage />} />
                  <Route path="/workers/:workerId" element={<WorkerProfilePage />} />
                  <Route path="/booking-summary/:workerId" element={<BookingSummaryPage />} />
                  <Route path="/payment" element={<PaymentGatewaysPage />} />
                  <Route path="/tracking/:bookingCode" element={<BookingTrackingPage />} />
                  <Route path="/address-setup" element={<AddressSetupPage />} />
                  <Route path="/my-bookings" element={<MyBookingsPage />} />
                  <Route path="/profile" element={<CustomerProfilePage />} />
                  <Route path="/support" element={<SupportPage />} />
                </Routes>
              </div>
              <Footer />
              <AuthModal />
            </div>
          </NotificationProvider>
        </BookingProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
