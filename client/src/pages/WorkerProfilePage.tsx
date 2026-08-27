import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { api } from '../services/api';
import { Worker } from '../types';
import { RatingStars } from '../components/common/RatingStars';

export const WorkerProfilePage: React.FC = () => {
  const { workerId } = useParams<{ workerId: string }>();
  const navigate = useNavigate();
  const { setSelectedWorker } = useBooking();

  const [worker, setWorker] = useState<Worker | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (workerId) {
      setIsLoading(true);
      api
        .getWorkerById(workerId)
        .then((res) => {
          setWorker(res.worker);
          setIsLoading(false);
        })
        .catch((err) => {
          console.warn('Failed to load worker profile:', err);
          setIsLoading(false);
        });
    }
  }, [workerId]);

  const handleBookThisWorker = () => {
    if (worker) {
      setSelectedWorker(worker);
      navigate(`/booking-summary/${worker.id}`);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-[1280px] mx-auto p-xl">
        <div className="h-64 bg-surface-container-low rounded-xl animate-pulse mb-lg" />
        <div className="grid grid-cols-1 md:grid-cols-12 gap-lg">
          <div className="md:col-span-7 h-96 bg-surface-container-low rounded-xl animate-pulse" />
          <div className="md:col-span-5 h-96 bg-surface-container-low rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (!worker) {
    return (
      <div className="max-w-md mx-auto p-3xl text-center">
        <h2 className="font-h3 text-h3 text-on-surface mb-2">Worker Not Found</h2>
        <button
          onClick={() => navigate('/workers')}
          className="px-lg py-2 bg-primary text-on-primary rounded-lg font-label-md"
        >
          Back to Workers
        </button>
      </div>
    );
  }

  return (
    <main className="w-full max-w-[1280px] mx-auto px-margin-mobile md:px-margin-desktop py-lg md:py-2xl">
      {/* Breadcrumb */}
      <button
        onClick={() => navigate(-1)}
        className="mb-md md:mb-lg flex items-center text-on-surface-variant hover:text-primary cursor-pointer transition-colors w-fit group"
      >
        <span className="material-symbols-outlined text-[20px] mr-xs group-hover:-translate-x-1 transition-transform">
          arrow_back
        </span>
        <span className="font-label-md text-label-md">Back to matching workers</span>
      </button>

      {/* Worker Profile Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-lg md:gap-xl">
        {/* Bento Box 1: Hero Profile (Spans full width top) */}
        <section className="md:col-span-12 bg-surface rounded-xl border border-surface-container-high shadow-[0_1px_3px_rgba(15,23,42,0.08)] overflow-hidden">
          <div className="p-lg md:p-xl flex flex-col md:flex-row items-center md:items-start gap-lg md:gap-2xl relative">
            {/* Avatar Column */}
            <div className="relative shrink-0 flex flex-col items-center">
              <div className="relative w-32 h-32 md:w-44 md:h-44 rounded-full border-4 border-surface shadow-[0_10px_15px_-3px_rgba(15,23,42,0.1)] z-10 bg-surface-container-high overflow-hidden">
                <img
                  src={worker.avatar_url}
                  alt={worker.full_name}
                  className="w-full h-full object-cover"
                />
              </div>
              {/* Verification Checkmark Overlay */}
              <div
                className="absolute bottom-2 md:bottom-3 right-2 md:right-3 bg-[#16a34a] text-on-primary rounded-full p-1.5 border-2 border-surface z-20 flex items-center justify-center shadow-md"
                title="Aadhaar & Skill Verified Professional"
              >
                <span className="material-symbols-outlined text-[18px] md:text-[22px] block">
                  verified
                </span>
              </div>
            </div>

            {/* Core Info Column */}
            <div className="flex-1 flex flex-col items-center md:items-start text-center md:text-left w-full mt-sm md:mt-0">
              <div className="flex flex-col md:flex-row md:items-center gap-xs md:gap-md mb-xs">
                <h1 className="font-h1-mobile md:font-h1 text-h1-mobile md:text-h1 text-on-surface font-bold">
                  {worker.full_name}
                </h1>
                <span className="inline-flex items-center gap-xs bg-surface-container-low text-primary-container px-sm py-1 rounded-full border border-primary-fixed-dim font-bold text-xs">
                  <span className="material-symbols-outlined text-[14px]">shield_person</span>
                  <span>Aadhaar & Police Verified</span>
                </span>
              </div>

              {/* Stats Row */}
              <div className="flex flex-wrap justify-center md:justify-start items-center gap-md md:gap-lg mt-md mb-lg w-full">
                <div className="flex items-center gap-xs">
                  <span
                    className="material-symbols-outlined text-secondary-container text-[20px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    star
                  </span>
                  <span className="font-h4 text-h4 text-on-surface font-bold">
                    {worker.rating.toFixed(1)}
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant ml-xs">
                    ({worker.reviews_count} Reviews)
                  </span>
                </div>
                <div className="w-1 h-1 rounded-full bg-outline-variant hidden md:block" />
                <div className="flex items-center gap-xs text-on-surface">
                  <span className="material-symbols-outlined text-outline text-[20px]">work</span>
                  <span className="font-label-md text-label-md">{worker.completed_jobs}+ Jobs Completed</span>
                </div>
                <div className="w-1 h-1 rounded-full bg-outline-variant hidden md:block" />
                <div className="flex items-center gap-xs text-on-surface">
                  <span className="material-symbols-outlined text-outline text-[20px]">schedule</span>
                  <span className="font-label-md text-label-md">{worker.experience_years} Years Experience</span>
                </div>
                <div className="w-1 h-1 rounded-full bg-outline-variant hidden md:block" />
                <div className="flex items-center gap-xs text-on-surface">
                  <span className="material-symbols-outlined text-outline text-[20px]">near_me</span>
                  <span className="font-label-md text-label-md">{worker.distance_km} km ({worker.city})</span>
                </div>
              </div>

              {/* CTA & Pricing Strip */}
              <div className="w-full bg-surface-container-low border border-surface-container-high rounded-xl p-md flex flex-col md:flex-row items-center justify-between gap-md mt-auto shadow-sm">
                <div className="flex items-center gap-sm">
                  <div className="w-10 h-10 rounded-full bg-inverse-primary flex items-center justify-center text-primary shrink-0">
                    <span className="material-symbols-outlined text-[20px]">payments</span>
                  </div>
                  <div className="text-left">
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Inspection Booking Fee
                    </p>
                    <p className="font-h4 text-h4 text-secondary-container font-extrabold">
                      ₹49 <span className="font-body-sm text-body-sm text-on-surface-variant font-normal">base fee (Est. ₹{worker.min_est_price}–₹{worker.max_est_price})</span>
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleBookThisWorker}
                  className="w-full md:w-auto bg-secondary-container hover:bg-secondary text-on-primary font-label-md text-label-md px-xl py-md rounded-lg shadow-md active:scale-95 transition-all flex items-center justify-center gap-sm font-bold"
                >
                  <span>Book {worker.full_name}</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Bento Box 2: Bio & Skills (Left Column) */}
        <div className="md:col-span-7 flex flex-col gap-lg md:gap-xl">
          {/* Bio Card */}
          <section className="bg-surface rounded-xl border border-surface-container-high shadow-[0_1px_3px_rgba(15,23,42,0.08)] p-lg">
            <h2 className="font-h3 text-h3 text-on-surface flex items-center gap-sm mb-md font-bold">
              <span className="material-symbols-outlined text-primary text-[24px]">person</span>
              <span>About Professional</span>
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
              "{worker.bio}"
            </p>
          </section>

          {/* Skills Card */}
          <section className="bg-surface rounded-xl border border-surface-container-high shadow-[0_1px_3px_rgba(15,23,42,0.08)] p-lg">
            <h2 className="font-h3 text-h3 text-on-surface flex items-center gap-sm mb-md font-bold">
              <span className="material-symbols-outlined text-primary text-[24px]">construction</span>
              <span>Verified Skills</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-sm">
              {worker.skills.map((skill, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col border rounded-xl p-md transition-all ${
                    skill.skill_level === 'Expert'
                      ? 'border-primary bg-surface-container-low shadow-sm'
                      : 'border-outline-variant bg-surface'
                  }`}
                >
                  <span className="font-label-md text-label-md text-on-surface mb-xs font-bold">
                    {skill.service_name}
                  </span>
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase w-fit ${
                      skill.skill_level === 'Expert'
                        ? 'bg-[#dcfce7] text-[#166534]'
                        : skill.skill_level === 'Intermediate'
                        ? 'bg-primary-fixed text-primary'
                        : 'bg-surface-container text-on-surface-variant'
                    }`}
                  >
                    {skill.skill_level}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Certifications Card */}
          <section className="bg-surface rounded-xl border border-surface-container-high shadow-[0_1px_3px_rgba(15,23,42,0.08)] p-lg relative overflow-hidden">
            <h2 className="font-h3 text-h3 text-on-surface flex items-center gap-sm mb-md font-bold">
              <span className="material-symbols-outlined text-primary text-[24px]">
                workspace_premium
              </span>
              <span>Licenses & Certifications</span>
            </h2>
            {worker.certifications && worker.certifications.length > 0 ? (
              <ul className="border-l-2 border-outline-variant ml-sm pl-md space-y-md">
                {worker.certifications.map((cert, idx) => (
                  <li key={idx} className="relative">
                    <span className="absolute -left-[25px] top-1.5 w-3.5 h-3.5 rounded-full bg-primary border-2 border-surface" />
                    <p className="font-label-md text-label-md text-on-surface font-bold">{cert.title}</p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Issued by {cert.issued_by} • {cert.issue_date}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Verified tradesman license on file.
              </p>
            )}
          </section>
        </div>

        {/* Bento Box 3: Reviews (Right Column) */}
        <div className="md:col-span-5 flex flex-col h-full">
          <section className="bg-surface rounded-xl border border-surface-container-high shadow-[0_1px_3px_rgba(15,23,42,0.08)] flex flex-col h-full min-h-[500px]">
            <div className="p-lg border-b border-surface-container-high flex justify-between items-center bg-surface-bright rounded-t-xl shrink-0">
              <h2 className="font-h3 text-h3 text-on-surface flex items-center gap-sm font-bold">
                <span className="material-symbols-outlined text-secondary-container text-[24px]">
                  reviews
                </span>
                <span>Customer Reviews</span>
              </h2>
              <span className="font-body-sm text-body-sm text-on-surface-variant bg-surface-container px-sm py-xs rounded-md font-bold">
                {worker.reviews.length} Verified
              </span>
            </div>

            {/* Scrollable Reviews List */}
            <div className="overflow-y-auto p-md space-y-md custom-scrollbar flex-1 max-h-[500px]">
              {worker.reviews.length === 0 ? (
                <div className="p-lg text-center text-on-surface-variant">
                  <p>No written reviews yet. Be the first to book and rate!</p>
                </div>
              ) : (
                worker.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-surface-bright border border-surface-container rounded-lg p-md transition-shadow hover:shadow-md"
                  >
                    <div className="flex justify-between items-start mb-sm">
                      <div className="flex items-center gap-sm">
                        <div className="w-9 h-9 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-xs">
                          {rev.author_avatar || rev.author_name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-label-md text-label-md text-on-surface font-bold">
                            {rev.author_name}
                          </p>
                          <p className="font-caption text-caption text-on-surface-variant">
                            {rev.date_ago}
                          </p>
                        </div>
                      </div>
                      <RatingStars rating={rev.rating} size="text-[16px]" />
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                      "{rev.comment}"
                    </p>
                    <div className="mt-sm inline-flex items-center gap-xs text-[11px] font-bold text-primary bg-surface-container-low px-2 py-0.5 rounded">
                      <span className="material-symbols-outlined text-[13px]">verified</span>
                      <span>Verified Service Completed</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-md border-t border-surface-container-high bg-surface-bright rounded-b-xl text-center shrink-0">
              <button
                onClick={handleBookThisWorker}
                className="w-full bg-primary hover:bg-primary-container text-on-primary font-label-md text-label-md py-2.5 rounded-lg font-bold transition-all shadow-sm"
              >
                Proceed to Book {worker.full_name.split(' ')[0]}
              </button>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};
