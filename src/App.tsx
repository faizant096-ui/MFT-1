import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { MotionConfig } from 'motion/react';
import { AuthCard } from './components/AuthCard';
import { CheckoutPage } from './components/CheckoutPage';
import { HomePage } from './components/HomePage';
import { InfoModal, ModalKind } from './components/InfoModal';
import { TopBar } from './components/TopBar';
import { WatchShowcase } from './components/WatchShowcase';
import { DealerWorkspace } from './dashboard/DealerWorkspace';
import { Locale, TRANSLATIONS } from './i18n/translations';
import { supabase } from './lib/supabase';
import {
  AuthSession,
  clearRememberedEmail,
  loadRememberedEmail,
  saveRememberedEmail,
} from './utils/authStorage';

type PublicView = 'home' | 'checkout' | 'auth';

export default function App() {
  const [rememberedInitial] = useState<string | null>(() => loadRememberedEmail());
  const [publicView, setPublicView] = useState<PublicView>('home');
  const [locale, setLocale] = useState<Locale>('en');
  const [activeModal, setActiveModal] = useState<ModalKind>(null);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [savedEmail, setSavedEmail] = useState<string>(rememberedInitial ?? '');
  const [savedRememberMe, setSavedRememberMe] = useState<boolean>(Boolean(rememberedInitial));
  const [checkoutNotice, setCheckoutNotice] = useState<string | null>(null);

  const copy = TRANSLATIONS[locale];

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    function buildSession(user: {
      id: string;
      email?: string;
      user_metadata?: Record<string, unknown>;
    }): AuthSession {
      const formattedTime = new Intl.DateTimeFormat(locale, {
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date());
      const fullName =
        typeof user.user_metadata?.full_name === 'string'
          ? user.user_metadata.full_name
          : undefined;
      const companyName =
        typeof user.user_metadata?.company_name === 'string'
          ? user.user_metadata.company_name
          : undefined;
      return {
        userId: user.id,
        email: user.email ?? '',
        signedInAt: formattedTime,
        remembered: true,
        fullName,
        companyName,
      };
    }

    void supabase.auth.getSession().then(({ data }) => {
      if (!active || !data.session?.user) return;
      setSession(buildSession(data.session.user));
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      if (nextSession?.user) {
        setSession(buildSession(nextSession.user));
      } else {
        setSession(null);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [locale]);

  function handleSignIn({
    userId,
    email,
    rememberMe,
    fullName,
    companyName,
  }: {
    userId?: string;
    email: string;
    rememberMe: boolean;
    fullName?: string;
    companyName?: string;
  }) {
    if (rememberMe) {
      saveRememberedEmail(email);
      setSavedEmail(email);
      setSavedRememberMe(true);
    } else {
      clearRememberedEmail();
      setSavedEmail('');
      setSavedRememberMe(false);
    }

    const formattedTime = new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());

    setCheckoutNotice(null);
    setSession({
      userId,
      email,
      signedInAt: formattedTime,
      remembered: rememberMe,
      fullName,
      companyName,
    });
  }

  function handleOpenAuth() {
    setCheckoutNotice(null);
    setPublicView('auth');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleOpenCheckout() {
    setPublicView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSubscribeSuccess({
    email,
    planName,
  }: {
    email: string;
    planName: string;
    currency: 'PKR' | 'EUR';
  }) {
    if (email) {
      setSavedEmail(email);
    }
    setCheckoutNotice(
      `${planName} subscription details confirmed. Sign in or create your account below to access your workspace.`,
    );
    setFormKey((prev) => prev + 1);
    setPublicView('auth');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSignOut() {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setCheckoutNotice(null);
    setPublicView('auth');
    setFormKey((prev) => prev + 1);
  }

  return (
    <MotionConfig reducedMotion="user">
      {session ? (
        <DealerWorkspace
          session={session}
          onSignOut={handleSignOut}
          onOpenHelp={() => setActiveModal('help')}
        />
      ) : publicView === 'home' ? (
        <HomePage
          onStartFree={handleOpenAuth}
          onGetStarted={handleOpenCheckout}
          onSignIn={handleOpenAuth}
          onOpenHelp={() => setActiveModal('help')}
          onOpenPrivacy={() => setActiveModal('privacy')}
        />
      ) : publicView === 'checkout' ? (
        <CheckoutPage
          initialEmail={savedEmail}
          onBack={() => {
            setPublicView('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onSubscribeSuccess={handleSubscribeSuccess}
          onOpenPrivacy={() => setActiveModal('privacy')}
        />
      ) : (
        <div className="flex min-h-screen flex-col bg-white text-[#14171A]">
          <TopBar
            locale={locale}
            copy={copy.topBar}
            onLocaleChange={setLocale}
            onOpenHelp={() => setActiveModal('help')}
            onGoHome={() => {
              setCheckoutNotice(null);
              setPublicView('home');
            }}
          />

          <main className="mx-auto flex w-full max-w-[1440px] flex-1 items-center px-6 py-10 sm:px-10 lg:px-16 lg:py-12">
            <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
              <section
                aria-label="Featured Timepiece"
                className="hidden items-center justify-center md:flex lg:col-span-6 lg:justify-center"
              >
                <WatchShowcase />
              </section>

              <section
                aria-label="Administrator Authentication"
                className="flex flex-col items-center justify-center gap-4 lg:col-span-6 lg:justify-center"
              >
                {checkoutNotice && (
                  <div
                    role="status"
                    className="flex w-full max-w-[440px] items-start gap-2.5 rounded-xl border border-[#CDE7E6] bg-[#E7F4F2] px-4 py-3 text-xs leading-relaxed font-medium text-[#044F4F]"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#067373]"
                      aria-hidden="true"
                    />
                    <span>{checkoutNotice}</span>
                  </div>
                )}

                <AuthCard
                  key={formKey}
                  copy={copy}
                  initialEmail={savedEmail}
                  initialRememberMe={savedRememberMe}
                  onSignIn={handleSignIn}
                  onOpenHelp={() => setActiveModal('help')}
                  onOpenPrivacy={() => setActiveModal('privacy')}
                />
              </section>
            </div>
          </main>
        </div>
      )}

      <InfoModal
        kind={activeModal}
        copy={copy.modals}
        onClose={() => setActiveModal(null)}
      />
    </MotionConfig>
  );
}
