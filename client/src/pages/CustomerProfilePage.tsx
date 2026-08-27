import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export const CustomerProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { customer, savedAddresses, refreshAddresses, updateProfile, logout } = useAuth();

  const [fullName, setFullName] = useState(customer?.full_name || 'Amit Sharma');
  const [email, setEmail] = useState(customer?.email || 'amit.sharma@example.com');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateProfile({ full_name: fullName, email });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this saved address?')) {
      try {
        await api.deleteAddress(id);
        await refreshAddresses();
      } catch (err: any) {
        alert(err.message || 'Failed to delete address');
      }
    }
  };

  return (
    <main className="flex-grow w-full max-w-4xl mx-auto px-margin-mobile md:px-margin-desktop py-xl">
      <div className="mb-lg">
        <h1 className="font-h2 text-h2 text-on-surface font-bold">Customer Account</h1>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Manage your personal details, default service locations, and preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-lg">
        {/* Profile Card (Left) */}
        <div className="md:col-span-7 space-y-lg">
          <section className="bg-surface rounded-xl border border-surface-container-high p-lg shadow-sm">
            <h2 className="font-h4 text-h4 text-on-surface font-bold mb-md flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">person</span>
              <span>Personal Information</span>
            </h2>

            {saveSuccess && (
              <div className="mb-md p-sm bg-[#dcfce7] text-[#166534] rounded-lg text-sm font-bold flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">check_circle</span>
                <span>Profile details saved successfully!</span>
              </div>
            )}

            <form onSubmit={handleProfileSave} className="space-y-md">
              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full p-sm bg-surface-container-low border border-surface-container-high rounded-lg font-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-1">
                  Verified Mobile Number
                </label>
                <div className="flex items-center justify-between p-sm bg-surface-container-low border border-surface-container-high rounded-lg text-on-surface font-medium text-sm">
                  <span>{customer?.phone_number || '+91 98765 43210'}</span>
                  <span className="text-[#166534] bg-[#dcfce7] text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="material-symbols-outlined text-[12px]">verified</span>
                    <span>Verified</span>
                  </span>
                </div>
              </div>

              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-sm bg-surface-container-low border border-surface-container-high rounded-lg font-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="w-full bg-primary hover:bg-primary-container text-on-primary font-label-md text-label-md py-2.5 rounded-lg font-bold shadow-sm transition-all"
              >
                {isSaving ? 'Saving Changes...' : 'Save Changes'}
              </button>
            </form>
          </section>
        </div>

        {/* Saved Addresses (Right) */}
        <div className="md:col-span-5 space-y-lg">
          <section className="bg-surface rounded-xl border border-surface-container-high p-lg shadow-sm">
            <div className="flex items-center justify-between mb-md">
              <h2 className="font-h4 text-h4 text-on-surface font-bold flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">location_on</span>
                <span>Saved Addresses</span>
              </h2>
              <button
                onClick={() => navigate('/address-setup')}
                className="text-primary hover:underline font-label-md text-xs font-bold"
              >
                + Add New
              </button>
            </div>

            <div className="space-y-sm">
              {savedAddresses.map((addr) => (
                <div
                  key={addr.id}
                  className="p-md rounded-xl border border-surface-container-high bg-surface-container-lowest flex justify-between items-start"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-label-md text-label-md text-on-surface font-bold">
                        {addr.label}
                      </span>
                      {addr.is_default && (
                        <span className="bg-primary-fixed text-primary text-[10px] font-bold px-1.5 py-0.5 rounded">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                      {addr.house_no}, {addr.street_area}
                    </p>
                    <p className="font-caption text-caption text-outline">
                      {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                  </div>

                  <button
                    onClick={() => handleDeleteAddress(addr.id)}
                    className="p-1 text-on-surface-variant hover:text-error transition-colors"
                    title="Delete address"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Logout button */}
          <div className="pt-sm">
            <button
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="w-full py-2.5 rounded-xl border border-error text-error hover:bg-error-container/40 font-label-md text-sm font-bold transition-all flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};
