import React from 'react';
import { Link } from 'react-router-dom';

export const SupportPage: React.FC = () => {
  const faqs = [
    {
      q: 'What does the ₹49 booking fee cover?',
      a: 'The ₹49 fee covers the initial platform dispatch and on-site physical diagnosis by a verified technician. Once the technician inspects the exact issue at your doorstep, they provide an upfront final repair quote.',
    },
    {
      q: 'How does AI-assisted service diagnosis work?',
      a: 'LabourConnect AI uses Google Gemini to analyze your problem description and uploaded media. It categorizes likely damage levels, estimates complexity, and matches you with technicians who hold the exact verified skill credentials.',
    },
    {
      q: 'What happens if the matched technician rejects or is delayed?',
      a: 'Our smart rematching engine automatically routes your service request to the next highest-rated available technician in your neighborhood within seconds, with real-time in-app notifications.',
    },
    {
      q: 'Are technicians background-verified?',
      a: 'Yes. Every skilled professional on LabourConnect undergoes government ID (Aadhaar) verification, skill certifications testing, and background screening before being onboarded.',
    },
  ];

  return (
    <main className="flex-grow w-full max-w-4xl mx-auto px-margin-mobile md:px-margin-desktop py-xl">
      <div className="text-center max-w-2xl mx-auto mb-2xl">
        <h1 className="font-h1 text-h1-mobile md:text-h1 text-on-surface font-bold mb-sm">
          How can we help you?
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant">
          Find answers regarding booking inspection fees, AI problem diagnosis, technician verification, and payments.
        </p>
      </div>

      {/* FAQs */}
      <div className="space-y-md mb-2xl">
        <h2 className="font-h3 text-h3 text-on-surface font-bold mb-md">Frequently Asked Questions</h2>
        {faqs.map((faq, i) => (
          <div
            key={i}
            className="bg-surface rounded-xl border border-surface-container-high p-lg shadow-sm"
          >
            <h3 className="font-h4 text-h4 text-on-surface font-bold mb-2 flex items-start gap-2">
              <span className="material-symbols-outlined text-primary mt-0.5">help_outline</span>
              <span>{faq.q}</span>
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant pl-8 leading-relaxed">
              {faq.a}
            </p>
          </div>
        ))}
      </div>

      {/* Direct Contact Card */}
      <div className="bg-primary text-on-primary rounded-2xl p-xl flex flex-col md:flex-row items-center justify-between gap-lg text-center md:text-left shadow-lg">
        <div>
          <h3 className="font-h3 text-h3 text-on-primary font-bold mb-1">Still need assistance?</h3>
          <p className="font-body-sm text-body-sm text-inverse-primary">
            Our 24/7 dedicated support team is available via direct phone or WhatsApp.
          </p>
        </div>
        <div className="flex flex-wrap gap-sm">
          <a
            href="tel:+918001234567"
            className="bg-secondary-container hover:bg-secondary text-on-primary font-label-md text-sm px-lg py-3 rounded-xl font-bold transition-all flex items-center gap-2 shadow-md"
          >
            <span className="material-symbols-outlined text-[18px]">call</span>
            <span>+91 (800) 123-4567</span>
          </a>
          <Link
            to="/services"
            className="bg-surface text-primary hover:bg-surface-container-low font-label-md text-sm px-lg py-3 rounded-xl font-bold transition-all flex items-center gap-2"
          >
            <span>Book a Service</span>
          </Link>
        </div>
      </div>
    </main>
  );
};
