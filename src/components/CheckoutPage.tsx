import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CreditCard,
  Loader2,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react';
import { BrandMark } from './BrandMark';

type BillingCurrency = 'PKR' | 'EUR';

interface CheckoutPageProps {
  initialEmail?: string;
  onBack: () => void;
  onSubscribeSuccess: (payload: {
    email: string;
    planName: string;
    currency: BillingCurrency;
  }) => void;
  onOpenPrivacy: () => void;
}

interface CheckoutErrors {
  email?: string;
  cardNumber?: string;
  expiry?: string;
  cvc?: string;
  cardholderName?: string;
}

const EUR_PRICE = 99;
const FX_RATE_PKR = 310.8051;
const PKR_PRICE = 30769.69;

const BILLING_COUNTRIES = [
  'Pakistan',
  'United Kingdom',
  'Switzerland',
  'Germany',
  'France',
  'United States',
  'United Arab Emirates',
  'Netherlands',
  'Italy',
  'Singapore',
];

function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
}

export function CheckoutPage({
  initialEmail = '',
  onBack,
  onSubscribeSuccess,
  onOpenPrivacy,
}: CheckoutPageProps) {
  const [currency, setCurrency] = useState<BillingCurrency>('PKR');
  const [showFxDetails, setShowFxDetails] = useState(false);

  const [promoOpen, setPromoOpen] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);

  const [email, setEmail] = useState(initialEmail);
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [cardholderName, setCardholderName] = useState('');
  const [country, setCountry] = useState('Pakistan');
  const [saveInfo, setSaveInfo] = useState(false);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const discountRate = appliedPromo ? 0.1 : 0;
  const baseAmount = currency === 'PKR' ? PKR_PRICE : EUR_PRICE;
  const discountAmount = baseAmount * discountRate;
  const totalAmount = baseAmount - discountAmount;

  function formatMoney(amount: number): string {
    if (currency === 'PKR') {
      return `PKR ${amount.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
    }
    return `€${amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  function handleApplyPromo() {
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) return;
    setAppliedPromo(cleaned);
    setPromoInput('');
    setPromoOpen(false);
  }

  function validateForm(): boolean {
    const nextErrors: CheckoutErrors = {};

    if (!email.trim()) {
      nextErrors.email = 'Please enter an email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!cardNumber.trim()) {
      nextErrors.cardNumber = 'Required';
    }

    if (!expiry.trim()) {
      nextErrors.expiry = 'Required';
    }

    if (!cvc.trim()) {
      nextErrors.cvc = 'Required';
    }

    if (!cardholderName.trim()) {
      nextErrors.cardholderName = 'Enter the name on card.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function triggerCheckoutCompletion(resolvedEmail: string) {
    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      onSubscribeSuccess({
        email: resolvedEmail,
        planName: 'Dealer Pro',
        currency,
      });
    }, 450);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validateForm()) return;
    triggerCheckoutCompletion(email.trim());
  }

  function handleExpressCheckout() {
    if (isSubmitting) return;
    const resolvedEmail = email.trim() || 'admin@karobardesk.com';
    triggerCheckoutCompletion(resolvedEmail);
  }

  const cardGroupError = errors.cardNumber || errors.expiry || errors.cvc;

  return (
    <div className="min-h-screen bg-white text-[#14171A]">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
        {/* Left Column: Subscription Summary */}
        <section
          aria-label="Subscription summary"
          className="flex flex-col justify-between border-b border-[#EAECEF] bg-[#FAFBFB] px-6 py-10 sm:px-10 lg:border-r lg:border-b-0 lg:px-14 lg:py-14"
        >
          <div className="mx-auto w-full max-w-[430px] lg:mr-4 lg:ml-auto">
            {/* Top Back + Brand Header */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onBack}
                aria-label="Back to KarobarDesk home"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#525D68] transition-colors hover:bg-[#EAECEF] hover:text-[#14171A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-2 text-left cursor-pointer"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#EAECEF] bg-white">
                  <BrandMark className="h-5 w-5" />
                </span>
                <span className="font-display text-sm font-bold tracking-[-0.01em] text-[#14171A]">
                  KarobarDesk
                </span>
              </button>
            </div>

            {/* Plan Heading & Hero Price */}
            <div className="mt-9">
              <p className="text-sm font-medium text-[#525D68]">
                Subscribe to KarobarDesk Dealer Pro
              </p>
              <div className="mt-1.5 flex items-baseline gap-2.5">
                <span className="font-display text-[34px] leading-none font-bold tracking-[-0.025em] text-[#14171A] tabular-nums">
                  {formatMoney(baseAmount)}
                </span>
                <span className="text-xs leading-tight text-[#6B7280]">
                  per
                  <br />
                  month
                </span>
              </div>
            </div>

            {/* Currency Switcher (PKR / EUR) */}
            <div className="mt-6 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Billing currency">
              <button
                type="button"
                role="radio"
                aria-checked={currency === 'PKR'}
                onClick={() => setCurrency('PKR')}
                className={`flex h-11 items-center justify-center gap-2 rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
                  currency === 'PKR'
                    ? 'border-[#14171A] bg-white text-[#14171A] shadow-[0_1px_2px_rgba(20,23,26,0.06)]'
                    : 'border-[#E2E8F0] bg-[#F1F4F7] text-[#525D68] hover:border-[#CBD5E1] hover:bg-white'
                }`}
              >
                <svg
                  viewBox="0 0 18 12"
                  className="h-3 w-4.5 shrink-0 rounded-[2px]"
                  aria-hidden="true"
                >
                  <rect width="18" height="12" fill="#01411C" />
                  <rect width="4.5" height="12" fill="#FFFFFF" />
                  <circle cx="11.5" cy="6" r="3" fill="#FFFFFF" />
                  <circle cx="12.4" cy="5.4" r="2.5" fill="#01411C" />
                  <circle cx="13.2" cy="4.8" r="0.7" fill="#FFFFFF" />
                </svg>
                <span>PKR</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={currency === 'EUR'}
                onClick={() => setCurrency('EUR')}
                className={`flex h-11 items-center justify-center gap-2 rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
                  currency === 'EUR'
                    ? 'border-[#14171A] bg-white text-[#14171A] shadow-[0_1px_2px_rgba(20,23,26,0.06)]'
                    : 'border-[#E2E8F0] bg-[#F1F4F7] text-[#525D68] hover:border-[#CBD5E1] hover:bg-white'
                }`}
              >
                <svg
                  viewBox="0 0 18 12"
                  className="h-3 w-4.5 shrink-0 rounded-[2px]"
                  aria-hidden="true"
                >
                  <rect width="18" height="12" fill="#003399" />
                  <circle cx="9" cy="3" r="0.6" fill="#FFCC00" />
                  <circle cx="9" cy="9" r="0.6" fill="#FFCC00" />
                  <circle cx="6" cy="6" r="0.6" fill="#FFCC00" />
                  <circle cx="12" cy="6" r="0.6" fill="#FFCC00" />
                  <circle cx="6.9" cy="3.9" r="0.6" fill="#FFCC00" />
                  <circle cx="11.1" cy="3.9" r="0.6" fill="#FFCC00" />
                  <circle cx="6.9" cy="8.1" r="0.6" fill="#FFCC00" />
                  <circle cx="11.1" cy="8.1" r="0.6" fill="#FFCC00" />
                </svg>
                <span>EUR</span>
              </button>
            </div>

            {/* Exchange Rate Note */}
            <div className="mt-3 text-[11.5px] leading-relaxed text-[#6B7280]">
              {currency === 'PKR' ? (
                <>
                  <span>
                    1 EUR = {FX_RATE_PKR} PKR (includes 4% conversion fee). Charges will vary based on
                    exchange rates.{' '}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowFxDetails((prev) => !prev)}
                    className="font-medium text-[#525D68] underline underline-offset-2 hover:text-[#14171A] cursor-pointer"
                  >
                    {showFxDetails ? 'Hide details' : 'Show details'}
                  </button>
                  {showFxDetails && (
                    <div className="mt-2 rounded-lg border border-[#E5E9EF] bg-white p-3 text-[11px] text-[#525D68]">
                      <div className="flex justify-between">
                        <span>Base Dealer Pro rate</span>
                        <span className="font-medium text-[#14171A] tabular-nums">€99.00 / mo</span>
                      </div>
                      <div className="mt-1 flex justify-between">
                        <span>Guaranteed checkout FX rate</span>
                        <span className="font-medium text-[#14171A] tabular-nums">
                          {FX_RATE_PKR} PKR
                        </span>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <span>Billed directly in EUR (€99.00 / month) with no currency conversion fee.</span>
              )}
            </div>

            {/* Line Items */}
            <div className="mt-8 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-[#14171A]">KarobarDesk Dealer Pro</p>
                  <p className="mt-0.5 text-xs text-[#6B7280]">Billed monthly</p>
                </div>
                <span className="text-sm font-semibold text-[#14171A] tabular-nums">
                  {formatMoney(baseAmount)}
                </span>
              </div>

              <div className="border-t border-[#EAECEF] pt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-[#14171A]">Subtotal</span>
                  <span className="font-semibold text-[#14171A] tabular-nums">
                    {formatMoney(baseAmount)}
                  </span>
                </div>

                {appliedPromo ? (
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-[#CDE7E6] bg-[#E7F4F2] px-2.5 py-1 font-semibold text-[#067373]">
                      <Tag className="h-3 w-3" aria-hidden="true" />
                      <span>{appliedPromo} (10% off)</span>
                      <button
                        type="button"
                        onClick={() => setAppliedPromo(null)}
                        aria-label="Remove promotion code"
                        className="ml-0.5 text-[#067373] hover:text-[#044F4F] cursor-pointer"
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </span>
                    <span className="font-medium text-[#067373] tabular-nums">
                      -{formatMoney(discountAmount)}
                    </span>
                  </div>
                ) : promoOpen ? (
                  <div className="mt-3 flex items-center gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Enter promo code"
                      className="h-9 flex-1 rounded-lg border border-[#D8E0EA] bg-white px-3 text-xs text-[#14171A] focus:border-[#067373] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      className="h-9 rounded-lg bg-[#067373] px-3 text-xs font-semibold text-white hover:bg-[#055E5E] cursor-pointer"
                    >
                      Apply
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPromoOpen(false);
                        setPromoInput('');
                      }}
                      className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-xs text-[#525D68] hover:bg-[#F8FAFC] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPromoOpen(true)}
                    className="mt-3 inline-flex h-8 items-center rounded-md bg-[#EEF1F4] px-3 text-xs font-semibold text-[#374151] transition-colors hover:bg-[#E2E8F0] cursor-pointer"
                  >
                    Add promotion code
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-[#EAECEF] pt-4 text-sm">
                <span className="font-semibold text-[#14171A]">Total due today</span>
                <span className="font-display text-base font-bold text-[#14171A] tabular-nums">
                  {formatMoney(totalAmount)}
                </span>
              </div>
            </div>
          </div>

          <div className="mx-auto mt-10 w-full max-w-[430px] text-[11px] text-[#8B95A1] lg:mr-4 lg:ml-auto">
            Demo checkout preview — enter any dummy card details to continue to account sign-in or
            sign-up.
          </div>
        </section>

        {/* Right Column: Payment Form */}
        <section
          aria-label="Payment details"
          className="flex flex-col justify-center bg-white px-6 py-10 sm:px-10 lg:px-14 lg:py-14"
        >
          <div className="mx-auto w-full max-w-[430px] lg:mr-auto lg:ml-4">
            {/* Express Checkout Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleExpressCheckout}
                className="inline-flex h-11 items-center justify-center gap-1 rounded-lg bg-[#0A0A0A] px-4 text-base font-semibold text-white transition-colors hover:bg-[#1F2328] disabled:opacity-70 cursor-pointer"
              >
                <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 fill-current" aria-hidden="true">
                  <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
                </svg>
                <span>Pay</span>
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleExpressCheckout}
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg bg-[#00D66F] px-4 text-base font-bold text-[#052E16] transition-colors hover:bg-[#00C264] disabled:opacity-70 cursor-pointer"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#052E16] text-[11px] font-bold text-[#00D66F]">
                  ›
                </span>
                <span className="tracking-tight">link</span>
              </button>
            </div>

            {/* OR Divider */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#EAECEF]" />
              <span className="text-[11px] font-semibold tracking-[0.06em] text-[#8B95A1]">OR</span>
              <div className="h-px flex-1 bg-[#EAECEF]" />
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Contact Information */}
              <div>
                <h2 className="text-sm font-semibold text-[#14171A]">Contact information</h2>
                <div className="mt-2.5">
                  <label
                    htmlFor="checkout-email"
                    className="mb-1.5 block text-xs font-medium text-[#525D68]"
                  >
                    Email
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="admin@karobardesk.com"
                    aria-invalid={Boolean(errors.email)}
                    className={`h-10 w-full rounded-lg border px-3 text-sm text-[#14171A] placeholder:text-[#7A8796] transition-colors focus:outline-none ${
                      errors.email
                        ? 'border-[#C53030] bg-[#FFF5F5] focus:ring-2 focus:ring-[#C53030]/20'
                        : 'border-[#DCE2EA] bg-[#F4F6F8] focus:border-[#067373] focus:bg-white focus:ring-2 focus:ring-[#067373]/15'
                    }`}
                  />
                  {errors.email && (
                    <p
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B91C1C]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Payment Method Card */}
              <div>
                <h2 className="text-sm font-semibold text-[#14171A]">Payment method</h2>

                <div className="mt-2.5 rounded-xl border border-[#DCE2EA] bg-white p-4 shadow-[0_1px_2px_rgba(20,23,26,0.03)]">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#14171A]">
                    <CreditCard className="h-4 w-4 text-[#14171A]" aria-hidden="true" />
                    <span>Card</span>
                  </div>

                  {/* Card Information Stacked Group */}
                  <div className="mt-4">
                    <label
                      htmlFor="checkout-card-number"
                      className="mb-1.5 block text-xs font-medium text-[#525D68]"
                    >
                      Card information
                    </label>
                    <div
                      className={`overflow-hidden rounded-lg border transition-colors ${
                        cardGroupError
                          ? 'border-[#C53030] ring-2 ring-[#C53030]/15'
                          : 'border-[#D8E0EA] focus-within:border-[#067373] focus-within:ring-2 focus-within:ring-[#067373]/15'
                      }`}
                    >
                      <div className="relative flex items-center bg-white">
                        <input
                          id="checkout-card-number"
                          type="text"
                          inputMode="numeric"
                          autoComplete="cc-number"
                          value={cardNumber}
                          onChange={(e) => {
                            setCardNumber(formatCardNumber(e.target.value));
                            if (errors.cardNumber) {
                              setErrors((prev) => ({ ...prev, cardNumber: undefined }));
                            }
                          }}
                          placeholder="1234 1234 1234 1234"
                          className="h-10 w-full bg-transparent pr-28 pl-3 text-sm text-[#14171A] placeholder:text-[#9AA4B0] focus:outline-none tabular-nums"
                        />
                        {/* Compact Card Brand Marks */}
                        <div
                          className="pointer-events-none absolute right-2.5 flex items-center gap-1"
                          aria-hidden="true"
                        >
                          <span className="flex h-4.5 w-6.5 items-center justify-center rounded-[3px] bg-[#14171A]">
                            <span className="h-2.5 w-2.5 rounded-full bg-[#EB001B]" />
                            <span className="-ml-1 h-2.5 w-2.5 rounded-full bg-[#F79E1B]/90" />
                          </span>
                          <span className="flex h-4.5 w-6.5 items-center justify-center rounded-[3px] bg-[#1A1F71] text-[7px] font-bold tracking-tight text-white">
                            VISA
                          </span>
                          <span className="flex h-4.5 w-6.5 items-center justify-center rounded-[3px] bg-[#2E77BC] text-[6.5px] font-bold text-white">
                            AMEX
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 border-t border-[#D8E0EA] bg-white">
                        <input
                          id="checkout-expiry"
                          type="text"
                          inputMode="numeric"
                          autoComplete="cc-exp"
                          aria-label="Expiration date"
                          value={expiry}
                          onChange={(e) => {
                            setExpiry(formatExpiry(e.target.value));
                            if (errors.expiry) {
                              setErrors((prev) => ({ ...prev, expiry: undefined }));
                            }
                          }}
                          placeholder="MM / YY"
                          className="h-10 w-full border-r border-[#D8E0EA] bg-transparent px-3 text-sm text-[#14171A] placeholder:text-[#9AA4B0] focus:outline-none tabular-nums"
                        />
                        <div className="relative flex items-center">
                          <input
                            id="checkout-cvc"
                            type="text"
                            inputMode="numeric"
                            autoComplete="cc-csc"
                            aria-label="Security code"
                            value={cvc}
                            onChange={(e) => {
                              setCvc(e.target.value.replace(/\D/g, '').slice(0, 4));
                              if (errors.cvc) {
                                setErrors((prev) => ({ ...prev, cvc: undefined }));
                              }
                            }}
                            placeholder="Security code"
                            className="h-10 w-full bg-transparent pr-8 pl-3 text-sm text-[#14171A] placeholder:text-[#9AA4B0] focus:outline-none tabular-nums"
                          />
                          <CreditCard
                            className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-[#9AA4B0]"
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Name on Card */}
                  <div className="mt-4">
                    <label
                      htmlFor="checkout-cardholder"
                      className="mb-1.5 block text-xs font-medium text-[#525D68]"
                    >
                      Name on card
                    </label>
                    <input
                      id="checkout-cardholder"
                      type="text"
                      autoComplete="cc-name"
                      value={cardholderName}
                      onChange={(e) => {
                        setCardholderName(e.target.value);
                        if (errors.cardholderName) {
                          setErrors((prev) => ({ ...prev, cardholderName: undefined }));
                        }
                      }}
                      placeholder="First and last name"
                      aria-invalid={Boolean(errors.cardholderName)}
                      className={`h-10 w-full rounded-lg border px-3 text-sm text-[#14171A] placeholder:text-[#9AA4B0] transition-colors focus:outline-none ${
                        errors.cardholderName
                          ? 'border-[#C53030] bg-[#FFF5F5] focus:ring-2 focus:ring-[#C53030]/20'
                          : 'border-[#D8E0EA] bg-white focus:border-[#067373] focus:ring-2 focus:ring-[#067373]/15'
                      }`}
                    />
                    {errors.cardholderName && (
                      <p
                        role="alert"
                        className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B91C1C]"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.cardholderName}</span>
                      </p>
                    )}
                  </div>

                  {/* Billing Country */}
                  <div className="mt-4">
                    <label
                      htmlFor="checkout-country"
                      className="mb-1.5 block text-xs font-medium text-[#525D68]"
                    >
                      Billing information
                    </label>
                    <select
                      id="checkout-country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="h-10 w-full rounded-lg border border-[#D8E0EA] bg-white px-3 text-sm text-[#14171A] focus:border-[#067373] focus:ring-2 focus:ring-[#067373]/15 focus:outline-none cursor-pointer"
                    >
                      {BILLING_COUNTRIES.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Save Info Checkbox */}
                  <label className="mt-4 flex items-center gap-2.5 select-none cursor-pointer">
                    <span className="relative flex h-4 w-4 items-center justify-center">
                      <input
                        type="checkbox"
                        checked={saveInfo}
                        onChange={(e) => setSaveInfo(e.target.checked)}
                        className="peer sr-only"
                      />
                      <span className="flex h-4 w-4 items-center justify-center rounded-[4px] border border-[#CBD5E1] bg-white transition-colors peer-checked:border-[#067373] peer-checked:bg-[#067373] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#067373]">
                        {saveInfo && (
                          <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} aria-hidden="true" />
                        )}
                      </span>
                    </span>
                    <span className="text-xs text-[#525D68]">
                      Save my information for faster checkout
                    </span>
                  </label>
                </div>
              </div>

              {/* Primary Subscribe CTA */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#067373] px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#055E5E] active:bg-[#044F4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] disabled:cursor-not-allowed disabled:opacity-75 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Processing subscription...</span>
                  </>
                ) : (
                  <span>Subscribe</span>
                )}
              </button>

              {/* Legal Authorization Copy */}
              <p className="text-center text-[11px] leading-relaxed text-[#6B7280]">
                By subscribing, you authorize KarobarDesk to charge you in {currency} at the
                displayed exchange rate or the exchange rate at the time of billing, according to
                the terms until you cancel.
              </p>

              {/* Checkout Footer */}
              <div className="flex items-center justify-center gap-3 pt-2 text-[11.5px] text-[#8B95A1]">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#067373]" aria-hidden="true" />
                  <span>
                    Powered by <strong className="font-bold text-[#525D68]">stripe</strong>
                  </span>
                </span>
                <span aria-hidden="true">|</span>
                <button
                  type="button"
                  onClick={onOpenPrivacy}
                  className="hover:text-[#14171A] cursor-pointer"
                >
                  Terms
                </button>
                <button
                  type="button"
                  onClick={onOpenPrivacy}
                  className="hover:text-[#14171A] cursor-pointer"
                >
                  Privacy
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
