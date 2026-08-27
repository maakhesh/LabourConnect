import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full py-xl px-margin-mobile md:px-margin-desktop grid grid-cols-1 md:grid-cols-4 gap-lg bg-on-surface text-on-primary mt-auto">
      {/* Col 1 */}
      <div className="md:col-span-1 flex flex-col">
        <div className="flex items-center gap-2 mb-md">
          <div className="w-7 h-7 rounded-md bg-secondary-container flex items-center justify-center text-on-primary font-bold">
            <span className="material-symbols-outlined text-[16px]">handyman</span>
          </div>
          <span className="font-h4 text-h4 font-bold text-on-primary">LabourConnect</span>
        </div>
        <p className="font-body-sm text-body-sm text-surface-variant opacity-80 mb-sm leading-relaxed">
          Bridging the gap between elite craftsmanship and your home needs across India. Verified, transparent, and prompt.
        </p>
        <span className="font-body-sm text-body-sm text-surface-variant mt-auto opacity-70">
          © {new Date().getFullYear()} LabourConnect. All rights reserved.
        </span>
      </div>

      {/* Col 2 */}
      <div className="flex flex-col space-y-sm">
        <h4 className="font-label-md text-label-md text-on-primary mb-xs font-bold uppercase tracking-wider text-xs opacity-90">
          Services
        </h4>
        <Link to="/services" className="font-body-sm text-body-sm text-surface-variant hover:text-on-primary hover:underline transition-all">
          Plumbing & Sanitary
        </Link>
        <Link to="/services" className="font-body-sm text-body-sm text-surface-variant hover:text-on-primary hover:underline transition-all">
          Electrical & Wiring
        </Link>
        <Link to="/services" className="font-body-sm text-body-sm text-surface-variant hover:text-on-primary hover:underline transition-all">
          AC Repair & Servicing
        </Link>
        <Link to="/services" className="font-body-sm text-body-sm text-surface-variant hover:text-on-primary hover:underline transition-all">
          Appliance & Deep Cleaning
        </Link>
      </div>

      {/* Col 3 */}
      <div className="flex flex-col space-y-sm">
        <h4 className="font-label-md text-label-md text-on-primary mb-xs font-bold uppercase tracking-wider text-xs opacity-90">
          Company & Legal
        </h4>
        <Link to="/support" className="font-body-sm text-body-sm text-surface-variant hover:text-on-primary hover:underline transition-all">
          Help & Support Center
        </Link>
        <a href="#about" className="font-body-sm text-body-sm text-surface-variant hover:text-on-primary hover:underline transition-all">
          About Our Mission
        </a>
        <a href="#terms" className="font-body-sm text-body-sm text-surface-variant hover:text-on-primary hover:underline transition-all">
          Terms of Service
        </a>
        <a href="#privacy" className="font-body-sm text-body-sm text-surface-variant hover:text-on-primary hover:underline transition-all">
          Privacy Policy
        </a>
      </div>

      {/* Col 4 */}
      <div className="flex flex-col space-y-sm justify-between items-start md:items-end">
        <div className="flex flex-col items-start md:items-end gap-2">
          <span className="font-caption text-caption text-secondary-container uppercase tracking-wider font-bold">
            Smart Skilled Marketplace
          </span>
          <p className="font-caption text-caption text-surface-variant text-left md:text-right max-w-xs opacity-80">
            Powered by Google Gemini AI problem assessment & instant skilled matching.
          </p>
        </div>
        <div className="pt-md">
          <span className="font-body-sm text-body-sm text-surface-variant opacity-50 hover:opacity-100 transition-opacity cursor-pointer flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">admin_panel_settings</span>
            Admin Portal (Restricted)
          </span>
        </div>
      </div>
    </footer>
  );
};
