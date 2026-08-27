import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import { api } from '../services/api';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, openAuthModal } = useAuth();
  const { setService } = useBooking();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/services?search=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate('/services');
    }
  };

  const handleSelectService = async (serviceId: string) => {
    try {
      const res = await api.getServiceById(serviceId);
      setService(res.service);
      navigate(`/request/${serviceId}`);
    } catch {
      navigate('/services');
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative w-full min-h-[580px] md:h-[600px] flex flex-col justify-center items-center px-margin-mobile md:px-margin-desktop text-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-surface/95 via-surface/80 to-surface/40 z-10" />
          <img
            alt="Professional home repair"
            className="w-full h-full object-cover"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCpV60Talp9UxUti6eRzz8ZCKk4n9wSVjtBouzqANVnki9X-R3uae-yzuwfkctQRjy_ERSjnGU_X3_rWPLilyQGxRnAw61qdMqo-dbgnO2NQIyyAY_YRIXQo3EHihw2fn_YTftV0_tbSPH0uQWZ2EmE5yUCCWJfCTptqiulDUWSq6pKQu_JaTDMwA2jz8myD6dnxsiC8mWPUbarnNYkNdf5gj7v6I1dFk4lFzd7xSMcKiVVqBOmKmrQ3w"
          />
        </div>

        <div className="relative z-20 max-w-3xl flex flex-col items-center py-xl">
          <div className="inline-flex items-center gap-2 px-md py-1 rounded-full bg-primary-fixed text-on-primary-fixed font-label-md text-label-md mb-md shadow-sm border border-primary-fixed-dim">
            <span className="material-symbols-outlined text-[18px]">verified</span>
            <span>India's Trusted Skilled-Worker Marketplace</span>
          </div>

          <h1 className="font-display text-h1-mobile md:text-display text-on-surface mb-md tracking-tight leading-tight">
            Find trusted skilled workers near you
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant mb-xl max-w-xl leading-relaxed">
            Book verified professionals for all your home repair, maintenance, and improvement needs. Fast, reliable, and transparent with ₹49 inspection fee.
          </p>

          <form
            onSubmit={handleSearchSubmit}
            className="w-full max-w-2xl flex flex-col sm:flex-row gap-sm bg-surface p-sm rounded-xl shadow-lg border border-surface-container-high"
          >
            <div className="flex-1 relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="What service do you need? (e.g. Plumbing, Electrical)"
                className="w-full pl-10 pr-sm py-md bg-surface-container-low border border-surface-container-high rounded-lg focus:border-primary focus:ring-1 focus:ring-primary font-body-md text-on-surface outline-none transition-all"
              />
            </div>
            <button
              type="submit"
              className="bg-secondary-container hover:bg-secondary text-on-primary font-label-md text-label-md font-bold py-md px-xl rounded-lg hover:opacity-90 active:scale-95 transition-all shadow-md shrink-0 flex items-center justify-center gap-2"
            >
              <span>Search Workers</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </form>

          {/* Quick Category Chips */}
          <div className="flex flex-wrap justify-center gap-2 mt-lg">
            {['Plumbing', 'Electrical', 'AC Repair', 'Carpentry', 'Cleaning'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleSelectService(cat.toLowerCase().replace(' ', '-'))}
                className="px-md py-1 bg-surface/90 hover:bg-surface-container-low border border-surface-container-high rounded-full font-label-md text-xs text-on-surface transition-colors shadow-sm"
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Services (Bento Grid) */}
      <section className="py-3xl px-margin-mobile md:px-margin-desktop bg-surface-bright border-y border-surface-container-high">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-2xl">
            <div>
              <h2 className="font-h2 text-h2 text-on-surface tracking-tight">Featured Services</h2>
              <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                Selected top services fulfilled by verified local craftsmen.
              </p>
            </div>
            <button
              onClick={() => navigate('/services')}
              className="mt-4 md:mt-0 font-label-md text-label-md text-primary hover:underline flex items-center gap-1 w-fit"
            >
              <span>View All 10+ Categories</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
            {/* Card 1: Plumbing (Large) */}
            <div
              onClick={() => handleSelectService('plumbing')}
              className="md:col-span-2 relative h-72 rounded-xl overflow-hidden group cursor-pointer shadow-sm hover:shadow-xl transition-all border border-surface-container-high"
            >
              <img
                alt="Plumbing"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBQXoALqRJuvyQTcLkrLnYIbEAHMvCKxydalT3mGL1pp_qNA88Z5JrCjpjBuZqtq8GUJktucSeu6rFXQDrwXEHvpn_Nt22js8ghcgao5wfJyUjervX41pF0V64kFpqrdU43JEcqOEWT9WpnJ6v0Uqo0WEd3dfi3_26ELRnPsmVkUHVhvVToj_Z4oCLJQUrFA_5pXIPraPUH6zNruHC-Ov-mYjFGOI_JAV6ja6zENgjLirQXGHMWhOi0mQ"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute bottom-md left-md right-md text-white">
                <span className="bg-primary/90 text-on-primary font-caption text-caption px-sm py-xs rounded mb-xs inline-block">
                  Popular • 21 min response
                </span>
                <h3 className="font-h3 text-h3 font-bold text-white mb-xs">Plumbing</h3>
                <p className="font-body-sm text-body-sm text-white/90">
                  Expert leak repair, installations, drain blockages & fixtures
                </p>
              </div>
            </div>

            {/* Card 2: Electrical */}
            <div
              onClick={() => handleSelectService('electrical')}
              className="relative h-72 rounded-xl overflow-hidden group cursor-pointer shadow-sm hover:shadow-xl transition-all border border-surface-container-high"
            >
              <img
                alt="Electrical"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCoDqWvUlKzXphhyeu9GoVeX9RMdFUW3w8Tuz5NrBtJ1onuECzmegPNaVuwT5_Cku24qOu7vjNleqbRjV338iUHeWLXwyJVqZkCMd3JtE3PVrMwSp5eALRiDIzQJxz-PTWTsuG4P_TEkcyGRCTNzWn-26kg3qqZQ5ZkFOYQfOPzNNwKYwEJe11f7eFHtn0_HtCbpKC-N9P7PNcWLljWj70pf9xAfUYSswPowF9oRVSVWwYWmFXYmYbs8w"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute bottom-md left-md text-white">
                <span className="bg-secondary-container text-on-primary font-caption text-caption px-sm py-xs rounded mb-xs inline-block">
                  Certified
                </span>
                <h3 className="font-h4 text-h4 font-bold text-white mb-xs">Electrical</h3>
                <p className="font-body-sm text-body-sm text-white/90">Safe & certified wiring solutions</p>
              </div>
            </div>

            {/* Card 3: Cleaning */}
            <div
              onClick={() => handleSelectService('home-cleaning')}
              className="relative h-72 rounded-xl overflow-hidden group cursor-pointer shadow-sm hover:shadow-xl transition-all border border-surface-container-high"
            >
              <img
                alt="Cleaning"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCdMgwvQYqAYFT-MT8qaiDNLIolyfrfMGhk-2A2hM3C1JOIwL6sEJk-J3syiWOQ5XFLHz1n9MvIlb3nw-sPDy2PWSpqGLwLIhdHl4PGtGh42dCtEolA4avCxo-DTcV4Hiec33G81qRxCjYsNTS4KRlsKoNHxCQZkQdrdi3ljj4e5l9-WfUfBlrVNrT12pAFVCWaqCckYqnodN3-3qBwdKC99qgQ4ySt6KJld4Elh1aG5b2cVTDfC5igvQ"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute bottom-md left-md text-white">
                <h3 className="font-h4 text-h4 font-bold text-white mb-xs">Home Cleaning</h3>
                <p className="font-body-sm text-body-sm text-white/90">Deep sanitization & room care</p>
              </div>
            </div>

            {/* Card 4: AC Repair (Large) */}
            <div
              onClick={() => handleSelectService('ac-repair')}
              className="md:col-span-2 relative h-72 rounded-xl overflow-hidden group cursor-pointer shadow-sm hover:shadow-xl transition-all border border-surface-container-high"
            >
              <img
                alt="AC Repair"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAlvHgr8XfeKA2DaQILiXH3WT0b8ywxaic6AuWb6EOqvo78MnKuqx9D6mkfxMlU0grmuKKbhzBWvoTbpHN3EORNViiuRqhfCKPvSewFjxUrl9hEW_YyaOKMRPUvmnp98HmD4j85CD152DeVuw7kXUVWTqnuOOhlfI5_qpWGL1nHiK5ruxZ6uNl77GOSg05hs0BgW0KiE1Ks3XZWmdrTCHvb2qUOJwbDGxDIy-CK_0YuTwz6Jl0lV_Y3Bw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute bottom-md left-md text-white">
                <span className="bg-secondary/90 text-on-secondary font-caption text-caption px-sm py-xs rounded mb-xs inline-block">
                  Seasonal
                </span>
                <h3 className="font-h3 text-h3 font-bold text-white mb-xs">AC Repair & Servicing</h3>
                <p className="font-body-sm text-body-sm text-white/90">
                  Installation, gas charging, filter jet wash & repairs
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-3xl px-margin-mobile md:px-margin-desktop bg-surface">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-1 text-primary font-label-md text-label-md mb-2">
            <span>Seamless 3-Step Process</span>
          </div>
          <h2 className="font-h2 text-h2 text-on-surface mb-2xl">How LabourConnect Works</h2>

          <div className="flex flex-col md:flex-row justify-between items-center md:items-start gap-lg relative">
            <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 border-t-2 border-dashed border-outline-variant z-0" />

            {/* Step 1 */}
            <div className="flex flex-col items-center relative z-10 w-full md:w-1/3">
              <div className="w-24 h-24 rounded-full bg-surface-container-high border-4 border-surface flex items-center justify-center mb-md shadow-sm">
                <span className="material-symbols-outlined text-4xl text-primary">search</span>
              </div>
              <h3 className="font-h4 text-h4 text-on-surface mb-sm">1. Describe & Diagnose</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant px-md">
                Explain your problem in plain words, attach photos, and get instant AI-assisted triage assessment.
              </p>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center relative z-10 w-full md:w-1/3">
              <div className="w-24 h-24 rounded-full bg-surface-container-high border-4 border-surface flex items-center justify-center mb-md shadow-sm">
                <span className="material-symbols-outlined text-4xl text-secondary-container">
                  verified
                </span>
              </div>
              <h3 className="font-h4 text-h4 text-on-surface mb-sm">2. Match & Book</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant px-md">
                Compare verified craftsmen ratings, distance, and reviews. Confirm with transparent ₹49 inspection fee.
              </p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center relative z-10 w-full md:w-1/3">
              <div className="w-24 h-24 rounded-full bg-surface-container-high border-4 border-surface flex items-center justify-center mb-md shadow-sm">
                <span className="material-symbols-outlined text-4xl text-primary">chair</span>
              </div>
              <h3 className="font-h4 text-h4 text-on-surface mb-sm">3. Track & Relax</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant px-md">
                Track your worker's live arrival, get the job completed to satisfaction, and rate your experience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="py-2xl px-margin-mobile md:px-margin-desktop bg-primary text-on-primary">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-around items-center gap-xl text-center">
          <div className="flex flex-col items-center">
            <span className="material-symbols-outlined text-5xl mb-sm text-inverse-primary">
              verified_user
            </span>
            <h3 className="font-h4 text-h4 mb-xs">100% Background Verified</h3>
            <p className="font-body-sm text-body-sm text-inverse-primary opacity-90 max-w-xs">
              Aadhaar-verified and skill-tested for absolute safety and peace of mind.
            </p>
          </div>
          <div className="flex flex-col items-center">
            <span className="material-symbols-outlined text-5xl mb-sm text-inverse-primary">
              payments
            </span>
            <h3 className="font-h4 text-h4 mb-xs">Fair Transparent Pricing</h3>
            <p className="font-body-sm text-body-sm text-inverse-primary opacity-90 max-w-xs">
              Fixed ₹49 inspection fee with upfront estimates and no hidden surprises.
            </p>
          </div>
          <div className="flex flex-col items-center">
            <span className="material-symbols-outlined text-5xl mb-sm text-inverse-primary">
              support_agent
            </span>
            <h3 className="font-h4 text-h4 mb-xs">Prompt Support & Rematch</h3>
            <p className="font-body-sm text-body-sm text-inverse-primary opacity-90 max-w-xs">
              Automatic rematching if a worker is busy, plus 24/7 dedicated customer assistance.
            </p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-3xl px-margin-mobile md:px-margin-desktop bg-surface-variant relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-5%] w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-[-10%] right-[-5%] w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />

        <div className="max-w-6xl mx-auto relative z-10">
          <h2 className="font-h2 text-h2 text-on-surface mb-2xl text-center tracking-tight">
            What Our Customers Say
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
            {/* Review 1 */}
            <div className="bg-surface/85 backdrop-blur-md p-xl rounded-xl border border-surface-container-high shadow-md">
              <div className="flex items-center mb-md">
                <div className="flex text-secondary-container mb-xs">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i} className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                      star
                    </span>
                  ))}
                </div>
              </div>
              <p className="font-body-lg text-body-lg text-on-surface mb-lg italic leading-relaxed">
                "The plumber Rajesh arrived in 20 minutes and fixed a persistent leak in under an hour. The AI diagnosis was spot on and the ₹49 booking fee was so transparent!"
              </p>
              <div className="flex items-center">
                <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-h4 mr-sm">
                  AM
                </div>
                <div>
                  <h4 className="font-label-md text-label-md text-on-surface">Anjali M.</h4>
                  <span className="font-caption text-caption text-on-surface-variant">
                    Verified Resident • Mumbai
                  </span>
                </div>
              </div>
            </div>

            {/* Review 2 */}
            <div className="bg-surface/85 backdrop-blur-md p-xl rounded-xl border border-surface-container-high shadow-md">
              <div className="flex items-center mb-md">
                <div className="flex text-secondary-container mb-xs">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i} className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                      star
                    </span>
                  ))}
                </div>
              </div>
              <p className="font-body-lg text-body-lg text-on-surface mb-lg italic leading-relaxed">
                "Booked a deep cleaning and electrician service before moving in. Ravi and his team were thorough and meticulous. The live tracking gave total peace of mind."
              </p>
              <div className="flex items-center">
                <div className="w-12 h-12 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-bold text-h4 mr-sm">
                  RS
                </div>
                <div>
                  <h4 className="font-label-md text-label-md text-on-surface">Rohan S.</h4>
                  <span className="font-caption text-caption text-on-surface-variant">
                    Verified Customer • Bangalore
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-3xl px-margin-mobile md:px-margin-desktop bg-surface text-center border-t border-surface-container-high">
        <div className="max-w-3xl mx-auto flex flex-col items-center">
          <h2 className="font-h1 text-h1-mobile md:text-h1 text-on-surface mb-md tracking-tight">
            Ready to get things fixed?
          </h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant mb-xl">
            Join 50,000+ happy customers across India who trust LabourConnect for reliable home repairs.
          </p>
          <button
            onClick={() => {
              if (!isAuthenticated) openAuthModal();
              else navigate('/services');
            }}
            className="bg-secondary-container hover:bg-secondary text-on-primary font-label-md text-label-md font-bold py-md px-2xl rounded-xl hover:opacity-95 active:scale-95 transition-all shadow-lg text-lg flex items-center gap-2"
          >
            <span>Book a Service Now</span>
            <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
          </button>
        </div>
      </section>
    </div>
  );
};
