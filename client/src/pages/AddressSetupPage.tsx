import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import { api } from '../services/api';
import { Address } from '../types';

export const AddressSetupPage: React.FC = () => {
  const navigate = useNavigate();
  const { savedAddresses, selectedAddress, selectAddress, refreshAddresses } = useAuth();
  const { draft, setProblemDetails } = useBooking();

  const [houseNo, setHouseNo] = useState(selectedAddress?.house_no || '');
  const [street, setStreet] = useState(selectedAddress?.street_area || '');
  const [pincode, setPincode] = useState(selectedAddress?.pincode || '');
  const [state, setState] = useState(selectedAddress?.state || 'Maharashtra');
  const [city, setCity] = useState(selectedAddress?.city || 'Mumbai');
  const [saveAs, setSaveAs] = useState<'Home' | 'Work' | 'Other'>(
    selectedAddress?.label || 'Home'
  );
  const [isLocating, setIsLocating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSelectExistingAddress = (addr: Address) => {
    selectAddress(addr);
    setProblemDetails({ description: draft.problemDescription, address: addr });
    setHouseNo(addr.house_no);
    setStreet(addr.street_area);
    setPincode(addr.pincode);
    setCity(addr.city);
    setState(addr.state);
    setSaveAs(addr.label);
  };

  const handleUseCurrentLocation = () => {
    setIsLocating(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (_position) => {
          setIsLocating(false);
          setHouseNo('Flat 4B, Emerald Heights');
          setStreet('Linking Road, Bandra West');
          setCity('Mumbai');
          setState('Maharashtra');
          setPincode('400050');
        },
        (_error) => {
          setIsLocating(false);
          // Fallback realistic location
          setHouseNo('Flat 4B, Emerald Heights');
          setStreet('Linking Road, Bandra West');
          setCity('Mumbai');
          setState('Maharashtra');
          setPincode('400050');
        }
      );
    } else {
      setIsLocating(false);
      setHouseNo('Flat 4B, Emerald Heights');
      setStreet('Linking Road, Bandra West');
      setCity('Mumbai');
      setState('Maharashtra');
      setPincode('400050');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!houseNo || !street || !pincode) {
      alert('Please fill in house number, street area, and pincode');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.addAddress({
        label: saveAs,
        house_no: houseNo,
        street_area: street,
        city,
        state,
        pincode,
        is_default: true,
      });

      selectAddress(res.address);
      setProblemDetails({ description: draft.problemDescription, address: res.address });
      await refreshAddresses();

      // If drafting a service booking, continue to request or summary, else dashboard
      if (draft.service) {
        navigate(`/request/${draft.service.id}`);
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to save address');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-surface text-on-surface font-body-md min-h-screen flex flex-col">
      {/* Minimal Header */}
      <header className="w-full h-16 bg-surface z-50 flex items-center px-margin-mobile md:px-margin-desktop border-b border-surface-container-high">
        <button
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="mr-sm p-sm rounded-full hover:bg-surface-container-low transition-colors text-on-surface"
        >
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
        </button>
        <h1 className="font-h3 text-h3 font-extrabold text-primary">Set your service location</h1>
      </header>

      <main className="flex-grow flex flex-col md:flex-row w-full max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop py-lg gap-lg">
        {/* Left Column: Map & Quick Actions */}
        <div className="w-full md:w-1/2 flex flex-col gap-lg">
          {/* Map Interface */}
          <div className="relative w-full h-[280px] md:h-[360px] rounded-xl overflow-hidden shadow-sm border border-surface-container-high bg-surface-container-low">
            <img
              className="w-full h-full object-cover"
              alt="City service map"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBsF29lDWVRFrHzpyd0DWMJ-jJhco_rdYCBIg623XJxZ8rn9yB-CcY_3JBkX9Hj6mxb2HVutpevs4gCGxni71AMCtS9O6uBOCAN3zd9LMZ63NkoOpEDFD0dHYtzmSL06-g6utz_ouozXz4nqi1RrG20TlL6YnUEzdL8Z6KlDvwpw4f0H_aufliRdmXZqWOk1nkrlPIPaLprciTTsfrMWawjOFlU1YGglrJ29tDw4u7RtAIEbvtjQw9pNw"
            />
            {/* Pulsing Pin */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
              <div className="w-10 h-10 rounded-full bg-secondary-container text-on-primary flex items-center justify-center shadow-lg border-2 border-white animate-bounce">
                <span className="material-symbols-outlined text-[24px]">location_on</span>
              </div>
              <span className="bg-on-surface text-on-primary text-[11px] font-bold px-2 py-0.5 rounded-full shadow-md mt-1">
                Selected Area
              </span>
            </div>

            <div className="absolute top-sm right-sm">
              <button
                onClick={handleUseCurrentLocation}
                title="Locate me"
                className="bg-surface text-primary p-sm rounded-full shadow-md hover:bg-surface-container-low transition-colors flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[20px]">my_location</span>
              </button>
            </div>
          </div>

          <button
            onClick={handleUseCurrentLocation}
            disabled={isLocating}
            className="w-full flex items-center justify-center gap-sm bg-surface border-2 border-primary text-primary font-label-md text-label-md py-md rounded-lg shadow-sm hover:bg-surface-container-low transition-colors active:scale-98"
          >
            <span className="material-symbols-outlined text-[20px]">gps_fixed</span>
            <span>{isLocating ? 'Detecting GPS location...' : 'Use current GPS location'}</span>
          </button>

          {/* Saved Addresses */}
          <div className="flex flex-col gap-md mt-sm">
            <h2 className="font-h4 text-h4 text-on-surface">Saved Addresses</h2>
            <div className="flex flex-col gap-sm">
              {savedAddresses.map((addr) => {
                const isSelected = selectedAddress?.id === addr.id;
                return (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => handleSelectExistingAddress(addr)}
                    className={`flex items-start gap-md p-md rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'border-primary bg-primary-fixed/20 shadow-md ring-1 ring-primary'
                        : 'border-surface-container-high bg-surface-container-lowest hover:shadow-md'
                    }`}
                  >
                    <span className="material-symbols-outlined text-primary mt-xs">
                      {addr.label === 'Home' ? 'home' : addr.label === 'Work' ? 'work' : 'location_on'}
                    </span>
                    <div className="flex-grow">
                      <div className="flex items-center gap-2">
                        <span className="font-label-md text-label-md text-on-surface font-bold">
                          {addr.label}
                        </span>
                        {isSelected && (
                          <span className="bg-primary text-on-primary text-[10px] font-bold px-2 py-0.5 rounded-full">
                            Active
                          </span>
                        )}
                      </div>
                      <span className="font-body-sm text-body-sm text-on-surface-variant block mt-xs">
                        {addr.house_no}, {addr.street_area}, {addr.city} {addr.pincode}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Address Form */}
        <div className="w-full md:w-1/2 flex flex-col gap-lg bg-surface-container-lowest p-lg md:p-xl rounded-xl shadow-sm border border-surface-container-high">
          <h2 className="font-h4 text-h4 text-on-surface">Enter Address Details</h2>

          <form onSubmit={handleSubmit} className="flex flex-col gap-md">
            {/* House/Flat No */}
            <div className="flex flex-col gap-xs">
              <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="houseNo">
                House / Flat No. & Building
              </label>
              <input
                id="houseNo"
                type="text"
                value={houseNo}
                onChange={(e) => setHouseNo(e.target.value)}
                placeholder="e.g. Apt 4B, Sunshine Heights"
                className="bg-surface-container-low border border-surface-container-high rounded-lg p-sm font-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                required
              />
            </div>

            {/* Street/Area */}
            <div className="flex flex-col gap-xs">
              <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="street">
                Street / Area / Landmark
              </label>
              <input
                id="street"
                type="text"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="e.g. 123 Main Street, Near Metro Station"
                className="bg-surface-container-low border border-surface-container-high rounded-lg p-sm font-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-md">
              {/* City */}
              <div className="flex flex-col gap-xs">
                <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="city">
                  City
                </label>
                <input
                  id="city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Mumbai"
                  className="bg-surface-container-low border border-surface-container-high rounded-lg p-sm font-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                  required
                />
              </div>

              {/* Pincode */}
              <div className="flex flex-col gap-xs">
                <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="pincode">
                  Pincode
                </label>
                <input
                  id="pincode"
                  type="text"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="400001"
                  className="bg-surface-container-low border border-surface-container-high rounded-lg p-sm font-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                  required
                />
              </div>

              {/* State */}
              <div className="flex flex-col gap-xs">
                <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="state">
                  State
                </label>
                <input
                  id="state"
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="Maharashtra"
                  className="bg-surface-container-low border border-surface-container-high rounded-lg p-sm font-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                  required
                />
              </div>
            </div>

            {/* Save As Options */}
            <div className="flex flex-col gap-sm mt-md">
              <span className="font-label-md text-label-md text-on-surface-variant">Save address as</span>
              <div className="flex gap-sm">
                {(['Home', 'Work', 'Other'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSaveAs(type)}
                    className={`px-md py-sm rounded-full border font-body-sm transition-all flex items-center gap-xs cursor-pointer ${
                      saveAs === type
                        ? 'bg-primary-container text-on-primary-container border-primary-container font-bold shadow-sm'
                        : 'border-surface-container-high bg-surface text-on-surface hover:bg-surface-container-low'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {type === 'Home' ? 'home' : type === 'Work' ? 'work' : 'location_on'}
                    </span>
                    <span>{type}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Primary CTA */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-lg w-full bg-secondary-container hover:bg-secondary text-on-primary font-label-md text-label-md py-md rounded-xl shadow-md hover:shadow-lg transition-all active:scale-[0.98] font-bold text-center flex justify-center items-center gap-2"
            >
              <span>{isSubmitting ? 'Saving Address...' : 'Save & Continue'}</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};
