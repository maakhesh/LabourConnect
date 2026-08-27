import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import { api } from '../services/api';
import { ServiceCategory } from '../types';

export const ServiceRequestPage: React.FC = () => {
  const { serviceId } = useParams<{ serviceId: string }>();
  const navigate = useNavigate();
  const { selectedAddress, isAuthenticated, openAuthModal } = useAuth();
  const { draft, setService, setProblemDetails } = useBooking();

  const [currentService, setCurrentService] = useState<ServiceCategory | null>(draft.service);
  const [description, setDescription] = useState(
    draft.problemDescription ||
      'Water is leaking continuously under the bathroom pipe and the drainage is getting blocked.'
  );
  const [photos, setPhotos] = useState<string[]>(
    draft.photos.length > 0
      ? draft.photos
      : [
          'https://lh3.googleusercontent.com/aida-public/AB6AXuDLgWGFgxbpCTfWJWMEHoSuCnkS3ozE0bqTizFSaoEfhal_TqA3z11PDbKYt55tqaT6vzdbnzVaxTCqdNaudvV95AocILhAMJh2rjFg-jqSZsV3kLErGnbIQ2yHDFvHdIqeq_37EtIE_TE7uMm2aH_C_Vfto8sxYJdOd3YFLDu0b2e5ND2zjjtlNUl3RCXft8D0e7Gr-IgOv0VhRih6UFM97pB8t0pRi1gFFKhVp1KDsP2XqkM6SUPe5Q',
        ]
  );
  const [preferredDate, setPreferredDate] = useState(
    draft.preferredDate || new Date().toISOString().split('T')[0]
  );
  const [preferredTimeSlot, setPreferredTimeSlot] = useState(
    draft.preferredTimeSlot || 'Morning (8AM - 12PM)'
  );
  const [urgency, setUrgency] = useState<'Standard' | 'Emergency'>(draft.urgency || 'Standard');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (serviceId && (!currentService || currentService.id !== serviceId)) {
      api
        .getServiceById(serviceId)
        .then((res) => {
          setCurrentService(res.service);
          setService(res.service);
        })
        .catch(() => {
          // default to plumbing
          api.getServiceById('plumbing').then((res) => {
            setCurrentService(res.service);
            setService(res.service);
          });
        });
    }
  }, [serviceId]);

  const handleAddSamplePhoto = () => {
    const samplePhotos = [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAdmT2ARjyf6Ttk_WpzP2CmTqdzeLC-jpOEmJR-MZFxHgUo2PrqhD73RrL3XQIIU6G-QXxf-dP2ivRHC_3xywzFf7F0uA_ieOiOZ08A4nNuCseUwi9MSUvGflKXEyoWtsfXU0KRdiw2p6tctnrZtl6nNSNOtao2PG4udkvhd47xCNZk4zS6FvfioUgH4EUZ9rbI4c5ODeUN1MX-Eol0jx4N5hrceSoVNEFapSVpdmu4eahWsSKQ86bz3g',
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDLgWGFgxbpCTfWJWMEHoSuCnkS3ozE0bqTizFSaoEfhal_TqA3z11PDbKYt55tqaT6vzdbnzVaxTCqdNaudvV95AocILhAMJh2rjFg-jqSZsV3kLErGnbIQ2yHDFvHdIqeq_37EtIE_TE7uMm2aH_C_Vfto8sxYJdOd3YFLDu0b2e5ND2zjjtlNUl3RCXft8D0e7Gr-IgOv0VhRih6UFM97pB8t0pRi1gFFKhVp1KDsP2XqkM6SUPe5Q',
    ];
    if (photos.length < 3) {
      setPhotos([...photos, samplePhotos[photos.length % samplePhotos.length]]);
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      alert('Please describe your issue so we can assess it.');
      return;
    }

    if (!selectedAddress) {
      navigate('/address-setup');
      return;
    }

    setProblemDetails({
      description,
      photos,
      preferredDate,
      preferredTimeSlot,
      urgency,
      address: selectedAddress,
    });

    navigate('/ai-assessment');
  };

  return (
    <div className="bg-background text-on-background font-body-md min-h-screen">
      {/* Top Header */}
      <header className="flex justify-between items-center w-full px-margin-mobile md:px-margin-desktop h-16 bg-surface z-50 shadow-sm border-b border-surface-container-high sticky top-0">
        <div className="flex items-center gap-sm">
          <button
            onClick={() => navigate(-1)}
            aria-label="Back"
            className="p-2 rounded-full hover:bg-surface-container-low transition-colors cursor-pointer text-primary"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          </button>
          <span className="font-h3 text-h3 font-extrabold text-primary">LabourConnect</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-label-md text-label-md text-on-surface-variant bg-surface-container px-3 py-1 rounded-full text-xs font-bold">
            Step 1 of 4: Describe Issue
          </span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-margin-mobile md:px-0 py-lg md:py-2xl">
        {/* Header Section */}
        <div className="mb-lg">
          <div className="flex items-center gap-sm mb-xs">
            <span
              className="material-symbols-outlined text-secondary-container"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              {currentService?.icon_name || 'plumbing'}
            </span>
            <span className="font-label-md text-label-md text-secondary-container uppercase tracking-wider font-bold">
              Selected Service: {currentService?.name || 'Plumbing'}
            </span>
          </div>
          <h1 className="font-h1-mobile md:font-h1 text-h1-mobile md:text-h1 text-on-surface">
            Describe your {currentService?.name.toLowerCase() || 'service'} issue
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant mt-xs leading-relaxed">
            Provide details in plain words. Our AI assistant will analyze the problem, suggest likely issues, and match expert workers.
          </p>
        </div>

        {/* Form Area */}
        <form
          onSubmit={handleSubmit}
          className="space-y-xl bg-surface-container-lowest p-md md:p-xl rounded-xl shadow-sm border border-surface-container-high relative overflow-hidden"
        >
          {/* Issue Description */}
          <div className="space-y-sm">
            <label className="block font-label-md text-label-md text-on-surface" htmlFor="issue-desc">
              What problem are you facing?
            </label>
            <textarea
              id="issue-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Water is leaking continuously under the kitchen sink, drain pipe seems clogged..."
              className="w-full bg-surface-container-low border border-outline-variant rounded-lg p-md font-body-md text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary transition-colors resize-none leading-relaxed"
              required
            />
          </div>

          {/* Upload Section */}
          <div className="space-y-sm">
            <div className="flex items-center justify-between">
              <label className="block font-label-md text-label-md text-on-surface">
                Upload Photos / Videos (Optional)
              </label>
              <span className="font-caption text-caption text-on-surface-variant">Max 3 files</span>
            </div>

            <div
              onClick={handleAddSamplePhoto}
              className="border-2 border-dashed border-outline-variant rounded-xl p-lg flex flex-col items-center justify-center bg-surface-container hover:bg-surface-container-high transition-colors cursor-pointer group text-center"
            >
              <span className="material-symbols-outlined text-3xl text-primary mb-xs group-hover:-translate-y-1 transition-transform">
                cloud_upload
              </span>
              <span className="font-label-md text-label-md text-primary font-bold">
                Click to attach photo or drag and drop
              </span>
              <span className="font-caption text-caption text-on-surface-variant mt-1">
                PNG, JPG or MP4 (Helps AI diagnose accurately)
              </span>
            </div>

            {/* Thumbnail Preview Area */}
            {photos.length > 0 && (
              <div className="flex flex-wrap gap-sm mt-sm">
                {photos.map((url, idx) => (
                  <div
                    key={idx}
                    className="w-24 h-24 rounded-lg bg-surface-variant border border-outline-variant relative group overflow-hidden shadow-sm"
                  >
                    <img src={url} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(idx)}
                      className="absolute top-1 right-1 bg-surface-container-lowest rounded-full p-1 shadow-md text-error hover:bg-error-container transition-colors"
                      title="Remove image"
                    >
                      <span className="material-symbols-outlined text-[16px]">close</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Scheduling */}
          <div className="space-y-sm">
            <label className="block font-label-md text-label-md text-on-surface">
              Preferred Schedule
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
              <div>
                <label className="block font-caption text-caption text-on-surface-variant mb-1" htmlFor="date-input">
                  Preferred Date
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-sm pointer-events-none text-outline">
                    <span className="material-symbols-outlined text-[18px]">calendar_month</span>
                  </span>
                  <input
                    id="date-input"
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full bg-surface-container-low border border-outline-variant rounded-lg py-sm pl-10 pr-sm font-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-caption text-caption text-on-surface-variant mb-1" htmlFor="time-select">
                  Preferred Time Slot
                </label>
                <select
                  id="time-select"
                  value={preferredTimeSlot}
                  onChange={(e) => setPreferredTimeSlot(e.target.value)}
                  className="w-full bg-surface-container-low border border-outline-variant rounded-lg p-sm font-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                >
                  <option>Morning (8AM - 12PM)</option>
                  <option>Afternoon (12PM - 4PM)</option>
                  <option>Evening (4PM - 8PM)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Urgency Toggle */}
          <div className="space-y-sm">
            <label className="block font-label-md text-label-md text-on-surface">Urgency Level</label>
            <div className="flex bg-surface-container rounded-lg p-1 border border-outline-variant">
              <button
                type="button"
                onClick={() => setUrgency('Standard')}
                className={`flex-1 py-2 font-label-md text-label-md rounded-md transition-all text-center font-bold ${
                  urgency === 'Standard'
                    ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Standard Timing
              </button>
              <button
                type="button"
                onClick={() => setUrgency('Emergency')}
                className={`flex-1 py-2 font-label-md text-label-md rounded-md transition-all text-center font-bold flex items-center justify-center gap-1 ${
                  urgency === 'Emergency'
                    ? 'bg-secondary-container text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">bolt</span>
                <span>Emergency (Fast Dispatch)</span>
              </button>
            </div>
          </div>

          {/* Address Display */}
          <div className="bg-surface p-md rounded-xl border border-surface-container-high flex justify-between items-center">
            <div className="flex items-center gap-sm">
              <span className="material-symbols-outlined text-primary text-[24px]">location_on</span>
              <div>
                <p className="font-label-md text-label-md text-on-surface font-bold">
                  {selectedAddress ? `${selectedAddress.label} Address` : 'Service Address'}
                </p>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {selectedAddress
                    ? `${selectedAddress.house_no}, ${selectedAddress.street_area}, ${selectedAddress.city}`
                    : 'No address selected'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/address-setup')}
              className="font-label-md text-label-md text-primary hover:underline cursor-pointer font-bold"
            >
              {selectedAddress ? 'Change' : 'Select Address'}
            </button>
          </div>

          {/* Submit Button */}
          <div className="pt-md mt-md border-t border-surface-container-high">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-secondary-container hover:bg-secondary text-on-primary font-h4 text-h4 font-bold py-md px-lg rounded-xl shadow-[0_4px_14px_0_rgba(253,118,26,0.39)] hover:shadow-[0_6px_20px_rgba(253,118,26,0.23)] hover:-translate-y-0.5 transition-all duration-200 flex justify-center items-center gap-sm cursor-pointer"
            >
              <span>Continue to AI Assessment</span>
              <span className="material-symbols-outlined text-[24px]">smart_toy</span>
            </button>
            <p className="text-center font-caption text-caption text-on-surface-variant mt-3 flex items-center justify-center gap-1">
              <span className="material-symbols-outlined text-[14px]">lock</span>
              <span>Encrypted & secure submission</span>
            </p>
          </div>
        </form>
      </main>
    </div>
  );
};
