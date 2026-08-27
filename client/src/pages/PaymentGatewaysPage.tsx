import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { useBooking } from '../context/BookingContext';
import { api } from '../services/api';

export const PaymentGatewaysPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get('bookingId');
  const { activeBooking, setActiveBooking, resetDraft } = useBooking();

  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'CARD' | 'NETBANKING'>('UPI');
  const [upiApp, setUpiApp] = useState<'GPay' | 'PhonePe' | 'Paytm'>('GPay');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [transactionData, setTransactionData] = useState<any>(null);

  const orderCode = activeBooking?.booking_code || 'LC-98274';

  const handlePay = async () => {
    setIsProcessing(true);
    try {
      const res = await api.processPayment({
        booking_id: bookingId || activeBooking?.id,
        amount: 49,
        payment_method: paymentMethod,
        upi_app: paymentMethod === 'UPI' ? upiApp : undefined,
      });

      setTransactionData(res.transaction);
      if (res.booking) {
        setActiveBooking(res.booking);
      }

      // Trigger Confetti
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });

      setPaymentSuccess(true);
      resetDraft();

      // Auto redirect to tracking after 2.5 seconds
      setTimeout(() => {
        navigate(`/tracking/${orderCode}`);
      }, 2500);
    } catch (err: any) {
      alert(err.message || 'Payment simulation failed');
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-background text-on-background min-h-screen font-body-md selection:bg-primary-container selection:text-on-primary-container flex flex-col">
      {/* Transactional Header */}
      <header className="w-full px-margin-mobile md:px-margin-desktop h-16 bg-surface z-50 flex justify-between items-center shadow-sm border-b border-surface-container-high">
        <button
          onClick={() => navigate(-1)}
          className="text-on-surface-variant hover:text-primary flex items-center gap-1 font-label-md"
        >
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          <span>Back</span>
        </button>
        <div className="font-h3 text-h3 font-extrabold text-primary">LabourConnect</div>
        <div className="w-16" />
      </header>

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-margin-mobile md:px-margin-desktop py-xl flex items-center justify-center">
        {paymentSuccess ? (
          <div className="max-w-md w-full bg-surface-container-lowest p-2xl rounded-2xl shadow-xl border border-surface-container-high text-center animate-fade-in-up">
            <div className="w-20 h-20 rounded-full bg-[#dcfce7] text-[#166534] flex items-center justify-center mx-auto mb-md shadow-sm">
              <span className="material-symbols-outlined text-4xl">check_circle</span>
            </div>
            <h2 className="font-h2 text-h2 text-on-surface mb-xs font-bold">₹49 Payment Successful!</h2>
            <p className="font-body-md text-body-md text-on-surface-variant mb-md">
              Your service request <strong>#{orderCode}</strong> is confirmed and the worker has been notified.
            </p>
            <div className="bg-surface-container-low p-md rounded-xl border border-surface-container-high text-xs text-on-surface-variant text-left space-y-1 mb-lg">
              <div className="flex justify-between">
                <span>Transaction ID:</span>
                <span className="font-mono font-bold text-on-surface">{transactionData?.transaction_id}</span>
              </div>
              <div className="flex justify-between">
                <span>Amount Paid:</span>
                <span className="font-bold text-[#166534]">₹49.00</span>
              </div>
              <div className="flex justify-between">
                <span>Payment Method:</span>
                <span className="font-bold text-on-surface">{transactionData?.payment_method}</span>
              </div>
            </div>
            <button
              onClick={() => navigate(`/tracking/${orderCode}`)}
              className="w-full bg-primary hover:bg-primary-container text-on-primary font-label-md text-label-md py-md rounded-xl font-bold shadow-md transition-all flex items-center justify-center gap-2"
            >
              <span>Track Live Worker Arrival</span>
              <span className="material-symbols-outlined text-[18px]">near_me</span>
            </button>
          </div>
        ) : (
          <div className="max-w-4xl w-full flex flex-col md:flex-row gap-lg">
            {/* Payment Options Column (2/3) */}
            <div className="w-full md:w-2/3 flex flex-col gap-lg">
              <div className="bg-surface-container-lowest p-lg md:p-xl rounded-xl shadow-[0_1px_3px_rgba(15,23,42,0.08)] border border-surface-container-high">
                <h2 className="font-h3 text-h3 text-on-surface mb-xs font-bold">
                  Select Payment Method
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant mb-lg">
                  ₹49 inspection fee is required to confirm booking and dispatch the technician.
                </p>

                <div className="flex flex-col gap-md">
                  {/* UPI Option */}
                  <label
                    onClick={() => setPaymentMethod('UPI')}
                    className={`flex flex-col p-md rounded-xl border-2 cursor-pointer transition-all ${
                      paymentMethod === 'UPI'
                        ? 'border-primary bg-primary-fixed/20 shadow-sm'
                        : 'border-surface-container-high bg-surface hover:bg-surface-container-low'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-md">
                        <input
                          type="radio"
                          name="payment_method"
                          checked={paymentMethod === 'UPI'}
                          onChange={() => setPaymentMethod('UPI')}
                          className="text-primary focus:ring-primary w-5 h-5"
                        />
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md text-on-surface font-bold">
                            UPI (Instant Pay)
                          </span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">
                            Google Pay, PhonePe, Paytm, BHIM UPI
                          </span>
                        </div>
                      </div>
                      <span
                        className="material-symbols-outlined text-primary text-[28px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        account_balance_wallet
                      </span>
                    </div>

                    {paymentMethod === 'UPI' && (
                      <div className="mt-md pt-md border-t border-surface-container-high flex flex-wrap gap-2">
                        {(['GPay', 'PhonePe', 'Paytm'] as const).map((app) => (
                          <button
                            key={app}
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              setUpiApp(app);
                            }}
                            className={`px-md py-1.5 rounded-lg border font-label-md text-xs font-bold transition-all ${
                              upiApp === app
                                ? 'bg-primary text-on-primary border-primary shadow-sm'
                                : 'bg-surface text-on-surface border-surface-container-high hover:bg-surface-container-low'
                            }`}
                          >
                            {app} UPI
                          </button>
                        ))}
                      </div>
                    )}
                  </label>

                  {/* Card Option */}
                  <label
                    onClick={() => setPaymentMethod('CARD')}
                    className={`flex items-center justify-between p-md rounded-xl border-2 cursor-pointer transition-all ${
                      paymentMethod === 'CARD'
                        ? 'border-primary bg-primary-fixed/20 shadow-sm'
                        : 'border-surface-container-high bg-surface hover:bg-surface-container-low'
                    }`}
                  >
                    <div className="flex items-center gap-md">
                      <input
                        type="radio"
                        name="payment_method"
                        checked={paymentMethod === 'CARD'}
                        onChange={() => setPaymentMethod('CARD')}
                        className="text-primary focus:ring-primary w-5 h-5"
                      />
                      <div className="flex flex-col">
                        <span className="font-label-md text-label-md text-on-surface font-bold">
                          Credit / Debit Card
                        </span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">
                          Visa, Mastercard, RuPay, Maestro
                        </span>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-on-surface-variant text-[28px]">
                      credit_card
                    </span>
                  </label>

                  {/* Netbanking Option */}
                  <label
                    onClick={() => setPaymentMethod('NETBANKING')}
                    className={`flex items-center justify-between p-md rounded-xl border-2 cursor-pointer transition-all ${
                      paymentMethod === 'NETBANKING'
                        ? 'border-primary bg-primary-fixed/20 shadow-sm'
                        : 'border-surface-container-high bg-surface hover:bg-surface-container-low'
                    }`}
                  >
                    <div className="flex items-center gap-md">
                      <input
                        type="radio"
                        name="payment_method"
                        checked={paymentMethod === 'NETBANKING'}
                        onChange={() => setPaymentMethod('NETBANKING')}
                        className="text-primary focus:ring-primary w-5 h-5"
                      />
                      <div className="flex flex-col">
                        <span className="font-label-md text-label-md text-on-surface font-bold">
                          Netbanking
                        </span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">
                          SBI, HDFC, ICICI, Axis & all major Indian banks
                        </span>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-on-surface-variant text-[28px]">
                      account_balance
                    </span>
                  </label>
                </div>
              </div>

              {/* Secure Indicators */}
              <div className="flex items-center justify-center gap-md p-md bg-surface-container-lowest rounded-xl border border-surface-container-high shadow-xs">
                <div className="flex items-center gap-sm text-primary">
                  <span
                    className="material-symbols-outlined text-[20px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    lock
                  </span>
                  <span className="font-label-md text-label-md">256-bit SSL Encrypted</span>
                </div>
                <div className="w-px h-6 bg-outline-variant" />
                <div className="flex items-center gap-sm text-on-surface-variant">
                  <span className="material-symbols-outlined text-[20px] text-[#16a34a]">
                    verified_user
                  </span>
                  <span className="font-label-md text-label-md">RBI Compliant Simulated Gateway</span>
                </div>
              </div>
            </div>

            {/* Summary Column (1/3) */}
            <div className="w-full md:w-1/3">
              <div className="bg-surface-container-lowest p-lg rounded-xl shadow-lg border border-surface-container-high sticky top-24">
                <h3 className="font-h4 text-h4 text-on-surface mb-md pb-md border-b border-surface-container-high font-bold">
                  Order Summary
                </h3>

                <div className="flex flex-col gap-sm mb-md">
                  <div className="flex justify-between font-body-sm text-body-sm">
                    <span className="text-on-surface-variant">Service</span>
                    <span className="text-on-surface font-bold">
                      {activeBooking?.service_name || 'Plumbing Repair'}
                    </span>
                  </div>
                  <div className="flex justify-between font-body-sm text-body-sm">
                    <span className="text-on-surface-variant">Booking ID</span>
                    <span className="text-on-surface font-bold font-mono">#{orderCode}</span>
                  </div>
                  <div className="flex justify-between font-body-sm text-body-sm">
                    <span className="text-on-surface-variant">Worker</span>
                    <span className="text-on-surface font-bold">
                      {activeBooking?.worker_name || 'Rajesh K.'}
                    </span>
                  </div>
                </div>

                <div className="border-t border-surface-container-high pt-md mb-lg">
                  <div className="flex justify-between items-center mb-xs">
                    <span className="font-label-md text-label-md text-on-surface font-bold">
                      Booking Fee Due
                    </span>
                    <span className="font-h3 text-h3 text-secondary-container font-extrabold">
                      ₹49
                    </span>
                  </div>
                  <p className="font-caption text-caption text-on-surface-variant">
                    Remaining balance (₹500–₹800 est.) to be settled after work completion.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handlePay}
                  disabled={isProcessing}
                  className="w-full py-md px-lg bg-secondary-container hover:bg-secondary text-on-primary font-label-md text-label-md font-bold rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex justify-center items-center gap-sm active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  <span
                    className="material-symbols-outlined text-[20px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    security
                  </span>
                  <span>{isProcessing ? 'Processing Payment...' : 'Pay Securely ₹49'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
