import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Package,
  User,
  UserPlus,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { TranslationCopy } from '../i18n/translations';
import { supabase } from '../lib/supabase';
import { isValidEmail } from '../utils/authStorage';

type CardView = 'login' | 'signup' | 'forgot-password' | 'reset-sent';

interface AuthCardProps {
  copy: TranslationCopy;
  initialEmail: string;
  initialRememberMe: boolean;
  onSignIn: (payload: {
    userId?: string;
    email: string;
    rememberMe: boolean;
    fullName?: string;
    companyName?: string;
  }) => void;
  onOpenHelp: () => void;
  onOpenPrivacy: () => void;
}

interface FieldErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

const CARD_TRANSITION = {
  duration: 0.18,
  ease: [0.16, 1, 0.3, 1] as const,
};

export function AuthCard({
  copy,
  initialEmail,
  initialRememberMe,
  onSignIn,
  onOpenHelp,
  onOpenPrivacy,
}: AuthCardProps) {
  const [view, setView] = useState<CardView>('login');
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(initialRememberMe);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [authError, setAuthError] = useState<string | null>(null);
  const [authInfo, setAuthInfo] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState(initialEmail);
  const [recoveryError, setRecoveryError] = useState<string | null>(null);
  const [resentNotice, setResentNotice] = useState(false);

  function validateLoginFields(): boolean {
    const nextErrors: FieldErrors = {};

    if (!email.trim()) {
      nextErrors.email = copy.login.errors.emailRequired;
    } else if (!isValidEmail(email)) {
      nextErrors.email = copy.login.errors.emailInvalid;
    }

    if (!password) {
      nextErrors.password = copy.login.errors.passwordRequired;
    } else if (password.length < 6) {
      nextErrors.password = copy.login.errors.passwordTooShort;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleLoginSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    setAuthError(null);
    setAuthInfo(null);
    if (!validateLoginFields()) return;

    const trimmedEmail = email.trim();
    setIsSubmitting(true);

    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });
      setIsSubmitting(false);
      if (error) {
        setAuthError(error.message);
        return;
      }
      const meta = data.user?.user_metadata as
        | { full_name?: string; company_name?: string }
        | undefined;
      onSignIn({
        userId: data.user?.id,
        email: data.user?.email ?? trimmedEmail,
        rememberMe,
        fullName: meta?.full_name,
        companyName: meta?.company_name,
      });
      return;
    }

    window.setTimeout(() => {
      setIsSubmitting(false);
      onSignIn({ email: trimmedEmail, rememberMe });
    }, 450);
  }

  function validateSignUpFields(): boolean {
    const nextErrors: FieldErrors = {};

    if (!fullName.trim()) {
      nextErrors.fullName = copy.signup.errors.nameRequired;
    }

    if (!email.trim()) {
      nextErrors.email = copy.login.errors.emailRequired;
    } else if (!isValidEmail(email)) {
      nextErrors.email = copy.login.errors.emailInvalid;
    }

    if (!password) {
      nextErrors.password = copy.login.errors.passwordRequired;
    } else if (password.length < 6) {
      nextErrors.password = copy.login.errors.passwordTooShort;
    }

    if (confirmPassword !== password) {
      nextErrors.confirmPassword = copy.signup.errors.passwordMismatch;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSignUpSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    setAuthError(null);
    setAuthInfo(null);
    if (!validateSignUpFields()) return;

    const trimmedEmail = email.trim();
    const trimmedName = fullName.trim();
    const trimmedCompany = businessName.trim() || undefined;
    setIsSubmitting(true);

    if (supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: {
            full_name: trimmedName,
            company_name: trimmedCompany ?? '',
          },
        },
      });
      setIsSubmitting(false);
      if (error) {
        setAuthError(error.message);
        return;
      }
      if (!data.session) {
        setAuthInfo('Account created. Check your inbox to confirm your email, then sign in.');
        setView('login');
        return;
      }
      onSignIn({
        userId: data.user?.id,
        email: data.user?.email ?? trimmedEmail,
        rememberMe: true,
        fullName: trimmedName,
        companyName: trimmedCompany,
      });
      return;
    }

    window.setTimeout(() => {
      setIsSubmitting(false);
      onSignIn({
        email: trimmedEmail,
        rememberMe: true,
        fullName: trimmedName,
        companyName: trimmedCompany,
      });
    }, 450);
  }

  function handleOpenSignUp() {
    setErrors({});
    setAuthError(null);
    setAuthInfo(null);
    setConfirmPassword('');
    setView('signup');
  }

  function handleOpenRecovery() {
    setRecoveryEmail(email.trim());
    setRecoveryError(null);
    setAuthError(null);
    setAuthInfo(null);
    setResentNotice(false);
    setView('forgot-password');
  }

  async function handleRecoverySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    if (!recoveryEmail.trim()) {
      setRecoveryError(copy.login.errors.emailRequired);
      return;
    }
    if (!isValidEmail(recoveryEmail)) {
      setRecoveryError(copy.login.errors.emailInvalid);
      return;
    }

    const trimmedEmail = recoveryEmail.trim();
    setRecoveryError(null);
    setIsSubmitting(true);

    if (supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo: window.location.origin,
      });
      setIsSubmitting(false);
      if (error) {
        setRecoveryError(error.message);
        return;
      }
      setEmail(trimmedEmail);
      setView('reset-sent');
      return;
    }

    window.setTimeout(() => {
      setIsSubmitting(false);
      setEmail(trimmedEmail);
      setView('reset-sent');
    }, 450);
  }

  async function handleResendLink() {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setResentNotice(false);

    if (supabase && recoveryEmail.trim()) {
      await supabase.auth.resetPasswordForEmail(recoveryEmail.trim(), {
        redirectTo: window.location.origin,
      });
      setIsSubmitting(false);
      setResentNotice(true);
      return;
    }

    window.setTimeout(() => {
      setIsSubmitting(false);
      setResentNotice(true);
    }, 350);
  }

  function handleBackToLogin() {
    setErrors({});
    setAuthError(null);
    setRecoveryError(null);
    setResentNotice(false);
    setView('login');
  }

  return (
    <div className="w-full max-w-[440px] overflow-hidden rounded-2xl border border-[#EEE5C2] bg-[#FEF6D8] shadow-[0_20px_42px_-16px_rgba(116,98,48,0.16),0_4px_12px_-2px_rgba(20,23,26,0.06)]">
      <div className="px-7 pt-9 pb-7 sm:px-9 sm:pt-10 sm:pb-8">
        <AnimatePresence mode="wait" initial={false}>
          {view === 'login' && (
            <motion.div
              key="login"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={CARD_TRANSITION}
            >
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E1F0EC]">
                <Package className="h-7 w-7 text-[#067373]" strokeWidth={1.8} aria-hidden="true" />
              </div>

              <h1 className="text-center font-display text-[26px] leading-tight font-bold tracking-[-0.02em] text-[#14171A]">
                {copy.login.title}
              </h1>
              <p className="mx-auto mt-2.5 max-w-[300px] text-center text-sm leading-relaxed text-[#3D4650]">
                {copy.login.subtitle}
              </p>

              <form onSubmit={handleLoginSubmit} noValidate className="mt-7 space-y-5">
                {authError && (
                  <p
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-[#F5C2C7] bg-[#FFF5F5] px-3 py-2.5 text-xs font-medium text-[#B91C1C]"
                  >
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{authError}</span>
                  </p>
                )}
                {authInfo && (
                  <p
                    role="status"
                    className="flex items-start gap-2 rounded-lg border border-[#CDE7E6] bg-[#E7F4F2] px-3 py-2.5 text-xs font-medium text-[#044F4F]"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#067373]" aria-hidden="true" />
                    <span>{authInfo}</span>
                  </p>
                )}
                <div>
                  <label
                    htmlFor="admin-email"
                    className="mb-1.5 block text-sm font-semibold text-[#14171A]"
                  >
                    {copy.login.emailLabel}
                  </label>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute top-1/2 left-3.5 h-[18px] w-[18px] -translate-y-1/2 text-[#8592A3]"
                      aria-hidden="true"
                    />
                    <input
                      id="admin-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) {
                          setErrors((prev) => ({ ...prev, email: undefined }));
                        }
                      }}
                      placeholder={copy.login.emailPlaceholder}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'admin-email-error' : undefined}
                      className={`h-11 w-full rounded-lg border pr-3.5 pl-10 text-[15px] text-[#14171A] placeholder:text-[#7A8796] transition-colors duration-150 focus:outline-none ${
                        errors.email
                          ? 'border-[#C53030] bg-[#FFF5F5] focus:ring-2 focus:ring-[#C53030]/20'
                          : 'border-[#DCE4EE] bg-[#EBF0F6] focus:border-[#067373] focus:bg-white focus:ring-2 focus:ring-[#067373]/20'
                      }`}
                    />
                  </div>
                  {errors.email && (
                    <p
                      id="admin-email-error"
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B91C1C]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label
                      htmlFor="admin-password"
                      className="text-sm font-semibold text-[#14171A]"
                    >
                      {copy.login.passwordLabel}
                    </label>
                    <button
                      type="button"
                      onClick={handleOpenRecovery}
                      className="rounded px-1 py-0.5 text-sm font-medium text-[#067373] transition-colors duration-150 hover:text-[#044F4F] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {copy.login.forgotPassword}
                    </button>
                  </div>
                  <div className="relative">
                    <Lock
                      className="pointer-events-none absolute top-1/2 left-3.5 h-[18px] w-[18px] -translate-y-1/2 text-[#8592A3]"
                      aria-hidden="true"
                    />
                    <input
                      id="admin-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errors.password) {
                          setErrors((prev) => ({ ...prev, password: undefined }));
                        }
                      }}
                      placeholder={copy.login.passwordPlaceholder}
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby={errors.password ? 'admin-password-error' : undefined}
                      className={`h-11 w-full rounded-lg border pr-11 pl-10 text-[15px] text-[#14171A] placeholder:text-[#7A8796] transition-colors duration-150 focus:outline-none ${
                        errors.password
                          ? 'border-[#C53030] bg-[#FFF5F5] focus:ring-2 focus:ring-[#C53030]/20'
                          : 'border-[#DCE4EE] bg-[#EBF0F6] focus:border-[#067373] focus:bg-white focus:ring-2 focus:ring-[#067373]/20'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? copy.login.hidePassword : copy.login.showPassword}
                      aria-pressed={showPassword}
                      className="absolute top-1/2 right-1 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-[#647181] transition-colors duration-150 hover:text-[#14171A] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#067373] cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
                      ) : (
                        <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p
                      id="admin-password-error"
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B91C1C]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.password}</span>
                    </p>
                  )}
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#067373] px-6 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-[#055E5E] active:bg-[#044F4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] disabled:cursor-not-allowed disabled:opacity-75 whitespace-nowrap cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>{copy.login.signingIn}</span>
                      </>
                    ) : (
                      <span>{copy.login.signIn}</span>
                    )}
                  </button>
                </div>

                <label className="flex min-h-[40px] w-fit items-center gap-2.5 select-none cursor-pointer">
                  <span className="relative flex h-[18px] w-[18px] items-center justify-center">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="peer sr-only"
                    />
                    <span className="flex h-[18px] w-[18px] items-center justify-center rounded-[4px] border border-[#C6CFD9] bg-white transition-colors duration-150 peer-checked:border-[#067373] peer-checked:bg-[#067373] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#067373]">
                      {rememberMe && (
                        <Check className="h-3 w-3 text-white" strokeWidth={3} aria-hidden="true" />
                      )}
                    </span>
                  </span>
                  <span className="text-sm font-medium text-[#14171A] tabular-nums">
                    {copy.login.rememberMe}
                  </span>
                </label>

                <div className="border-t border-[#EBE3C6] pt-4 text-center text-sm text-[#3D4650]">
                  <span>{copy.login.noAccountPrompt} </span>
                  <button
                    type="button"
                    onClick={handleOpenSignUp}
                    className="font-semibold text-[#067373] transition-colors hover:text-[#044F4F] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] cursor-pointer"
                  >
                    {copy.login.signUpLink}
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {view === 'signup' && (
            <motion.div
              key="signup"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={CARD_TRANSITION}
            >
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E1F0EC]">
                <UserPlus className="h-7 w-7 text-[#067373]" strokeWidth={1.8} aria-hidden="true" />
              </div>

              <h1 className="text-center font-display text-[26px] leading-tight font-bold tracking-[-0.02em] text-[#14171A]">
                {copy.signup.title}
              </h1>
              <p className="mx-auto mt-2 max-w-[310px] text-center text-sm leading-relaxed text-[#3D4650]">
                {copy.signup.subtitle}
              </p>

              <form onSubmit={handleSignUpSubmit} noValidate className="mt-6 space-y-4">
                {authError && (
                  <p
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-[#F5C2C7] bg-[#FFF5F5] px-3 py-2.5 text-xs font-medium text-[#B91C1C]"
                  >
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{authError}</span>
                  </p>
                )}
                <div>
                  <label
                    htmlFor="signup-name"
                    className="mb-1.5 block text-sm font-semibold text-[#14171A]"
                  >
                    {copy.signup.fullNameLabel}
                  </label>
                  <div className="relative">
                    <User
                      className="pointer-events-none absolute top-1/2 left-3.5 h-[18px] w-[18px] -translate-y-1/2 text-[#8592A3]"
                      aria-hidden="true"
                    />
                    <input
                      id="signup-name"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (errors.fullName) {
                          setErrors((prev) => ({ ...prev, fullName: undefined }));
                        }
                      }}
                      placeholder={copy.signup.fullNamePlaceholder}
                      aria-invalid={Boolean(errors.fullName)}
                      className={`h-11 w-full rounded-lg border pr-3.5 pl-10 text-[15px] text-[#14171A] placeholder:text-[#7A8796] transition-colors duration-150 focus:outline-none ${
                        errors.fullName
                          ? 'border-[#C53030] bg-[#FFF5F5] focus:ring-2 focus:ring-[#C53030]/20'
                          : 'border-[#DCE4EE] bg-[#EBF0F6] focus:border-[#067373] focus:bg-white focus:ring-2 focus:ring-[#067373]/20'
                      }`}
                    />
                  </div>
                  {errors.fullName && (
                    <p
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B91C1C]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.fullName}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="signup-business"
                    className="mb-1.5 block text-sm font-semibold text-[#14171A]"
                  >
                    {copy.signup.businessNameLabel}
                  </label>
                  <div className="relative">
                    <Building2
                      className="pointer-events-none absolute top-1/2 left-3.5 h-[18px] w-[18px] -translate-y-1/2 text-[#8592A3]"
                      aria-hidden="true"
                    />
                    <input
                      id="signup-business"
                      name="businessName"
                      type="text"
                      autoComplete="organization"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder={copy.signup.businessNamePlaceholder}
                      className="h-11 w-full rounded-lg border border-[#DCE4EE] bg-[#EBF0F6] pr-3.5 pl-10 text-[15px] text-[#14171A] placeholder:text-[#7A8796] transition-colors duration-150 focus:border-[#067373] focus:bg-white focus:ring-2 focus:ring-[#067373]/20 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="signup-email"
                    className="mb-1.5 block text-sm font-semibold text-[#14171A]"
                  >
                    {copy.login.emailLabel}
                  </label>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute top-1/2 left-3.5 h-[18px] w-[18px] -translate-y-1/2 text-[#8592A3]"
                      aria-hidden="true"
                    />
                    <input
                      id="signup-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) {
                          setErrors((prev) => ({ ...prev, email: undefined }));
                        }
                      }}
                      placeholder={copy.login.emailPlaceholder}
                      aria-invalid={Boolean(errors.email)}
                      className={`h-11 w-full rounded-lg border pr-3.5 pl-10 text-[15px] text-[#14171A] placeholder:text-[#7A8796] transition-colors duration-150 focus:outline-none ${
                        errors.email
                          ? 'border-[#C53030] bg-[#FFF5F5] focus:ring-2 focus:ring-[#C53030]/20'
                          : 'border-[#DCE4EE] bg-[#EBF0F6] focus:border-[#067373] focus:bg-white focus:ring-2 focus:ring-[#067373]/20'
                      }`}
                    />
                  </div>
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

                <div>
                  <label
                    htmlFor="signup-password"
                    className="mb-1.5 block text-sm font-semibold text-[#14171A]"
                  >
                    {copy.login.passwordLabel}
                  </label>
                  <div className="relative">
                    <Lock
                      className="pointer-events-none absolute top-1/2 left-3.5 h-[18px] w-[18px] -translate-y-1/2 text-[#8592A3]"
                      aria-hidden="true"
                    />
                    <input
                      id="signup-password"
                      name="newPassword"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errors.password) {
                          setErrors((prev) => ({ ...prev, password: undefined }));
                        }
                      }}
                      placeholder={copy.login.passwordPlaceholder}
                      aria-invalid={Boolean(errors.password)}
                      className={`h-11 w-full rounded-lg border pr-11 pl-10 text-[15px] text-[#14171A] placeholder:text-[#7A8796] transition-colors duration-150 focus:outline-none ${
                        errors.password
                          ? 'border-[#C53030] bg-[#FFF5F5] focus:ring-2 focus:ring-[#C53030]/20'
                          : 'border-[#DCE4EE] bg-[#EBF0F6] focus:border-[#067373] focus:bg-white focus:ring-2 focus:ring-[#067373]/20'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? copy.login.hidePassword : copy.login.showPassword}
                      aria-pressed={showPassword}
                      className="absolute top-1/2 right-1 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-[#647181] transition-colors duration-150 hover:text-[#14171A] cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
                      ) : (
                        <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B91C1C]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.password}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="signup-confirm-password"
                    className="mb-1.5 block text-sm font-semibold text-[#14171A]"
                  >
                    {copy.signup.confirmPasswordLabel}
                  </label>
                  <div className="relative">
                    <Lock
                      className="pointer-events-none absolute top-1/2 left-3.5 h-[18px] w-[18px] -translate-y-1/2 text-[#8592A3]"
                      aria-hidden="true"
                    />
                    <input
                      id="signup-confirm-password"
                      name="confirmPassword"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (errors.confirmPassword) {
                          setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                        }
                      }}
                      placeholder={copy.signup.confirmPasswordPlaceholder}
                      aria-invalid={Boolean(errors.confirmPassword)}
                      className={`h-11 w-full rounded-lg border pr-3.5 pl-10 text-[15px] text-[#14171A] placeholder:text-[#7A8796] transition-colors duration-150 focus:outline-none ${
                        errors.confirmPassword
                          ? 'border-[#C53030] bg-[#FFF5F5] focus:ring-2 focus:ring-[#C53030]/20'
                          : 'border-[#DCE4EE] bg-[#EBF0F6] focus:border-[#067373] focus:bg-white focus:ring-2 focus:ring-[#067373]/20'
                      }`}
                    />
                  </div>
                  {errors.confirmPassword && (
                    <p
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B91C1C]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.confirmPassword}</span>
                    </p>
                  )}
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#067373] px-6 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-[#055E5E] active:bg-[#044F4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] disabled:cursor-not-allowed disabled:opacity-75 whitespace-nowrap cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>{copy.signup.creatingAccount}</span>
                      </>
                    ) : (
                      <span>{copy.signup.createAccount}</span>
                    )}
                  </button>
                </div>

                <div className="border-t border-[#EBE3C6] pt-4 text-center text-sm text-[#3D4650]">
                  <span>{copy.signup.haveAccountPrompt} </span>
                  <button
                    type="button"
                    onClick={handleBackToLogin}
                    className="font-semibold text-[#067373] transition-colors hover:text-[#044F4F] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] cursor-pointer"
                  >
                    {copy.signup.signInLink}
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {view === 'forgot-password' && (
            <motion.div
              key="forgot-password"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={CARD_TRANSITION}
            >
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E1F0EC]">
                <Mail className="h-7 w-7 text-[#067373]" strokeWidth={1.8} aria-hidden="true" />
              </div>

              <h1 className="text-center font-display text-[26px] leading-tight font-bold tracking-[-0.02em] text-[#14171A]">
                {copy.recovery.title}
              </h1>
              <p className="mx-auto mt-2.5 max-w-[310px] text-center text-sm leading-relaxed text-[#3D4650]">
                {copy.recovery.subtitle}
              </p>

              <form onSubmit={handleRecoverySubmit} noValidate className="mt-7 space-y-5">
                <div>
                  <label
                    htmlFor="recovery-email"
                    className="mb-1.5 block text-sm font-semibold text-[#14171A]"
                  >
                    {copy.recovery.emailLabel}
                  </label>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute top-1/2 left-3.5 h-[18px] w-[18px] -translate-y-1/2 text-[#8592A3]"
                      aria-hidden="true"
                    />
                    <input
                      id="recovery-email"
                      name="recoveryEmail"
                      type="email"
                      autoComplete="email"
                      value={recoveryEmail}
                      onChange={(e) => {
                        setRecoveryEmail(e.target.value);
                        if (recoveryError) setRecoveryError(null);
                      }}
                      placeholder={copy.login.emailPlaceholder}
                      aria-invalid={Boolean(recoveryError)}
                      aria-describedby={recoveryError ? 'recovery-email-error' : undefined}
                      className={`h-11 w-full rounded-lg border pr-3.5 pl-10 text-[15px] text-[#14171A] placeholder:text-[#7A8796] transition-colors duration-150 focus:outline-none ${
                        recoveryError
                          ? 'border-[#C53030] bg-[#FFF5F5] focus:ring-2 focus:ring-[#C53030]/20'
                          : 'border-[#DCE4EE] bg-[#EBF0F6] focus:border-[#067373] focus:bg-white focus:ring-2 focus:ring-[#067373]/20'
                      }`}
                    />
                  </div>
                  {recoveryError && (
                    <p
                      id="recovery-email-error"
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B91C1C]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{recoveryError}</span>
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#067373] px-6 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-[#055E5E] active:bg-[#044F4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] disabled:cursor-not-allowed disabled:opacity-75 whitespace-nowrap cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>{copy.recovery.submitting}</span>
                    </>
                  ) : (
                    <span>{copy.recovery.submit}</span>
                  )}
                </button>

                <div className="flex justify-center pt-1">
                  <button
                    type="button"
                    onClick={handleBackToLogin}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-[#067373] transition-colors duration-150 hover:text-[#044F4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] whitespace-nowrap cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>{copy.recovery.backToLogin}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {view === 'reset-sent' && (
            <motion.div
              key="reset-sent"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={CARD_TRANSITION}
              className="text-center"
            >
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E1F0EC]">
                <CheckCircle2
                  className="h-7 w-7 text-[#067373]"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </div>

              <h1 className="font-display text-[26px] leading-tight font-bold tracking-[-0.02em] text-[#14171A]">
                {copy.recovery.sentTitle}
              </h1>
              <p className="mx-auto mt-3 max-w-[320px] text-sm leading-relaxed text-[#3D4650]">
                {copy.recovery.sentPrefix}{' '}
                <span className="font-semibold text-[#14171A] break-all">{recoveryEmail}</span>.{' '}
                {copy.recovery.sentSuffix}
              </p>

              {resentNotice && (
                <p
                  role="status"
                  className="mt-4 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#067373]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{copy.recovery.resentConfirmation}</span>
                </p>
              )}

              <div className="mt-7 space-y-3">
                <button
                  type="button"
                  onClick={handleBackToLogin}
                  className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[#067373] px-6 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-[#055E5E] active:bg-[#044F4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] whitespace-nowrap cursor-pointer"
                >
                  {copy.recovery.backToLogin}
                </button>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleResendLink}
                  className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-full px-4 text-sm font-medium text-[#067373] transition-colors duration-150 hover:bg-[#E1F0EC]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] disabled:opacity-60 whitespace-nowrap cursor-pointer"
                >
                  {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                  <span>{copy.recovery.resend}</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-center gap-2.5 border-t border-[#EBE3C6] bg-[#F9F9F7] px-6 py-4 text-sm text-[#5C6670]">
        <button
          type="button"
          onClick={onOpenHelp}
          className="rounded px-1.5 py-1 transition-colors duration-150 hover:text-[#14171A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] whitespace-nowrap cursor-pointer"
        >
          {copy.footer.helpCenter}
        </button>
        <span aria-hidden="true" className="text-[#9AA4B0]">
          ·
        </span>
        <button
          type="button"
          onClick={onOpenPrivacy}
          className="rounded px-1.5 py-1 transition-colors duration-150 hover:text-[#14171A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] whitespace-nowrap cursor-pointer"
        >
          {copy.footer.privacyPolicy}
        </button>
      </div>
    </div>
  );
}
