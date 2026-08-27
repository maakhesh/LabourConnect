import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Booking, Worker } from '../types';
import { RatingStars } from '../components/common/RatingStars';
import confetti from 'canvas-confetti';

const STATUS_STEPS: { status: Booking['status']; label: string; icon: string }[] = [
  { status: 'PENDING', label: 'Booking Confirmed', icon: 'check_circle' },
  { status: 'WORKER_NOTIFIED', label: 'Worker Notified', icon: 'notifications_active' },
  { status: 'ACCEPTED', label: 'Worker Accepted', icon: 'thumb_up' },
  { status: 'WORKER_TRAVELLING', label: 'Worker Travelling', icon: 'directions_car' },
  { status: 'WORKER_ARRIVED', label: 'Worker Arrived', icon: 'person_pin_circle' },
  { status: 'WORK_STARTED', label: 'Work Started', icon: 'engineering' },
  { status: 'WORK_COMPLETED', label: 'Work Completed', icon: 'task_alt' },
];

export const BookingTrackingPage: React.FC = () => {
  const { bookingCode } = useParams<{ bookingCode: string }>();
  const navigate = useNavigate();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [isRematching, setIsRematching] = useState(false);

  // Review Modal State
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const fetchBooking = async () => {
    try {
      const code = bookingCode || 'LC-98274';
      const res = await api.getBookingById(code);
      setBooking(res.booking);
      if (res.booking.status === 'WORK_COMPLETED' && !reviewSubmitted) {
        setShowReviewModal(true);
      }
    } catch (err) {
      console.warn('Failed to load booking:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBooking();
    const interval = setInterval(fetchBooking, 6000);
    return () => clearInterval(interval);
  }, [bookingCode]);

  const currentStepIndex = booking
    ? STATUS_STEPS.findIndex((s) => s.status === booking.status)
    : 0;

  const handleAdvanceStatus = async () => {
    if (!booking) return;
    const nextIdx = currentStepIndex + 1;
    if (nextIdx < STATUS_STEPS.length) {
      const nextStatus = STATUS_STEPS[nextIdx].status;
      setIsAdvancing(true);
      try {
        const res = await api.updateBookingStatus(booking.id, nextStatus);
        setBooking(res.booking);
        if (nextStatus === 'WORK_COMPLETED') {
          confetti({ particleCount: 70, spread: 60 });
          setShowReviewModal(true);
        }
      } catch (err: any) {
        alert(err.message || 'Status update failed');
      } finally {
        setIsAdvancing(false);
      }
    }
  };

  const handleSimulateRejection = async () => {
    if (!booking) return;
    setIsRematching(true);
    try {
      // 1. Mark as rematching
      await api.updateBookingStatus(booking.id, 'REMATCHING', 'Worker was unavailable. Auto-rematching...');
      // 2. Trigger rematch
      const res = await api.rematchBooking(booking.id);
      setBooking(res.booking);
      if (res.success && res.newWorker) {
        alert(`New worker assigned: ${res.newWorker.full_name} (${res.newWorker.rating} ★)`);
      } else {
        alert('No other worker was available.');
      }
    } catch (err: any) {
      alert(err.message || 'Rematch failed');
    } finally {
      setIsRematching(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking) return;
    setIsSubmittingReview(true);
    try {
      await api.submitReview({
        worker_id: booking.worker_id,
        booking_id: booking.id,
        rating: reviewRating,
        comment: reviewComment,
      });
      setReviewSubmitted(true);
      setShowReviewModal(false);
      alert('Thank you for rating your service experience!');
    } catch (err: any) {
      alert(err.message || 'Failed to submit review');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-xl">
        <div className="h-48 bg-surface-container-low rounded-xl animate-pulse mb-lg" />
        <div className="h-96 bg-surface-container-low rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="max-w-md mx-auto p-3xl text-center">
        <h2 className="font-h3 text-h3 text-on-surface mb-2">Booking Not Found</h2>
        <button
          onClick={() => navigate('/my-bookings')}
          className="px-lg py-2 bg-primary text-on-primary rounded-lg font-label-md"
        >
          View My Bookings
        </button>
      </div>
    );
  }

  return (
    <main className="flex-grow w-full max-w-5xl mx-auto px-margin-mobile md:px-margin-desktop py-xl">
      {/* Top Banner Header */}
      <div className="mb-lg flex flex-col md:flex-row md:items-center justify-between gap-md">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-primary text-on-primary text-xs font-mono font-bold px-2.5 py-1 rounded-md">
              #{booking.booking_code}
            </span>
            <span
              className={`font-label-md text-xs font-bold px-3 py-1 rounded-full ${
                booking.status === 'WORK_COMPLETED'
                  ? 'bg-[#dcfce7] text-[#166534]'
                  : booking.status === 'REMATCHING'
                  ? 'bg-secondary-fixed text-secondary'
                  : 'bg-primary-container text-on-primary'
              }`}
            >
              {booking.status.replace('_', ' ')}
            </span>
          </div>
          <h1 className="font-h2 text-h2 text-on-surface mt-1 font-bold">
            {booking.service_name} • Live Tracking
          </h1>
        </div>

        {/* Demo Action Bar */}
        <div className="flex flex-wrap items-center gap-2 bg-surface-container-low p-2 rounded-xl border border-surface-container-high">
          <span className="font-caption text-[11px] font-bold text-on-surface-variant uppercase px-1">
            Demo Controls:
          </span>
          {currentStepIndex < STATUS_STEPS.length - 1 && (
            <button
              onClick={handleAdvanceStatus}
              disabled={isAdvancing}
              className="bg-primary hover:bg-primary-container text-on-primary font-label-md text-xs px-md py-1.5 rounded-lg font-bold transition-all flex items-center gap-1 shadow-sm"
            >
              <span className="material-symbols-outlined text-[16px]">fast_forward</span>
              <span>{isAdvancing ? 'Updating...' : 'Advance Next State'}</span>
            </button>
          )}

          {booking.status !== 'WORK_COMPLETED' && (
            <button
              onClick={handleSimulateRejection}
              disabled={isRematching}
              className="bg-error hover:bg-error/90 text-on-error font-label-md text-xs px-md py-1.5 rounded-lg font-bold transition-all flex items-center gap-1 shadow-sm"
              title="Simulates worker unavailable -> automatic rematching"
            >
              <span className="material-symbols-outlined text-[16px]">shuffle</span>
              <span>{isRematching ? 'Rematching...' : 'Simulate Rejection & Rematch'}</span>
            </button>
          )}

          {booking.status === 'WORK_COMPLETED' && (
            <button
              onClick={() => setShowReviewModal(true)}
              className="bg-secondary-container hover:bg-secondary text-on-primary font-label-md text-xs px-md py-1.5 rounded-lg font-bold transition-all flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]">rate_review</span>
              <span>Rate Worker</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-lg">
        {/* Left Column: Worker Card & Simulated Live Map (5 cols) */}
        <div className="md:col-span-5 flex flex-col gap-lg">
          {/* Worker Live Info */}
          <div className="bg-surface rounded-xl border border-surface-container-high p-lg shadow-sm">
            <div className="flex items-center gap-md mb-md">
              <div className="relative">
                <img
                  src={
                    booking.worker_avatar ||
                    'https://lh3.googleusercontent.com/aida-public/AB6AXuBTMLtFbR42f5cXPy7fk7LB8CspyzLDG4B1en-VGF3k5zP5vzn8p8mCv_3COch5cGOn-nI-_z6ACE8BUCBUVdjDSM9m05n8GY0Let2j7DpxaR1QlR9a9aqruzJ7JKk8Wn8z_wkq6JihEzd2daMIHgZuU2TsUWj5K94Hp3SnfOkRpRcwV2bjhm5RheHLVszxlATM1QUEpn_B-myzbWLFUqGbkdFFgcURCrWCpEIbVeiiLW6rQGo328yQcw'
                  }
                  alt={booking.worker_name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-primary"
                />
                <span className="absolute bottom-0 right-0 w-4 h-4 bg-[#16a34a] border-2 border-surface rounded-full" />
              </div>
              <div>
                <h3 className="font-h4 text-h4 text-on-surface font-bold">{booking.worker_name}</h3>
                <div className="flex items-center gap-1 text-sm text-on-surface-variant">
                  <span
                    className="material-symbols-outlined text-secondary-container text-[16px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    star
                  </span>
                  <span className="font-bold text-on-surface">{booking.worker_rating}</span>
                  <span>• Verified Technician</span>
                </div>
              </div>
            </div>

            {/* Quick Call & Message */}
            <div className="grid grid-cols-2 gap-sm pt-md border-t border-surface-container-high">
              <a
                href={`tel:${booking.worker_phone}`}
                className="flex items-center justify-center gap-1.5 py-2 rounded-lg bg-surface-container-low border border-surface-container-high hover:bg-primary hover:text-on-primary text-primary font-label-md text-xs font-bold transition-all"
              >
                <span className="material-symbols-outlined text-[18px]">call</span>
                <span>Call Worker</span>
              </a>
              <button
                type="button"
                onClick={() => alert(`Direct in-app messaging connected with ${booking.worker_name}`)}
                className="flex items-center justify-center gap-1.5 py-2 rounded-lg bg-surface-container-low border border-surface-container-high hover:bg-surface-container text-on-surface font-label-md text-xs font-bold transition-all"
              >
                <span className="material-symbols-outlined text-[18px]">chat</span>
                <span>Chat</span>
              </button>
            </div>
          </div>

          {/* Simulated Live Route Map */}
          <div className="bg-surface rounded-xl border border-surface-container-high overflow-hidden shadow-sm flex flex-col">
            <div className="relative h-60 w-full bg-surface-container-low">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBsF29lDWVRFrHzpyd0DWMJ-jJhco_rdYCBIg623XJxZ8rn9yB-CcY_3JBkX9Hj6mxb2HVutpevs4gCGxni71AMCtS9O6uBOCAN3zd9LMZ63NkoOpEDFD0dHYtzmSL06-g6utz_ouozXz4nqi1RrG20TlL6YnUEzdL8Z6KlDvwpw4f0H_aufliRdmXZqWOk1nkrlPIPaLprciTTsfrMWawjOFlU1YGglrJ29tDw4u7RtAIEbvtjQw9pNw"
                alt="Live route GPS"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 bg-surface/95 backdrop-blur-sm px-3 py-1 rounded-full shadow-md text-xs font-bold text-primary flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#16a34a] animate-ping" />
                <span>Live GPS Tracking Active</span>
              </div>
              <div className="absolute bottom-3 right-3 bg-on-surface/90 text-on-primary text-xs font-bold px-3 py-1.5 rounded-lg shadow-md">
                ETA: ~{booking.eta_minutes} Minutes
              </div>
            </div>
            <div className="p-md text-xs text-on-surface-variant bg-surface flex justify-between items-center">
              <span>Destination: {booking.address.street_area}</span>
              <span className="font-bold text-primary">2.4 km away</span>
            </div>
          </div>

          {/* Problem Details Preview */}
          <div className="bg-surface rounded-xl border border-surface-container-high p-md shadow-sm">
            <h4 className="font-label-md text-label-md text-on-surface font-bold mb-1">
              Issue Reported
            </h4>
            <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
              "{booking.problem_description}"
            </p>
          </div>
        </div>

        {/* Right Column: Interactive State Timeline (7 cols) */}
        <div className="md:col-span-7 bg-surface rounded-xl border border-surface-container-high p-lg md:p-xl shadow-sm">
          <h2 className="font-h3 text-h3 text-on-surface font-bold mb-lg flex items-center justify-between">
            <span>Booking Lifecycle</span>
            <span className="font-caption text-caption text-on-surface-variant font-normal">
              Live Status Machine
            </span>
          </h2>

          <div className="relative border-l-2 border-surface-container-high ml-4 space-y-6">
            {STATUS_STEPS.map((step, idx) => {
              const isPast = idx < currentStepIndex;
              const isCurrent = idx === currentStepIndex;
              const isFuture = idx > currentStepIndex;

              return (
                <div key={step.status} className="relative pl-6">
                  {/* Status Ring / Icon */}
                  <span
                    className={`absolute -left-[17px] top-0 w-8 h-8 rounded-full flex items-center justify-center border-2 border-surface transition-all ${
                      isPast
                        ? 'bg-primary text-on-primary shadow-sm'
                        : isCurrent
                        ? 'bg-secondary-container text-on-primary ring-4 ring-secondary-container/20 shadow-md animate-pulse'
                        : 'bg-surface-container-high text-outline'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {isPast ? 'check' : step.icon}
                    </span>
                  </span>

                  <div>
                    <div className="flex items-center justify-between">
                      <h4
                        className={`font-label-md text-label-md ${
                          isCurrent
                            ? 'text-secondary-container font-extrabold text-base'
                            : isPast
                            ? 'text-on-surface font-bold'
                            : 'text-outline font-medium'
                        }`}
                      >
                        {step.label}
                      </h4>
                      {isCurrent && (
                        <span className="bg-secondary-container/10 text-secondary-container font-caption text-[11px] font-bold px-2 py-0.5 rounded-full">
                          Current Stage
                        </span>
                      )}
                    </div>

                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                      {step.status === 'PENDING' && '₹49 inspection fee confirmed. System looking for technician.'}
                      {step.status === 'WORKER_NOTIFIED' && 'Request transmitted to nearby verified workers.'}
                      {step.status === 'ACCEPTED' && `${booking.worker_name} has accepted your service request.`}
                      {step.status === 'WORKER_TRAVELLING' && 'Technician is en-route to your address.'}
                      {step.status === 'WORKER_ARRIVED' && 'Technician has reached your location for inspection.'}
                      {step.status === 'WORK_STARTED' && 'Work is underway according to agreed scope.'}
                      {step.status === 'WORK_COMPLETED' && 'Job successfully completed. Final settlement verified.'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Payment & Invoice Summary Strip */}
          <div className="mt-xl pt-lg border-t border-surface-container-high flex flex-col sm:flex-row justify-between items-start sm:items-center gap-md bg-surface-container-low p-md rounded-xl">
            <div>
              <span className="font-caption text-caption text-on-surface-variant block">
                Booking / Inspection Fee
              </span>
              <span className="font-h4 text-h4 text-[#166534] font-extrabold">
                ₹49.00 (Paid via UPI/Card)
              </span>
            </div>
            <div className="text-left sm:text-right">
              <span className="font-caption text-caption text-on-surface-variant block">
                Estimated Work Price
              </span>
              <span className="font-h4 text-h4 text-on-surface font-bold">
                ₹{booking.min_est_price} - ₹{booking.max_est_price}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-surface p-xl rounded-2xl shadow-2xl border border-surface-container-high animate-fade-in-up">
            <h3 className="font-h3 text-h3 text-on-surface font-bold text-center mb-xs">
              Rate Your Experience
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant text-center mb-lg">
              How was your service with <strong>{booking.worker_name}</strong> for {booking.service_name}?
            </p>

            <form onSubmit={handleSubmitReview} className="space-y-md">
              {/* Star Picker */}
              <div className="flex justify-center gap-2 my-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-1 text-secondary-container hover:scale-125 transition-transform"
                  >
                    <span
                      className="material-symbols-outlined text-[36px]"
                      style={{
                        fontVariationSettings: star <= reviewRating ? "'FILL' 1" : "'FILL' 0",
                      }}
                    >
                      star
                    </span>
                  </button>
                ))}
              </div>

              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-1">
                  Written Feedback
                </label>
                <textarea
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="The technician was punctual, solved the leak cleanly..."
                  className="w-full bg-surface-container-low border border-surface-container-high rounded-lg p-sm font-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                  required
                />
              </div>

              <div className="flex gap-2 pt-sm">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="flex-1 py-2.5 border border-outline-variant text-on-surface-variant rounded-lg font-label-md text-sm hover:bg-surface-container-low"
                >
                  Later
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="flex-1 py-2.5 bg-secondary-container hover:bg-secondary text-on-primary rounded-lg font-label-md text-sm font-bold shadow-md transition-all"
                >
                  {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};
