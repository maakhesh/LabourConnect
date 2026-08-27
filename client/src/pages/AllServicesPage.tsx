import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { api } from '../services/api';
import { ServiceCategory } from '../types';

export const AllServicesPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setService } = useBooking();

  const [services, setServices] = useState<ServiceCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    api
      .getServices()
      .then((res) => {
        setServices(res.services);
        setIsLoading(false);
      })
      .catch((err) => {
        console.warn('Failed to load services:', err);
        setIsLoading(false);
      });
  }, []);

  const categories = [
    { id: 'all', label: 'All Categories' },
    { id: 'plumbing', label: 'Plumbing' },
    { id: 'electrical', label: 'Electrical' },
    { id: 'carpentry', label: 'Carpentry' },
    { id: 'ac-repair', label: 'AC Repair' },
    { id: 'appliance-repair', label: 'Appliance Repair' },
    { id: 'home-cleaning', label: 'Home Cleaning' },
    { id: 'bathroom-cleaning', label: 'Bathroom Cleaning' },
    { id: 'drainage-cleaning', label: 'Drainage Cleaning' },
    { id: 'painting', label: 'Painting' },
    { id: 'general-handyman', label: 'General Handyman' },
  ];

  const filteredServices = services.filter((service) => {
    const matchesCategory =
      selectedCategory === 'all' || service.id.toLowerCase() === selectedCategory.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleBookService = (service: ServiceCategory) => {
    setService(service);
    navigate(`/request/${service.id}`);
  };

  return (
    <main className="flex-grow w-full max-w-[1280px] mx-auto px-margin-mobile md:px-margin-desktop py-xl md:py-2xl">
      {/* Page Header & Search */}
      <div className="mb-lg md:mb-xl flex flex-col md:flex-row md:items-end justify-between gap-md">
        <div>
          <h1 className="font-h1-mobile text-h1-mobile md:font-h1 md:text-h1 text-on-surface mb-sm">
            All Services
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
            Browse our comprehensive directory of verified skilled professionals ready to help across India.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search services..."
            className="w-full pl-10 pr-4 py-2.5 bg-surface-container-low border border-surface-container-high rounded-full focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors font-body-md text-body-md text-on-surface"
          />
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex gap-sm overflow-x-auto pb-sm mb-lg scrollbar-hide flex-nowrap">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`whitespace-nowrap px-md py-2 rounded-full font-label-md text-label-md transition-all cursor-pointer ${
              selectedCategory === cat.id
                ? 'bg-primary-container text-on-primary-container border border-primary-container font-bold shadow-sm'
                : 'bg-surface text-on-surface-variant border border-surface-container-high hover:bg-surface-container-low'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Grid of Services */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg py-xl">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="bg-surface-container-low h-80 rounded-xl animate-pulse border border-surface-container-high"
            />
          ))}
        </div>
      ) : filteredServices.length === 0 ? (
        <div className="p-3xl text-center bg-surface-container-lowest rounded-xl border border-surface-container-high my-lg">
          <span className="material-symbols-outlined text-5xl text-outline mb-2">search_off</span>
          <h3 className="font-h3 text-h3 text-on-surface mb-2">No matching services found</h3>
          <p className="font-body-md text-body-md text-on-surface-variant mb-md">
            Try adjusting your search query or choosing another category filter.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
            }}
            className="px-lg py-2 bg-primary text-on-primary rounded-lg font-label-md text-label-md"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg">
          {filteredServices.map((service) => (
            <div
              key={service.id}
              className="bg-surface border border-surface-container-high rounded-xl overflow-hidden hover:shadow-xl transition-all duration-300 group flex flex-col h-full"
            >
              {/* Image Banner */}
              <div className="relative h-48 w-full overflow-hidden bg-surface-container-highest">
                <img
                  src={service.image_url}
                  alt={service.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-sm left-sm bg-surface-container-lowest/90 backdrop-blur-sm px-2.5 py-1 rounded-md text-primary font-label-md text-label-md flex items-center gap-1 shadow-sm border border-surface-container-high">
                  <span className="material-symbols-outlined text-[16px] text-primary">verified</span>
                  <span>{service.badge_text || 'Verified'}</span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-md flex flex-col flex-grow">
                <div className="flex justify-between items-start mb-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-full bg-surface-container-low text-primary flex items-center justify-center border border-surface-container-high">
                      <span className="material-symbols-outlined text-[20px]">{service.icon_name}</span>
                    </div>
                    <h3 className="font-h4 text-h4 text-on-surface font-bold">{service.name}</h3>
                  </div>
                </div>

                <p className="font-body-sm text-body-sm text-on-surface-variant mb-md flex-grow leading-relaxed">
                  {service.description}
                </p>

                <div className="flex items-center justify-between mt-auto pt-sm border-t border-surface-container-high">
                  <div className="flex flex-col">
                    <span className="font-caption text-caption text-on-surface-variant">Starting from</span>
                    <span className="font-h4 text-h4 text-secondary-container font-extrabold">
                      ₹{service.starting_price}
                    </span>
                  </div>
                  <button
                    onClick={() => handleBookService(service)}
                    className="bg-surface border-[1.5px] border-primary text-primary hover:bg-primary hover:text-on-primary font-label-md text-label-md px-lg py-2 rounded-lg transition-colors active:scale-95 duration-200 font-bold"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};
