import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, login } = useAuth();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('98765 43210');
  const [otp, setOtp] = useState(['1', '2', '3', '4', '5', '6']);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isAuthModalOpen) return null;

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || phone.replace(/\D/g, '').length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number');
      return;
    }
    setErrorMsg('');
    setStep('otp');
  };

  const handleOtpChange = (index: number, val: string) => {
    if (val.length > 1) val = val[val.length - 1];
    const newOtp = [...otp];
    newOtp[index] = val;
    setOtp(newOtp);

    // Auto-focus next input
    if (val && index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-input-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullOtp = otp.join('');
    if (fullOtp.length < 6) {
      setErrorMsg('Please enter all 6 digits of the OTP');
      return;
    }
    setIsLoading(true);
    setErrorMsg('');
    const success = await login(`+91 ${phone}`, fullOtp);
    setIsLoading(false);
    if (!success) {
      setErrorMsg('Invalid OTP. Use demo code 123456.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-surface rounded-2xl shadow-2xl overflow-hidden border border-surface-container-high relative flex flex-col md:flex-row h-auto min-h-[520px] animate-fade-in-up">
        {/* Close Button */}
        <button
          onClick={closeAuthModal}
          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-surface-container-high/80 hover:bg-surface-container-high flex items-center justify-center text-on-surface transition-colors"
          aria-label="Close modal"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        {/* Left Side: Brand Imagery (Desktop only) */}
        <div className="hidden md:block md:w-1/2 relative bg-surface-container-highest overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuC6V_OA0uHaQqNkpwe9tDmSlk6H_AwE7fG40VqGR7mseMMCJDclLFJYdc6tl2qNjyJqfSgpPfyodcLmoiNsjmUk-AcW7sC26cS9-NMLeMY1wGYsT2ixbefKsuauNB_MydEuDbd88bC9lfBCD33qm0OK6v9EKPfe8FAJVOKe0233q3ceYDyagC3ylEnz-XeC-bBDDg6GBAnce8MYeoHP3qalpNx7oySmfuzFAdqt8odbpbgMOK7VCnSPcg')`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-on-primary-fixed via-primary/60 to-transparent opacity-90" />
          <div className="absolute bottom-xl left-xl right-xl z-10">
            <div className="flex items-center gap-2 mb-2">
              <span className="material-symbols-outlined text-secondary-container text-[28px]">handyman</span>
              <h1 className="font-h2 text-h2 text-on-primary font-extrabold">LabourConnect</h1>
            </div>
            <p className="font-body-md text-body-md text-surface-container-low opacity-95 leading-relaxed">
              Bridging elite craftsmanship with verified professional enterprise across India.
            </p>
          </div>
        </div>

        {/* Right Side: Flow Form */}
        <div className="w-full md:w-1/2 p-lg md:p-2xl flex flex-col justify-between bg-surface relative">
          <div>
            <div className="md:hidden flex items-center gap-2 mb-md">
              <span className="font-h3 text-h3 font-extrabold text-primary">LabourConnect</span>
            </div>

            <div className="mb-lg">
              <h2 className="font-h2 text-h2 text-on-surface mb-xs">
                {step === 'phone' ? 'Welcome to LabourConnect' : 'Verify Mobile OTP'}
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                {step === 'phone'
                  ? 'Enter your phone number to login or quickly create an account.'
                  : `We sent a 6-digit code to +91 ${phone}`}
              </p>
            </div>

            {errorMsg && (
              <div className="mb-md p-sm bg-error-container text-on-error-container rounded-lg font-body-sm flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">error</span>
                <span>{errorMsg}</span>
              </div>
            )}

            {step === 'phone' ? (
              <form onSubmit={handlePhoneSubmit} className="flex flex-col gap-md">
                <div className="relative">
                  <label
                    className="block font-label-md text-label-md text-primary mb-1"
                    htmlFor="phone-input"
                  >
                    Mobile Number
                  </label>
                  <div className="flex">
                    <span className="inline-flex items-center px-md bg-surface-container-low border border-r-0 border-surface-container-high rounded-l-lg font-body-md text-on-surface-variant font-bold">
                      +91
                    </span>
                    <input
                      id="phone-input"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="98765 43210"
                      className="flex-1 bg-surface-container-low border border-surface-container-high rounded-r-lg px-md py-sm font-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full mt-2 bg-secondary-container hover:bg-secondary text-on-primary font-label-md text-label-md py-md rounded-lg font-bold shadow-md hover:shadow-lg transition-all flex justify-center items-center gap-2 active:scale-95"
                >
                  <span>Continue</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="flex flex-col gap-md">
                <div className="flex justify-between gap-2 my-2">
                  {otp.map((digit, idx) => (
                    <input
                      key={idx}
                      id={`otp-input-${idx}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      className="w-12 h-14 text-center bg-surface-container-low border border-surface-container-high rounded-lg font-h3 text-h3 text-primary focus:border-primary focus:ring-2 focus:ring-primary outline-none transition-all"
                    />
                  ))}
                </div>

                <div className="bg-surface-container-low p-sm rounded-lg border border-surface-container-high text-xs text-on-surface-variant flex items-center justify-between">
                  <span>Demo auto-fill OTP: <strong>123456</strong></span>
                  <button
                    type="button"
                    onClick={() => setOtp(['1', '2', '3', '4', '5', '6'])}
                    className="text-primary hover:underline font-bold"
                  >
                    Auto-Fill
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-2 bg-primary hover:bg-primary-container text-on-primary font-label-md text-label-md py-md rounded-lg font-bold shadow-md hover:shadow-lg transition-all active:scale-95 disabled:opacity-50"
                >
                  {isLoading ? 'Verifying...' : 'Verify Code & Login'}
                </button>

                <div className="flex items-center justify-between mt-sm text-sm">
                  <button
                    type="button"
                    onClick={() => setStep('phone')}
                    className="font-label-md text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                    Change Phone
                  </button>
                  <button
                    type="button"
                    onClick={() => alert('New OTP sent to your phone: 123456')}
                    className="font-label-md text-primary hover:underline"
                  >
                    Resend Code
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="mt-xl pt-md border-t border-surface-container-high flex justify-center w-full">
            <span className="font-caption text-caption text-on-surface-variant flex items-center gap-1 opacity-75">
              <span className="material-symbols-outlined text-[14px]">lock</span>
              Protected by 256-bit Secure Customer Auth
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
