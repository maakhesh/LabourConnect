import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { Booking } from '../types';

export const MyBookingsPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'ALL' | 'ACTIVE' | 'UPCOMING' | 'COMPLETED' | 'CANCELLED'>('ALL');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    api
      .getBookings(activeTab)
      .then((res) => {
        setBookings(res.bookings);
        setIsLoading(false);
      })
      .catch((err) => {
        console.warn('Failed to load bookings:', err);
        setIsLoading(false);
      });
  }, [activeTab]);

  return (
    <main className="flex-grow w-full max-w-5xl mx-auto px-margin-mobile md:px-margin-desktop py-xl">
      {/* Header */}
      <div className="mb-lg flex flex-col md:flex-row md:items-center justify-between gap-sm">
        <div>
          <h1 className="font-h2 text-h2 text-on-surface font-bold">My Bookings</h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            View active dispatches, past completed work, and upcoming appointments.
          </p>
        </div>
        <Link
          to="/services"
          className="bg-secondary-container hover:bg-secondary text-on-primary font-label-md text-label-md px-lg py-2.5 rounded-lg font-bold shadow-sm transition-all w-fit flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>Book New Service</span>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-surface-container-high pb-2 overflow-x-auto scrollbar-hide">
        {[
          { id: 'ALL', label: 'All Bookings' },
          { id: 'ACTIVE', label: 'Active In-Progress' },
          { id: 'UPCOMING', label: 'Upcoming' },
          { id: 'COMPLETED', label: 'Completed' },
          { id: 'CANCELLED', label: 'Cancelled' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-md py-2 rounded-lg font-label-md text-sm transition-all cursor-pointer whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-primary text-on-primary font-bold shadow-xs'
                : 'text-on-surface-variant hover:bg-surface-container-low'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {isLoading ? (
        <div className="space-y-md py-lg">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 bg-surface-container-low rounded-xl animate-pulse" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="p-3xl text-center bg-surface-container-lowest rounded-xl border border-surface-container-high my-lg">
          <span className="material-symbols-outlined text-5xl text-outline mb-2">assignment_late</span>
          <h3 className="font-h3 text-h3 text-on-surface mb-2">No bookings found</h3>
          <p className="font-body-md text-body-md text-on-surface-variant mb-md">
            You don't have any bookings under the "{activeTab}" filter.
          </p>
          <Link
            to="/services"
            className="px-lg py-2 bg-primary text-on-primary rounded-lg font-label-md inline-block font-bold"
          >
            Explore Services
          </Link>
        </div>
      ) : (
        <div className="space-y-md my-lg">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="bg-surface rounded-xl border border-surface-container-high p-md md:p-lg shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-md"
            >
              <div className="flex items-start gap-md">
                <div className="w-12 h-12 rounded-full bg-primary-fixed text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[24px]">
                    {b.service_icon || 'plumbing'}
                  </span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-outline">#{b.booking_code}</span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        b.status === 'WORK_COMPLETED'
                          ? 'bg-[#dcfce7] text-[#166534]'
                          : b.status === 'CANCELLED'
                          ? 'bg-error-container text-on-error-container'
                          : 'bg-primary-fixed text-primary'
                      }`}
                    >
                      {b.status.replace('_', ' ')}
                    </span>
                  </div>
                  <h3 className="font-h4 text-h4 text-on-surface font-bold mt-0.5">
                    {b.service_name}
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Assigned: <strong>{b.worker_name}</strong> • Scheduled: {b.preferred_date} ({b.preferred_time_slot})
                  </p>
                  <p className="font-caption text-caption text-on-surface-variant mt-1">
                    Location: {b.address.house_no}, {b.address.street_area}
                  </p>
                </div>
              </div>

              <div className="flex flex-row md:flex-col items-end justify-between w-full md:w-auto gap-2 pt-sm md:pt-0 border-t md:border-t-0 border-surface-container-high">
                <div className="text-left md:text-right">
                  <span className="font-caption text-caption text-on-surface-variant block">Paid Fee</span>
                  <span className="font-h4 text-h4 text-secondary-container font-extrabold">₹49</span>
                </div>
                <button
                  onClick={() => navigate(`/tracking/${b.booking_code}`)}
                  className="bg-primary hover:bg-primary-container text-on-primary font-label-md text-xs px-lg py-2 rounded-lg font-bold transition-all shadow-sm flex items-center gap-1"
                >
                  <span>View Timeline</span>
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};
