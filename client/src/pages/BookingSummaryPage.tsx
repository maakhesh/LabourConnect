import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import { api } from '../services/api';
import { Worker } from '../types';

export const BookingSummaryPage: React.FC = () => {
  const { workerId } = useParams<{ workerId: string }>();
  const navigate = useNavigate();
  const { selectedAddress, isAuthenticated, openAuthModal } = useAuth();
  const { draft, setSelectedWorker, setActiveBooking } = useBooking();

  const [worker, setWorker] = useState<Worker | null>(draft.selectedWorker);
  const [isLoading, setIsLoading] = useState(!draft.selectedWorker);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!draft.selectedWorker && workerId) {
      setIsLoading(true);
      api
        .getWorkerById(workerId)
        .then((res) => {
          setWorker(res.worker);
          setSelectedWorker(res.worker);
          setIsLoading(false);
        })
        .catch((err) => {
          console.warn('Failed to load worker:', err);
          setIsLoading(false);
        });
    }
  }, [workerId, draft.selectedWorker]);

  const handleProceedToPayment = async () => {
    if (!isAuthenticated) {
      openAuthModal();
      return;
    }

    if (!selectedAddress) {
      navigate('/address-setup');
      return;
    }

    setIsSubmitting(true);
    try {
      // Create initial pending booking in DB
      const res = await api.createBooking({
        worker_id: worker?.id || 'worker-rajesh-k',
        worker_name: worker?.full_name || 'Rajesh K.',
        worker_avatar: worker?.avatar_url || '',
        worker_rating: worker?.rating || 4.8,
        worker_phone: worker?.phone_number || '+91 98200 45678',
        service_id: draft.service?.id || 'plumbing',
        service_name: draft.service?.name || 'Plumbing Repair',
        service_icon: draft.service?.icon_name || 'plumbing',
        problem_description: draft.problemDescription || 'Need leak inspection',
        ai_assessment: draft.aiAssessment,
        photos: draft.photos,
        preferred_date: draft.preferredDate,
        preferred_time_slot: draft.preferredTimeSlot,
        urgency: draft.urgency,
        address: selectedAddress,
        min_est_price: worker?.min_est_price || 500,
        max_est_price: worker?.max_est_price || 800,
      });

      setActiveBooking(res.booking);
      navigate(`/payment?bookingId=${res.booking.id}`);
    } catch (err: any) {
      alert(err.message || 'Failed to create booking');
    } finally {
      setIsSubmitting(false);
    }
  };

  const minEst = worker?.min_est_price || 500;
  const maxEst = worker?.max_est_price || 800;
  const minTotal = minEst + 49;
  const maxTotal = maxEst + 49;

  return (
    <div className="bg-background text-on-surface min-h-screen flex flex-col font-body-md">
      {/* Transactional Top Bar */}
      <header className="w-full px-margin-mobile md:px-margin-desktop h-16 flex items-center bg-surface border-b border-surface-container-high sticky top-0 z-50">
        <button
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="p-2 -ml-2 rounded-full hover:bg-surface-container-low transition-colors flex items-center justify-center text-on-surface"
        >
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
        </button>
        <h1 className="ml-sm font-h3 text-h3 text-on-surface font-extrabold flex-1 text-center pr-8">
          Booking Summary
        </h1>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-margin-mobile md:px-margin-desktop py-lg pb-3xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-lg items-start">
          {/* Left Column: Details & Logistics */}
          <div className="col-span-1 md:col-span-7 flex flex-col gap-lg">
            {/* Service Details Card */}
            <section className="bg-surface rounded-xl border border-surface-container-high p-md md:p-lg shadow-sm">
              <div className="flex items-start justify-between mb-md">
                <div>
                  <span className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-surface-container-low text-primary font-label-md text-label-md mb-xs font-bold">
                    <span className="material-symbols-outlined text-[16px]">
                      {draft.service?.icon_name || 'plumbing'}
                    </span>
                    <span>{draft.service?.name || 'Plumbing'} Service</span>
                  </span>
                  <h2 className="font-h4 text-h4 text-on-surface mt-sm font-bold">
                    {draft.aiAssessment?.identified_issue || 'Service & Repair Inspection'}
                  </h2>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-md border-t border-surface-container-high pt-md">
                <div className="w-full sm:w-24 h-24 rounded-lg overflow-hidden shrink-0 border border-surface-container-high bg-surface-container-low">
                  <img
                    alt="Issue thumbnail"
                    className="w-full h-full object-cover"
                    src={
                      draft.photos[0] ||
                      'https://lh3.googleusercontent.com/aida-public/AB6AXuAdmT2ARjyf6Ttk_WpzP2CmTqdzeLC-jpOEmJR-MZFxHgUo2PrqhD73RrL3XQIIU6G-QXxf-dP2ivRHC_3xywzFf7F0uA_ieOiOZ08A4nNuCseUwi9MSUvGflKXEyoWtsfXU0KRdiw2p6tctnrZtl6nNSNOtao2PG4udkvhd47xCNZk4zS6FvfioUgH4EUZ9rbI4c5ODeUN1MX-Eol0jx4N5hrceSoVNEFapSVpdmu4eahWsSKQ86bz3g'
                    }
                  />
                </div>
                <div className="flex-1">
                  <h3 className="font-label-md text-label-md text-on-surface-variant mb-xs font-bold">
                    Problem Description
                  </h3>
                  <p className="font-body-md text-body-md text-on-surface leading-relaxed">
                    {draft.problemDescription ||
                      'Continuous leak under the kitchen sink. Trap pipe is cracked and water is pooling on the cabinet floor.'}
                  </p>
                </div>
              </div>
            </section>

            {/* Logistics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
              {/* Schedule Card */}
              <section className="bg-surface rounded-xl border border-surface-container-high p-md shadow-sm flex flex-col">
                <div className="flex items-center gap-sm text-primary mb-sm">
                  <span className="material-symbols-outlined">calendar_today</span>
                  <h3 className="font-label-md text-label-md text-on-surface font-bold">
                    Appointment Time
                  </h3>
                </div>
                <p className="font-body-lg text-body-lg font-bold text-on-surface mt-auto">
                  {draft.preferredDate || new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </p>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  {draft.preferredTimeSlot || 'Morning (8AM - 12PM)'}
                </p>
              </section>

              {/* Location Card */}
              <section className="bg-surface rounded-xl border border-surface-container-high p-md shadow-sm flex flex-col">
                <div className="flex items-center gap-sm text-primary mb-sm">
                  <span className="material-symbols-outlined">location_on</span>
                  <h3 className="font-label-md text-label-md text-on-surface font-bold">
                    Service Address
                  </h3>
                </div>
                <p className="font-body-md text-body-md text-on-surface font-medium mt-auto">
                  {selectedAddress
                    ? `${selectedAddress.house_no}, ${selectedAddress.street_area}`
                    : '123, Main St, Apt 4B'}
                </p>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {selectedAddress ? `${selectedAddress.city}, ${selectedAddress.state}` : 'Mumbai, Maharashtra'}
                </p>
              </section>
            </div>

            {/* Worker Info Card */}
            {worker && (
              <section className="bg-surface rounded-xl border border-surface-container-high p-md shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
                <div className="flex items-center gap-md">
                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-primary-container relative">
                    <img
                      src={worker.avatar_url}
                      alt={worker.full_name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-0 right-0 bg-[#16a34a] text-white rounded-full p-[2px] border-2 border-surface">
                      <span className="material-symbols-outlined text-[10px] block">verified</span>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-h4 text-h4 text-on-surface font-bold">{worker.full_name}</h3>
                    <div className="flex items-center gap-xs mt-xs">
                      <span
                        className="material-symbols-outlined text-secondary-container text-[16px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        star
                      </span>
                      <span className="font-label-md text-label-md text-on-surface font-bold">
                        {worker.rating.toFixed(1)}
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        ({worker.completed_jobs}+ jobs completed)
                      </span>
                    </div>
                  </div>
                </div>
                <div className="hidden sm:block">
                  <span className="bg-surface-container px-sm py-xs rounded text-primary font-label-md text-label-md font-bold">
                    Verified Expert
                  </span>
                </div>
              </section>
            )}
          </div>

          {/* Right Column: Transparent Pricing & CTA */}
          <div className="col-span-1 md:col-span-5 relative">
            <div className="sticky top-24 bg-surface rounded-xl border border-surface-container-high shadow-lg overflow-hidden flex flex-col">
              <div className="p-md md:p-lg border-b border-surface-container-high bg-surface-container-lowest">
                <h2 className="font-h4 text-h4 text-on-surface mb-md font-bold">
                  Price Breakdown
                </h2>
                <div className="flex flex-col gap-sm">
                  <div className="flex justify-between items-center">
                    <span className="font-body-md text-body-md text-on-surface-variant flex items-center gap-xs">
                      <span>Booking / Inspection Fee</span>
                      <span
                        title="Fixed booking charge required to dispatch verified technician"
                        className="material-symbols-outlined text-[16px] text-outline cursor-help"
                      >
                        info
                      </span>
                    </span>
                    <span className="font-h4 text-h4 text-on-surface font-bold">₹49</span>
                  </div>
                  <div className="flex justify-between items-center text-on-surface-variant">
                    <span className="font-body-md text-body-md">Estimated Service Cost</span>
                    <span className="font-body-md text-body-md font-semibold">
                      ₹{minEst} - ₹{maxEst}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-md md:p-lg bg-surface-container-lowest">
                <div className="flex justify-between items-end mb-sm">
                  <span className="font-h4 text-h4 text-on-surface font-bold">Estimated Total</span>
                  <span className="font-h3 text-h3 text-primary font-extrabold">
                    ₹{minTotal} - ₹{maxTotal}
                  </span>
                </div>
                <div className="bg-surface-container-low rounded-lg p-sm mt-md flex items-start gap-sm border border-surface-container-high">
                  <span className="material-symbols-outlined text-secondary-container mt-[2px] text-[18px]">
                    error_outline
                  </span>
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                    <strong>₹49 is the booking fee due now.</strong> Final service cost will be confirmed after on-site inspection based on actual parts & work.
                  </p>
                </div>
              </div>

              <div className="p-md md:p-lg pt-0 bg-surface-container-lowest mt-auto">
                <button
                  type="button"
                  onClick={handleProceedToPayment}
                  disabled={isSubmitting}
                  className="w-full bg-secondary-container hover:bg-secondary text-on-primary font-label-md text-label-md py-md rounded-xl shadow-md hover:shadow-lg transition-all active:scale-[0.98] flex justify-center items-center gap-sm font-bold text-base cursor-pointer"
                >
                  <span>{isSubmitting ? 'Creating Booking...' : 'Confirm & Pay ₹49'}</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
                <p className="text-center font-caption text-caption text-on-surface-variant mt-sm flex items-center justify-center gap-xs">
                  <span className="material-symbols-outlined text-[14px]">lock</span>
                  <span>Secure 256-bit encrypted payment</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
