import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { api } from '../services/api';
import { Worker } from '../types';

export const WorkerSearchPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setSelectedWorker, draft } = useBooking();

  const serviceId = searchParams.get('serviceId') || draft.service?.id || 'plumbing';

  const [workers, setWorkers] = useState<Worker[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'rating' | 'distance' | 'price' | 'experience'>('rating');
  const [minRating, setMinRating] = useState<number | undefined>();
  const [maxDistance, setMaxDistance] = useState<number | undefined>();

  useEffect(() => {
    setIsLoading(true);
    api
      .getWorkers({
        serviceId,
        sortBy,
        minRating,
        maxDistance,
      })
      .then((res) => {
        setWorkers(res.workers);
        setIsLoading(false);
      })
      .catch((err) => {
        console.warn('Failed to load workers:', err);
        setIsLoading(false);
      });
  }, [serviceId, sortBy, minRating, maxDistance]);

  const handleBookWorker = (worker: Worker) => {
    setSelectedWorker(worker);
    navigate(`/booking-summary/${worker.id}`);
  };

  const serviceTitle =
    draft.service?.name ||
    (serviceId ? serviceId.charAt(0).toUpperCase() + serviceId.slice(1).replace('-', ' ') : 'Plumbing');

  return (
    <main className="flex-grow w-full max-w-[1280px] mx-auto px-margin-mobile md:px-margin-desktop py-xl">
      {/* Header & Filters */}
      <div className="mb-lg">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-md mb-md">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-primary mb-1">
              <span>Matched to: {draft.aiAssessment?.identified_issue || 'Service Issue'}</span>
            </div>
            <h1 className="font-h1 text-h1-mobile md:text-h1 text-on-surface mb-xs">
              Top {serviceTitle} Specialists Matched for You
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant flex items-center gap-xs">
              <span className="material-symbols-outlined text-[18px] text-[#16a34a]">verified</span>
              <span>Matched based on skill proficiency, real-time availability, distance, and verified reviews.</span>
            </p>
          </div>
        </div>

        {/* Filter Chips Bar */}
        <div className="flex flex-wrap items-center gap-sm mt-md">
          <button
            onClick={() => setSortBy('rating')}
            className={`px-md py-1.5 rounded-full border font-label-md text-label-md transition-all flex items-center gap-xs cursor-pointer ${
              sortBy === 'rating'
                ? 'bg-primary-container text-on-primary-container border-primary-container font-bold shadow-sm'
                : 'border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
            }`}
          >
            <span>Highest Rating</span>
            <span className="material-symbols-outlined text-[16px]">star</span>
          </button>

          <button
            onClick={() => setSortBy('distance')}
            className={`px-md py-1.5 rounded-full border font-label-md text-label-md transition-all flex items-center gap-xs cursor-pointer ${
              sortBy === 'distance'
                ? 'bg-primary-container text-on-primary-container border-primary-container font-bold shadow-sm'
                : 'border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
            }`}
          >
            <span>Nearest Distance</span>
            <span className="material-symbols-outlined text-[16px]">near_me</span>
          </button>

          <button
            onClick={() => setSortBy('price')}
            className={`px-md py-1.5 rounded-full border font-label-md text-label-md transition-all flex items-center gap-xs cursor-pointer ${
              sortBy === 'price'
                ? 'bg-primary-container text-on-primary-container border-primary-container font-bold shadow-sm'
                : 'border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
            }`}
          >
            <span>Lowest Price</span>
            <span className="material-symbols-outlined text-[16px]">payments</span>
          </button>

          <button
            onClick={() => setSortBy('experience')}
            className={`px-md py-1.5 rounded-full border font-label-md text-label-md transition-all flex items-center gap-xs cursor-pointer ${
              sortBy === 'experience'
                ? 'bg-primary-container text-on-primary-container border-primary-container font-bold shadow-sm'
                : 'border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
            }`}
          >
            <span>Most Experienced</span>
            <span className="material-symbols-outlined text-[16px]">military_tech</span>
          </button>
        </div>
      </div>

      {/* Workers List */}
      {isLoading ? (
        <div className="flex flex-col gap-md py-lg">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="bg-surface-container-low h-40 rounded-xl animate-pulse border border-surface-container-high"
            />
          ))}
        </div>
      ) : workers.length === 0 ? (
        <div className="p-3xl text-center bg-surface-container-lowest rounded-xl border border-surface-container-high my-lg">
          <span className="material-symbols-outlined text-5xl text-outline mb-2">person_off</span>
          <h3 className="font-h3 text-h3 text-on-surface mb-2">No matching workers found</h3>
          <p className="font-body-md text-body-md text-on-surface-variant mb-md">
            No workers currently match the chosen criteria in this area.
          </p>
          <button
            onClick={() => {
              setMinRating(undefined);
              setMaxDistance(undefined);
              setSortBy('rating');
            }}
            className="px-lg py-2 bg-primary text-on-primary rounded-lg font-label-md text-label-md"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-lg">
          {workers.map((worker) => (
            <div
              key={worker.id}
              className="bg-surface-container-lowest border border-surface-container-high rounded-xl p-md md:p-lg shadow-[0_1px_3px_rgba(15,23,42,0.08)] hover:shadow-[0_10px_15px_-3px_rgba(15,23,42,0.1)] transition-all duration-300 flex flex-col md:flex-row gap-md items-start md:items-center group"
            >
              {/* Avatar Column */}
              <div className="relative flex-shrink-0">
                <img
                  src={worker.avatar_url}
                  alt={worker.full_name}
                  className="w-20 h-20 md:w-24 md:h-24 rounded-full object-cover border-2 border-surface-container"
                />
                <div
                  className="absolute bottom-0 right-0 bg-[#dcfce7] text-[#166534] rounded-full p-[2px] border-2 border-surface-container-lowest shadow-sm"
                  title="Aadhaar & Skill Verified"
                >
                  <span className="material-symbols-outlined text-[16px] block">check_circle</span>
                </div>
              </div>

              {/* Info Column */}
              <div className="flex-grow flex flex-col gap-xs w-full">
                <div className="flex flex-col sm:flex-row justify-between items-start w-full gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/workers/${worker.id}`}
                        className="font-h4 text-h4 text-on-surface font-bold hover:text-primary transition-colors"
                      >
                        {worker.full_name}
                      </Link>
                      {worker.matchScore && (
                        <span className="bg-[#dcfce7] text-[#166534] font-label-md text-xs font-bold px-2 py-0.5 rounded-full">
                          {worker.matchScore}% Match
                        </span>
                      )}
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant font-medium">
                      {worker.tagline}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="font-h4 text-h4 text-secondary-container font-extrabold">
                      ₹{worker.min_est_price} - ₹{worker.max_est_price}
                    </p>
                    <p className="font-caption text-caption text-outline">
                      Est. service cost (+ ₹49 booking fee)
                    </p>
                  </div>
                </div>

                {/* Badges & Stats Strip */}
                <div className="flex flex-wrap items-center gap-md mt-2">
                  <div className="flex items-center gap-xs">
                    <span
                      className="material-symbols-outlined text-secondary-container text-[18px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                    <span className="font-label-md text-label-md text-on-surface font-bold">
                      {worker.rating.toFixed(1)}
                    </span>
                    <span className="font-body-sm text-body-sm text-outline">
                      ({worker.reviews_count} reviews)
                    </span>
                  </div>

                  <div className="flex items-center gap-xs text-on-surface-variant">
                    <span className="material-symbols-outlined text-[18px]">task_alt</span>
                    <span className="font-body-sm text-body-sm">{worker.completed_jobs}+ jobs</span>
                  </div>

                  <div className="flex items-center gap-xs text-on-surface-variant">
                    <span className="material-symbols-outlined text-[18px]">location_on</span>
                    <span className="font-body-sm text-body-sm">{worker.distance_km} km away</span>
                  </div>
                </div>

                {/* Skill Chips */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {worker.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${
                        skill.skill_level === 'Expert'
                          ? 'bg-[#dcfce7] text-[#166534] border-[#bbf7d0]'
                          : 'bg-surface-container text-on-surface-variant border-surface-container-high'
                      }`}
                    >
                      {skill.service_name} ({skill.skill_level})
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Column */}
              <div className="w-full md:w-auto mt-sm md:mt-0 flex-shrink-0 flex flex-row md:flex-col gap-2">
                <button
                  onClick={() => handleBookWorker(worker)}
                  className="flex-1 md:flex-none bg-secondary-container hover:bg-secondary text-on-primary font-label-md text-label-md py-2.5 px-xl rounded-lg font-bold shadow-md hover:shadow-lg transition-all active:scale-95 text-center"
                >
                  Book Now
                </button>
                <Link
                  to={`/workers/${worker.id}`}
                  className="flex-1 md:flex-none text-center py-2 px-md border border-outline-variant text-primary hover:bg-surface-container-low rounded-lg font-label-md text-xs font-bold transition-colors"
                >
                  View Profile
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};
