import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Image as ImageIcon,
  Lock,
  LogOut,
  Settings,
  Trash2,
  Upload,
} from 'lucide-react';
import { BusinessProfile } from './types';

interface SettingsViewProps {
  userEmail: string;
  defaultFullName: string;
  profile: BusinessProfile;
  currencyLocked: boolean;
  onSaveProfile: (updated: BusinessProfile) => void;
  onLogoChange: (logoUrl: string | null) => void;
  onOpenHelp: () => void;
  onSignOut: () => void;
}

const COUNTRIES = [
  'United Arab Emirates',
  'Switzerland',
  'United Kingdom',
  'Germany',
  'France',
  'Italy',
  'Netherlands',
  'Spain',
  'United States',
  'Canada',
  'Singapore',
  'Hong Kong',
  'Japan',
  'Saudi Arabia',
  'Qatar',
  'Australia',
  'Pakistan',
  'India',
];

const CURRENCIES: Array<BusinessProfile['currency']> = ['EUR', 'USD', 'CHF', 'GBP'];

export function SettingsView({
  userEmail,
  defaultFullName,
  profile,
  currencyLocked,
  onSaveProfile,
  onLogoChange,
  onOpenHelp,
  onSignOut,
}: SettingsViewProps) {
  const [fullName, setFullName] = useState(profile.fullName || defaultFullName);
  const [companyName, setCompanyName] = useState(profile.companyName);
  const [country, setCountry] = useState(profile.country);
  const [currency, setCurrency] = useState<BusinessProfile['currency']>(profile.currency);
  const [phone, setPhone] = useState(profile.phone);
  const [addressLine1, setAddressLine1] = useState(profile.addressLine1);
  const [addressLine2, setAddressLine2] = useState(profile.addressLine2);
  const [city, setCity] = useState(profile.city);
  const [stateRegion, setStateRegion] = useState(profile.stateRegion);
  const [postalCode, setPostalCode] = useState(profile.postalCode);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const logoUrl = profile.logoUrl;

  useEffect(() => {
    setFullName(profile.fullName || defaultFullName);
    setCompanyName(profile.companyName);
    setCountry(profile.country);
    setCurrency(profile.currency);
    setPhone(profile.phone);
    setAddressLine1(profile.addressLine1);
    setAddressLine2(profile.addressLine2);
    setCity(profile.city);
    setStateRegion(profile.stateRegion);
    setPostalCode(profile.postalCode);
  }, [
    profile.fullName,
    profile.companyName,
    profile.country,
    profile.currency,
    profile.phone,
    profile.addressLine1,
    profile.addressLine2,
    profile.city,
    profile.stateRegion,
    profile.postalCode,
    defaultFullName,
  ]);

  useEffect(() => {
    if (!savedNotice) return;
    const timer = window.setTimeout(() => setSavedNotice(false), 3000);
    return () => window.clearTimeout(timer);
  }, [savedNotice]);

  const hasChanges =
    fullName.trim() !== (profile.fullName || defaultFullName).trim() ||
    companyName.trim() !== profile.companyName.trim() ||
    country !== profile.country ||
    currency !== profile.currency ||
    phone.trim() !== profile.phone.trim() ||
    addressLine1.trim() !== profile.addressLine1.trim() ||
    addressLine2.trim() !== profile.addressLine2.trim() ||
    city.trim() !== profile.city.trim() ||
    stateRegion.trim() !== profile.stateRegion.trim() ||
    postalCode.trim() !== profile.postalCode.trim();

  function handleLogoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const allowed = ['image/png', 'image/jpeg', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setLogoError('Please upload a PNG, JPG, or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setLogoError('Logo image must be under 5 MB.');
      return;
    }

    setLogoError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLogoChange(reader.result);
        setSavedNotice(true);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const isCompleted = Boolean(companyName.trim() && country.trim());
    onSaveProfile({
      ...profile,
      completed: profile.completed || isCompleted,
      fullName: fullName.trim() || defaultFullName,
      companyName: companyName.trim(),
      country,
      currency: currencyLocked ? profile.currency : currency,
      phone: phone.trim(),
      addressLine1: addressLine1.trim(),
      addressLine2: addressLine2.trim(),
      city: city.trim(),
      stateRegion: stateRegion.trim(),
      postalCode: postalCode.trim(),
      logoUrl,
    });
    setSavedNotice(true);
  }

  return (
    <div className="mx-auto w-full max-w-[880px] px-5 py-7 sm:px-8 sm:py-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E7F4F2] text-[#067373]">
            <Settings className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#14171A]">
              Settings
            </h1>
            <p className="mt-0.5 text-sm text-[#5C6670]">
              Manage your personal details, business profile, invoicing address, and brand mark.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {savedNotice && (
            <span
              role="status"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D] whitespace-nowrap"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Changes saved
            </span>
          )}
          <button
            type="submit"
            form="karobardesk-settings-form"
            disabled={!hasChanges}
            className={`inline-flex h-9 items-center justify-center rounded-lg px-4 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              hasChanges
                ? 'bg-[#067373] text-white hover:bg-[#055E5E] active:bg-[#044F4F] cursor-pointer'
                : 'bg-[#E5E9EF] text-[#8B95A1] cursor-not-allowed'
            }`}
          >
            Save changes
          </button>
        </div>
      </div>

      <form id="karobardesk-settings-form" onSubmit={handleSubmit} className="mt-6 space-y-6">
        {/* 1. Personal information */}
        <section
          aria-labelledby="settings-personal-heading"
          className="overflow-hidden rounded-2xl border border-[#E5E9EF] bg-white"
        >
          <div className="border-b border-[#EAECEF] px-6 py-5">
            <h2
              id="settings-personal-heading"
              className="font-display text-[17px] font-bold tracking-[-0.015em] text-[#14171A]"
            >
              Personal information
            </h2>
            <p className="mt-1 text-sm text-[#5C6670]">
              How you sign in and appear across the app.
            </p>
          </div>

          <div className="divide-y divide-[#EAECEF] px-6">
            {/* Email */}
            <div className="grid grid-cols-1 gap-4 py-5 sm:grid-cols-12 sm:items-start">
              <div className="sm:col-span-5 sm:pr-4">
                <p className="text-sm font-medium text-[#14171A]">Email</p>
                <p className="mt-1 text-[13px] leading-relaxed text-[#6B7280]">
                  Used for sign-in and receipts. Contact support if you need to change it.
                </p>
              </div>
              <div className="sm:col-span-7">
                <div className="inline-flex max-w-full items-center gap-3 rounded-lg border border-[#E2E8F0] bg-[#FAFBFB] px-3.5 py-2.5 text-sm text-[#14171A]">
                  <span className="truncate font-mono text-[13.5px]">{userEmail}</span>
                  <Lock className="h-3.5 w-3.5 shrink-0 text-[#6B7280]" aria-hidden="true" />
                </div>
                <div className="mt-2.5">
                  <button
                    type="button"
                    onClick={onOpenHelp}
                    className="text-[13.5px] font-medium text-[#067373] underline underline-offset-4 transition-colors hover:text-[#044F4F] cursor-pointer"
                  >
                    Contact support
                  </button>
                </div>
              </div>
            </div>

            {/* Full name */}
            <div className="grid grid-cols-1 gap-4 py-5 sm:grid-cols-12 sm:items-center">
              <div className="sm:col-span-5 sm:pr-4">
                <label
                  htmlFor="settings-full-name"
                  className="block text-sm font-medium text-[#14171A]"
                >
                  Full name
                </label>
              </div>
              <div className="sm:col-span-7">
                <input
                  id="settings-full-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-white px-3.5 text-sm text-[#14171A] placeholder:text-[#9CA3AF] transition-colors focus:border-[#067373] focus:outline-none"
                />
              </div>
            </div>

            {/* Member since */}
            <div className="grid grid-cols-1 gap-4 py-5 sm:grid-cols-12 sm:items-center">
              <div className="sm:col-span-5 sm:pr-4">
                <p className="text-sm font-medium text-[#14171A]">Member since</p>
              </div>
              <div className="sm:col-span-7">
                <div className="inline-flex items-center gap-2.5 rounded-lg border border-[#E2E8F0] bg-[#FAFBFB] px-3.5 py-2 text-sm text-[#374151] tabular-nums">
                  <span>{profile.memberSince}</span>
                  <Lock className="h-3.5 w-3.5 shrink-0 text-[#6B7280]" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Business profile */}
        <section
          aria-labelledby="settings-business-heading"
          className="overflow-hidden rounded-2xl border border-[#E5E9EF] bg-white"
        >
          <div className="border-b border-[#EAECEF] px-6 py-5">
            <h2
              id="settings-business-heading"
              className="font-display text-[17px] font-bold tracking-[-0.015em] text-[#14171A]"
            >
              Business profile
            </h2>
            <p className="mt-1 text-sm text-[#5C6670]">
              Appears on invoices. Required before you can finish setup.
            </p>
          </div>

          <div className="divide-y divide-[#EAECEF] px-6">
            {/* Business name */}
            <div className="grid grid-cols-1 gap-4 py-5 sm:grid-cols-12 sm:items-start">
              <div className="sm:col-span-5 sm:pr-4">
                <label
                  htmlFor="settings-business-name"
                  className="block text-sm font-medium text-[#14171A]"
                >
                  Business name
                </label>
                <p className="mt-1 text-[13px] leading-relaxed text-[#6B7280]">
                  Shown on every invoice and credit note.
                </p>
              </div>
              <div className="sm:col-span-7">
                <input
                  id="settings-business-name"
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g., KarobarDesk"
                  className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-white px-3.5 text-sm text-[#14171A] placeholder:text-[#9CA3AF] transition-colors focus:border-[#067373] focus:outline-none"
                />
              </div>
            </div>

            {/* Country */}
            <div className="grid grid-cols-1 gap-4 py-5 sm:grid-cols-12 sm:items-start">
              <div className="sm:col-span-5 sm:pr-4">
                <label
                  htmlFor="settings-country"
                  className="block text-sm font-medium text-[#14171A]"
                >
                  Country
                </label>
                <p className="mt-1 text-[13px] leading-relaxed text-[#6B7280]">
                  Sets your timezone and default currency.
                </p>
              </div>
              <div className="sm:col-span-7">
                <div className="relative">
                  <select
                    id="settings-country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className={`h-10 w-full appearance-none rounded-lg border border-[#DCE2EA] bg-white pr-9 pl-3.5 text-sm transition-colors focus:border-[#067373] focus:outline-none cursor-pointer ${
                      country ? 'text-[#14171A]' : 'text-[#6B7280]'
                    }`}
                  >
                    <option value="">Select country</option>
                    {COUNTRIES.map((item) => (
                      <option key={item} value={item} className="text-[#14171A]">
                        {item}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>

            {/* Operating currency */}
            <div className="grid grid-cols-1 gap-4 py-5 sm:grid-cols-12 sm:items-start">
              <div className="sm:col-span-5 sm:pr-4">
                <label
                  htmlFor="settings-currency"
                  className="block text-sm font-medium text-[#14171A]"
                >
                  Operating currency
                </label>
              </div>
              <div className="sm:col-span-7">
                {currencyLocked ? (
                  <>
                    <div className="inline-flex items-center gap-2.5 rounded-lg border border-[#E2E8F0] bg-[#FAFBFB] px-3.5 py-2 text-sm font-medium text-[#14171A]">
                      <span>{profile.currency}</span>
                      <Lock className="h-3.5 w-3.5 shrink-0 text-[#6B7280]" aria-hidden="true" />
                    </div>
                    <div className="mt-2.5 flex items-start gap-2 text-[13px] leading-relaxed text-[#B45309]">
                      <AlertTriangle
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]"
                        aria-hidden="true"
                      />
                      <span>
                        Currency is locked once the account has stock, a sale, or a team member on a
                        fixed commission.
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="relative max-w-[160px]">
                    <select
                      id="settings-currency"
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value as BusinessProfile['currency'])}
                      className="h-10 w-full appearance-none rounded-lg border border-[#DCE2EA] bg-white pr-9 pl-3.5 text-sm font-medium text-[#14171A] transition-colors focus:border-[#067373] focus:outline-none cursor-pointer"
                    >
                      {CURRENCIES.map((code) => (
                        <option key={code} value={code}>
                          {code}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
                      aria-hidden="true"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Phone */}
            <div className="grid grid-cols-1 gap-4 py-5 sm:grid-cols-12 sm:items-center">
              <div className="sm:col-span-5 sm:pr-4">
                <label
                  htmlFor="settings-phone"
                  className="block text-sm font-medium text-[#14171A]"
                >
                  Phone
                </label>
              </div>
              <div className="sm:col-span-7">
                <input
                  id="settings-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g., +971 50 123 4567"
                  className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-white px-3.5 text-sm text-[#14171A] placeholder:text-[#9CA3AF] tabular-nums transition-colors focus:border-[#067373] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 3. Address */}
        <section
          aria-labelledby="settings-address-heading"
          className="overflow-hidden rounded-2xl border border-[#E5E9EF] bg-white"
        >
          <div className="border-b border-[#EAECEF] px-6 py-5">
            <h2
              id="settings-address-heading"
              className="font-display text-[17px] font-bold tracking-[-0.015em] text-[#14171A]"
            >
              Address
            </h2>
            <p className="mt-1 text-sm text-[#5C6670]">
              Your registered business address for invoicing.
            </p>
          </div>

          <div className="divide-y divide-[#EAECEF] px-6">
            {/* Address line 1 */}
            <div className="grid grid-cols-1 gap-4 py-5 sm:grid-cols-12 sm:items-center">
              <div className="sm:col-span-5 sm:pr-4">
                <label
                  htmlFor="settings-address-1"
                  className="block text-sm font-medium text-[#14171A]"
                >
                  Address line 1
                </label>
              </div>
              <div className="sm:col-span-7">
                <input
                  id="settings-address-1"
                  type="text"
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  placeholder="Street address"
                  className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-white px-3.5 text-sm text-[#14171A] placeholder:text-[#9CA3AF] transition-colors focus:border-[#067373] focus:outline-none"
                />
              </div>
            </div>

            {/* Address line 2 */}
            <div className="grid grid-cols-1 gap-4 py-5 sm:grid-cols-12 sm:items-center">
              <div className="sm:col-span-5 sm:pr-4">
                <label
                  htmlFor="settings-address-2"
                  className="block text-sm font-medium text-[#14171A]"
                >
                  Address line 2
                </label>
              </div>
              <div className="sm:col-span-7">
                <input
                  id="settings-address-2"
                  type="text"
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  placeholder="Suite, unit, building (optional)"
                  className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-white px-3.5 text-sm text-[#14171A] placeholder:text-[#9CA3AF] transition-colors focus:border-[#067373] focus:outline-none"
                />
              </div>
            </div>

            {/* City / State / Postal */}
            <div className="grid grid-cols-1 gap-4 py-5 sm:grid-cols-12 sm:items-center">
              <div className="sm:col-span-5 sm:pr-4">
                <p className="text-sm font-medium text-[#14171A]">City / State / Postal</p>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:col-span-7 sm:grid-cols-3">
                <input
                  aria-label="City"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-white px-3 text-sm text-[#14171A] placeholder:text-[#9CA3AF] transition-colors focus:border-[#067373] focus:outline-none"
                />
                <input
                  aria-label="State or province"
                  type="text"
                  value={stateRegion}
                  onChange={(e) => setStateRegion(e.target.value)}
                  placeholder="State / Province"
                  className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-white px-3 text-sm text-[#14171A] placeholder:text-[#9CA3AF] transition-colors focus:border-[#067373] focus:outline-none"
                />
                <input
                  aria-label="Postal code"
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="Postal code"
                  className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-white px-3 text-sm text-[#14171A] placeholder:text-[#9CA3AF] tabular-nums transition-colors focus:border-[#067373] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 4. Logo & branding */}
        <section
          aria-labelledby="settings-branding-heading"
          className="overflow-hidden rounded-2xl border border-[#E5E9EF] bg-white"
        >
          <div className="border-b border-[#EAECEF] px-6 py-5">
            <h2
              id="settings-branding-heading"
              className="font-display text-[17px] font-bold tracking-[-0.015em] text-[#14171A]"
            >
              Logo &amp; branding
            </h2>
            <p className="mt-1 text-sm text-[#5C6670]">
              Your logo appears on the invoices and credit notes you issue.
            </p>
          </div>

          <div className="px-6 py-5">
            <input
              ref={logoInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleLogoChange}
              className="hidden"
              aria-label="Upload business logo"
            />

            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#FAFBFB]">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt="Business logo preview"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain p-2"
                  />
                ) : (
                  <ImageIcon className="h-7 w-7 text-[#6B7280]" strokeWidth={1.6} aria-hidden="true" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#14171A]">
                  {logoUrl ? 'Business logo uploaded' : 'No logo yet'}
                </p>
                <p className="mt-1 text-[13px] leading-relaxed text-[#6B7280]">
                  PNG, JPG or WebP. A square, transparent-background mark works best.
                </p>

                <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#DCE2EA] bg-white px-3.5 text-xs font-semibold text-[#14171A] transition-colors hover:bg-[#F8FAFC] whitespace-nowrap cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5 text-[#374151]" aria-hidden="true" />
                    <span>{logoUrl ? 'Replace logo' : 'Upload logo'}</span>
                  </button>

                  {logoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        onLogoChange(null);
                        setLogoError(null);
                      }}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 text-xs font-medium text-[#DC2626] transition-colors hover:bg-[#FEE2E2] whitespace-nowrap cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                {logoError && (
                  <p className="mt-2 text-xs font-medium text-[#B91C1C]">{logoError}</p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Save Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-[#6B7280]">
            {hasChanges
              ? 'You have unsaved changes.'
              : 'All settings are up to date.'}
          </p>
          <button
            type="submit"
            disabled={!hasChanges}
            className={`inline-flex h-9 items-center justify-center rounded-lg px-4 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              hasChanges
                ? 'bg-[#067373] text-white hover:bg-[#055E5E] active:bg-[#044F4F] cursor-pointer'
                : 'bg-[#E5E9EF] text-[#8B95A1] cursor-not-allowed'
            }`}
          >
            Save changes
          </button>
        </div>
      </form>

      {/* Dealer Session */}
      <section
        aria-labelledby="settings-session-heading"
        className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5E9EF] bg-white px-6 py-5"
      >
        <div>
          <h2
            id="settings-session-heading"
            className="font-display text-[15px] font-semibold text-[#14171A]"
          >
            Dealer session
          </h2>
          <p className="mt-0.5 text-xs text-[#5C6670]">
            Sign out and return to the KarobarDesk Admin Login screen.
          </p>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 text-xs font-semibold text-[#B91C1C] transition-colors hover:bg-[#FEE2E2] whitespace-nowrap cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </section>
    </div>
  );
}
