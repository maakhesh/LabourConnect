import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { NotificationsDropdown } from '../common/NotificationsDropdown';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { customer, isAuthenticated, openAuthModal } = useAuth();
  const { unreadCount, isDropdownOpen, setIsDropdownOpen } = useNotifications();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Services', path: '/services' },
    { label: 'My Bookings', path: '/my-bookings' },
    { label: 'Help', path: '/support' },
  ];

  return (
    <header className="sticky top-0 z-50 flex justify-between items-center w-full px-margin-mobile md:px-margin-desktop h-16 bg-surface shadow-sm border-b border-surface-container-high transition-colors duration-200">
      {/* Brand */}
      <div className="flex items-center gap-lg">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-on-primary font-bold shadow-sm">
            <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              handyman
            </span>
          </div>
          <span className="font-h3 text-h3 font-extrabold text-primary tracking-tight group-hover:opacity-90 transition-opacity">
            LabourConnect
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center space-x-md ml-lg">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`font-label-md text-label-md px-sm py-xs rounded transition-all cursor-pointer ${
                isActive(link.path)
                  ? 'text-primary font-bold border-b-2 border-primary'
                  : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-low'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>

      {/* Right Controls */}
      <div className="flex items-center space-x-md relative">
        {/* Search quick button */}
        <button
          onClick={() => navigate('/services')}
          aria-label="Search Services"
          className="hidden sm:flex items-center gap-2 px-md py-1.5 bg-surface-container-low border border-surface-container-high rounded-full text-on-surface-variant hover:border-primary/50 text-sm transition-all"
        >
          <span className="material-symbols-outlined text-[18px] text-outline">search</span>
          <span>Search skilled workers...</span>
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            aria-label="Notifications"
            className="p-sm rounded-full hover:bg-surface-container-low transition-colors duration-200 active:scale-95 text-primary relative flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[24px]">notifications</span>
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-secondary-container rounded-full border-2 border-surface animate-pulse"></span>
            )}
          </button>
          <NotificationsDropdown />
        </div>

        {/* Profile / Login */}
        {isAuthenticated && customer ? (
          <Link
            to="/profile"
            aria-label="Customer Profile"
            className="flex items-center gap-2 group p-0.5 rounded-full hover:ring-2 hover:ring-primary/20 transition-all"
          >
            <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-surface-container-high group-hover:border-primary transition-colors">
              <img
                src={customer.avatar_url || 'https://lh3.googleusercontent.com/aida-public/AB6AXuCCo0oY7rguwi0tHNuStMYQ7ALWYe2kSNQgSPF3keWpgWcf-C978DUwDcAN1ri1g3KM9W-wwrWPwsBXjtI2Z6YVVG_DuiMHGL_tvHH8iSm_XfX5dPpWG7VRFhhEp4Do--Vhp0wVfL4tpM760pxUFNlUcoDuycvhwmoVVPN55NV86XQ36ViHwmGbG4gN1OBQe0dW_ZGbzfm0F0y6n25o2qO9FCS8p9AfonUyPsxUZjFz00fZqjQ73oIucQ'}
                alt={customer.full_name}
                className="w-full h-full object-cover"
              />
            </div>
            <span className="hidden lg:block font-label-md text-label-md text-on-surface">
              {customer.full_name.split(' ')[0]}
            </span>
          </Link>
        ) : (
          <button
            onClick={openAuthModal}
            className="bg-primary text-on-primary font-label-md text-label-md px-md py-2 rounded-lg hover:opacity-90 active:scale-95 transition-all shadow-sm flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]">login</span>
            <span>Login</span>
          </button>
        )}

        {/* Mobile menu trigger */}
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle navigation menu"
          className="md:hidden p-sm text-on-surface hover:bg-surface-container-low rounded-lg transition-colors"
        >
          <span className="material-symbols-outlined text-[24px]">
            {isMobileMenuOpen ? 'close' : 'menu'}
          </span>
        </button>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="absolute top-16 left-0 w-full bg-surface border-b border-surface-container-high shadow-lg md:hidden p-md flex flex-col gap-2 z-50 animate-fade-in-up">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setIsMobileMenuOpen(false)}
              className={`font-label-md text-label-md px-md py-2.5 rounded-lg transition-colors ${
                isActive(link.path)
                  ? 'bg-primary-container text-on-primary font-bold'
                  : 'text-on-surface-variant hover:bg-surface-container-low'
              }`}
            >
              {link.label}
            </Link>
          ))}
          {!isAuthenticated && (
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                openAuthModal();
              }}
              className="mt-2 w-full bg-secondary-container text-on-primary font-label-md text-label-md py-2.5 rounded-lg font-bold shadow-sm flex justify-center items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">login</span>
              Login / Sign Up
            </button>
          )}
        </div>
      )}
    </header>
  );
};
