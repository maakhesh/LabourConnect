import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import { api } from '../services/api';
import { ServiceCategory, Booking } from '../types';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { customer, selectedAddress } = useAuth();
  const { setService } = useBooking();
  const [services, setServices] = useState<ServiceCategory[]>([]);
  const [activeBooking, setActiveBooking] = useState<Booking | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    // Load services
    api
      .getServices()
      .then((res) => setServices(res.services))
      .catch((err) => console.warn('Failed to load services:', err));

    // Load active booking
    api
      .getBookings('ACTIVE')
      .then((res) => {
        if (res.bookings && res.bookings.length > 0) {
          setActiveBooking(res.bookings[0]);
        }
      })
      .catch((err) => console.warn('Failed to load active bookings:', err));
  }, []);

  const handleSelectService = (service: ServiceCategory) => {
    setService(service);
    navigate(`/request/${service.id}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/services?search=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate('/services');
    }
  };

  return (
    <main className="flex-grow px-margin-mobile md:px-margin-desktop py-xl space-y-2xl max-w-7xl mx-auto w-full">
      {/* Header & Location Section */}
      <section className="flex flex-col gap-md">
        <div className="flex justify-between items-start md:items-center flex-col md:flex-row gap-sm">
          <div>
            <h1 className="font-h1-mobile text-h1-mobile md:font-h1 md:text-h1 text-on-surface">
              Hello, {customer?.full_name?.split(' ')[0] || 'Amit'}!
            </h1>
            <button
              onClick={() => navigate('/address-setup')}
              className="font-body-md text-body-md text-on-surface-variant hover:text-primary flex items-center gap-xs mt-xs text-left group cursor-pointer"
            >
              <span className="material-symbols-outlined text-primary text-[20px]">location_on</span>
              <span className="font-medium underline decoration-dashed decoration-primary/40 underline-offset-4">
                {selectedAddress
                  ? `${selectedAddress.house_no}, ${selectedAddress.street_area}`
                  : '123 Main St, Apt 4B, Mumbai'}
              </span>
              <span className="material-symbols-outlined text-primary text-[18px] group-hover:translate-y-0.5 transition-transform">
                expand_more
              </span>
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="relative w-full max-w-2xl mt-sm">
          <div className="absolute inset-y-0 left-0 pl-md flex items-center pointer-events-none">
            <span className="material-symbols-outlined text-outline">search</span>
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="What service do you need today? (e.g. Tap leaking, AC cooling)"
            className="block w-full pl-[48px] pr-md py-md bg-surface-container-low border border-surface-container-high rounded-xl font-body-lg text-body-lg text-on-surface placeholder-on-surface-variant focus:ring-2 focus:ring-primary focus:border-primary transition-all shadow-sm"
          />
        </form>
      </section>

      {/* Active Booking Banner */}
      {activeBooking && (
        <section className="animate-fade-in-up">
          <div className="bg-surface-container rounded-xl p-md md:p-lg border border-surface-container-high flex flex-col md:flex-row items-center justify-between gap-md shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-2 h-full bg-secondary-container" />
            <div className="flex items-center gap-md z-10 w-full md:w-auto">
              <div className="w-14 h-14 rounded-full bg-surface-bright border-2 border-surface-container-high flex items-center justify-center shrink-0 shadow-sm relative">
                <img
                  src={
                    activeBooking.worker_avatar ||
                    'https://lh3.googleusercontent.com/aida-public/AB6AXuBTMLtFbR42f5cXPy7fk7LB8CspyzLDG4B1en-VGF3k5zP5vzn8p8mCv_3COch5cGOn-nI-_z6ACE8BUCBUVdjDSM9m05n8GY0Let2j7DpxaR1QlR9a9aqruzJ7JKk8Wn8z_wkq6JihEzd2daMIHgZuU2TsUWj5K94Hp3SnfOkRpRcwV2bjhm5RheHLVszxlATM1QUEpn_B-myzbWLFUqGbkdFFgcURCrWCpEIbVeiiLW6rQGo328yQcw'
                  }
                  alt={activeBooking.worker_name}
                  className="w-full h-full object-cover rounded-full"
                />
                <div className="absolute -bottom-1 -right-1 bg-surface-bright rounded-full p-[3px] shadow-sm">
                  <span className="material-symbols-outlined text-secondary text-[16px] animate-pulse">
                    directions_car
                  </span>
                </div>
              </div>
              <div>
                <span className="bg-secondary-container/20 text-secondary-container font-caption text-[11px] font-bold px-2 py-0.5 rounded-full inline-block mb-1">
                  Active Booking #{activeBooking.booking_code}
                </span>
                <h3 className="font-h4 text-h4 text-on-surface">
                  {activeBooking.status === 'WORKER_TRAVELLING'
                    ? 'Worker is on the way'
                    : activeBooking.status === 'WORKER_ARRIVED'
                    ? 'Worker has arrived'
                    : activeBooking.status === 'WORK_STARTED'
                    ? 'Work in progress'
                    : `${activeBooking.service_name} scheduled`}
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  ETA ~{activeBooking.eta_minutes} mins • {activeBooking.worker_name} ({activeBooking.worker_rating} ★)
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate(`/tracking/${activeBooking.booking_code}`)}
              className="w-full md:w-auto px-lg py-sm bg-surface-bright border-2 border-primary text-primary font-label-md text-label-md font-bold rounded-lg hover:bg-primary hover:text-on-primary transition-all duration-200 z-10 flex items-center justify-center gap-2 shadow-sm"
            >
              <span>Track Arrival</span>
              <span className="material-symbols-outlined text-[18px]">near_me</span>
            </button>
          </div>
        </section>
      )}

      {/* Categories Bento Grid */}
      <section className="space-y-md">
        <div className="flex items-center justify-between">
          <h2 className="font-h3 text-h3 text-on-surface">Browse Categories</h2>
          <button
            onClick={() => navigate('/services')}
            className="text-primary hover:underline font-label-md text-label-md"
          >
            View All
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-md">
          {services.slice(0, 7).map((service) => (
            <div
              key={service.id}
              onClick={() => handleSelectService(service)}
              className="bg-surface-container-low p-md rounded-xl border border-surface-container-high hover:shadow-md transition-all cursor-pointer flex flex-col items-center justify-center gap-sm aspect-square group hover:border-primary/40"
            >
              <div className="flex flex-col h-full w-full gap-sm">
                <div className="flex items-start justify-between w-full">
                  <div className="relative w-14 h-14 bg-surface-bright rounded-lg border border-surface-container-high flex items-center justify-center shrink-0 shadow-sm">
                    <img
                      src={service.icon_url}
                      alt={`${service.name} Icon`}
                      className="w-8 h-8 object-contain"
                    />
                    <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 bg-primary text-on-primary text-[10px] px-1.5 py-0.5 rounded-full font-bold whitespace-nowrap shadow-xs">
                      {service.est_response_time}
                    </div>
                  </div>
                  <span className="text-secondary-container font-label-md text-xs font-bold">
                    From ₹{service.starting_price}
                  </span>
                </div>

                <div className="flex-grow relative overflow-hidden rounded-lg mt-1">
                  <img
                    src={service.image_url}
                    alt={service.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                    <span className="text-white text-xs font-bold">Book Now →</span>
                  </div>
                </div>

                <span className="font-label-md text-label-md text-on-surface font-semibold">
                  {service.name}
                </span>
              </div>
            </div>
          ))}

          {/* View All Services Bento Card */}
          <div
            onClick={() => navigate('/services')}
            className="bg-gradient-to-br from-primary-container to-primary p-md rounded-xl border border-surface-container-high hover:shadow-xl transition-all cursor-pointer flex flex-col items-center justify-center gap-sm aspect-square group relative overflow-hidden text-center text-on-primary active:scale-98"
          >
            <div className="absolute top-2 right-2 z-10">
              <span className="material-symbols-outlined text-on-primary opacity-90 animate-pulse">
                auto_awesome
              </span>
            </div>
            <div
              className="absolute inset-0 opacity-15 pointer-events-none"
              style={{
                backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
                backgroundSize: '16px 16px',
              }}
            />
            <span className="material-symbols-outlined text-[48px] text-on-primary mb-sm z-10 group-hover:scale-110 transition-transform">
              grid_view
            </span>
            <span className="font-h4 text-h4 font-bold text-on-primary z-10">View All Services</span>
            <span className="font-caption text-caption text-surface-container-low opacity-90 z-10">
              10+ Professional Categories
            </span>
          </div>
        </div>
      </section>
    </main>
  );
};
