import { FormEvent, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  ChevronRight,
  DollarSign,
  FileText,
  LayoutGrid,
  Mail,
  Menu,
  Package,
  PanelLeft,
  Plus,
  Radio,
  RefreshCw,
  Send,
  Users,
  X,
} from 'lucide-react';
import { BrandMark } from './BrandMark';

interface HomePageProps {
  onStartFree: () => void;
  onGetStarted: () => void;
  onSignIn: () => void;
  onOpenHelp: () => void;
  onOpenPrivacy: () => void;
}

interface BlogArticle {
  id: string;
  category: string;
  date: string;
  readTime: string;
  title: string;
  excerpt: string;
  paragraphs: string[];
}

const BLOG_ARTICLES: BlogArticle[] = [
  {
    id: 'margin-scheme-invoicing',
    category: 'Accounting',
    date: 'Nov 2026',
    readTime: '5 min read',
    title: 'How to keep VAT margin scheme books clean across trade-ins and wire sales',
    excerpt:
      'A practical breakdown of purchase cost tracking, refurbishment expenses, and why locking your operating currency protects quarterly audits.',
    paragraphs: [
      'Pre-owned watch dealers rarely buy and sell in straight lines. A single transaction often involves a client trade-in, a watchmaker polish, a new strap, and a wire transfer split across two days.',
      'Recording purchase cost alongside each sequential stock number ensures every invoice calculates exact net margin automatically—without hunting through old spreadsheets before VAT filing.',
      'In KarobarDesk, your cost ledger stays hidden in Store Mode while seated with clients, yet feeds directly into realized profit and margin trend lines the moment a sale is logged.',
    ],
  },
  {
    id: 'intake-checklist-standard',
    category: 'Operations',
    date: 'Oct 2026',
    readTime: '4 min read',
    title: 'The three-step intake checklist that prevents costly post-sale returns',
    excerpt:
      'Standardizing photo targets, movement amplitude checks, and box-and-papers verification before any watch goes live.',
    paragraphs: [
      'Most marketplace disputes happen before a watch is ever listed: a missing link, an unrecorded hairline mark on the lug, or a warranty card mismatch.',
      'Treating intake as a repeatable gate—photo target set, intake checked, and service assessed—lets every member of your shop know at a glance whether a piece is ready to publish or belongs in Drafts.',
      'Draft listings let you start logging a piece as soon as it arrives on the desk and finish pricing once your watchmaker signs off on timekeeping.',
    ],
  },
  {
    id: 'showroom-photography-guide',
    category: 'Sales',
    date: 'Oct 2026',
    readTime: '6 min read',
    title: 'Dial-first photography and consistent specs for faster collector inquiries',
    excerpt:
      'Why lighting consistency, clear reference numbers, and honest condition grading convert browsing collectors into serious buyers.',
    paragraphs: [
      'High-value buyers compare five listings of the same reference side by side. Clear, evenly lit macro photos of the dial, bezel, clasp, and full set immediately reduce back-and-forth questions.',
      'Keeping one canonical gallery per stock number ensures your cover photo matches across your showroom catalog, stock labels, and external channels.',
    ],
  },
];

export function HomePage({
  onStartFree,
  onGetStarted,
  onSignIn,
  onOpenHelp,
  onOpenPrivacy,
}: HomePageProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeArticle, setActiveArticle] = useState<BlogArticle | null>(null);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactError, setContactError] = useState<string | null>(null);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [cookieDismissed, setCookieDismissed] = useState(false);
  const [cookieCustomOpen, setCookieCustomOpen] = useState(false);
  const [analyticsCookies, setAnalyticsCookies] = useState(true);

  function scrollToSection(id: string) {
    setMobileNavOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleContactSubmit(e: FormEvent) {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      setContactError('Please fill in your name, email address, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setContactError('Please enter a valid email address.');
      return;
    }
    setContactError(null);
    setContactSubmitted(true);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  }

  const navItems = [
    { label: 'About us', sectionId: 'about' },
    { label: 'Contact us', sectionId: 'contact' },
    { label: 'Blog', sectionId: 'blog' },
    { label: 'Pricing', sectionId: 'pricing' },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFBFB] text-[#14171A]">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 w-full border-b border-[#EAECEF] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-8 px-5 sm:px-8 lg:px-10">
          {/* Zone 1: Brand Lockup */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center">
              <BrandMark className="h-7 w-7" />
            </span>
            <span className="font-display text-[17px] font-bold tracking-[-0.02em] text-[#14171A] whitespace-nowrap">
              KarobarDesk
            </span>
          </button>

          {/* Zone 2: Exactly 4 Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-8 text-[14px] font-medium text-[#525D68] md:flex"
          >
            {navItems.map((item) => (
              <button
                key={item.sectionId}
                type="button"
                onClick={() => scrollToSection(item.sectionId)}
                className="transition-colors hover:text-[#14171A] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Sign In + Primary CTA */}
          <div className="hidden items-center gap-4 md:flex shrink-0">
            <button
              type="button"
              onClick={onSignIn}
              className="px-2 py-1.5 text-[13.5px] font-medium text-[#525D68] transition-colors hover:text-[#14171A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={onStartFree}
              className="inline-flex h-9 items-center justify-center rounded-lg bg-[#067373] px-4 text-[13.5px] font-semibold text-white transition-colors duration-150 hover:bg-[#055E5E] active:bg-[#044F4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start with Free
            </button>
          </div>

          {/* Mobile Menu Trigger */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={onStartFree}
              className="inline-flex h-9 items-center justify-center rounded-lg bg-[#067373] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#055E5E] active:bg-[#044F4F] whitespace-nowrap cursor-pointer"
            >
              Start with Free
            </button>
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#374151] hover:bg-[#F3F5F7] cursor-pointer"
            >
              {mobileNavOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="border-t border-[#EAECEF] bg-white px-5 py-4 md:hidden">
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <button
                  key={item.sectionId}
                  type="button"
                  onClick={() => scrollToSection(item.sectionId)}
                  className="rounded-lg px-3 py-2 text-left text-sm font-medium text-[#374151] hover:bg-[#F5F7FA] cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
              <div className="mt-2 border-t border-[#EAECEF] pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    onSignIn();
                  }}
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-center text-sm font-medium text-[#14171A] hover:bg-[#F8FAFC] cursor-pointer"
                >
                  Sign in
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {/* Hero Section */}
        <section className="mx-auto max-w-[1320px] px-5 pt-14 pb-20 sm:px-8 lg:px-10 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Left Copy & Conversion Column */}
            <div className="lg:col-span-6">
              <h1 className="font-display text-[clamp(2.35rem,4.1vw,3.5rem)] leading-[1.08] font-bold tracking-[-0.03em] text-[#14171A] [text-wrap:balance]">
                Watch dealer software,{' '}
                <span className="text-[#067373]">built by a dealer for his own shop</span>
              </h1>

              <p className="mt-5 max-w-[500px] text-[17px] leading-[1.6] text-[#5C6670]">
                Stock, costs, margin scheme invoices and listings on Chrono24, eBay, Shopify and
                WooCommerce.
              </p>

              {/* CTA Row */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onStartFree}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#067373] px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#055E5E] active:bg-[#044F4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Start with Free</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('pricing')}
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white px-5 text-sm font-medium text-[#14171A] transition-colors duration-150 hover:border-[#CBD5E1] hover:bg-[#F8FAFC] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  See pricing
                </button>
              </div>
            </div>

            {/* Right Column: Live KarobarDesk Dashboard Preview Frame */}
            <div className="lg:col-span-6">
              <div
                aria-label="KarobarDesk Dealer Dashboard Preview"
                className="overflow-hidden rounded-2xl border border-[#E5E9EF] bg-white shadow-[0_26px_64px_-22px_rgba(20,23,26,0.18),0_4px_14px_-4px_rgba(20,23,26,0.06)]"
              >
                {/* Preview Top Bar */}
                <div className="flex items-center justify-between border-b border-[#EAECEF] px-4 py-2.5">
                  <div className="flex items-center gap-2 text-[11px] text-[#6B7280]">
                    <PanelLeft className="h-3.5 w-3.5 text-[#8B95A1]" aria-hidden="true" />
                    <span>Dealer</span>
                    <ChevronRight className="h-3 w-3 text-[#CBD5E1]" aria-hidden="true" />
                    <span className="font-semibold text-[#14171A]">Dashboard</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Bell className="h-3.5 w-3.5 text-[#525D68]" aria-hidden="true" />
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#067373] font-display text-[10px] font-bold text-white">
                      FT
                    </span>
                  </div>
                </div>

                {/* Preview Body */}
                <div className="p-4 sm:p-5">
                  {/* Preview Greeting Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E7F4F2] text-[#067373]">
                        <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="font-display text-[14px] font-bold text-[#14171A]">
                          Good afternoon, Faizan
                        </p>
                        <p className="text-[10.5px] text-[#6B7280]">
                          How KarobarDesk is doing, last 30 days.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <div className="hidden items-center rounded-md border border-[#EAECEF] bg-[#F5F7F9] p-0.5 text-[10px] sm:inline-flex">
                        <span className="px-1.5 py-0.5 text-[#525D68]">This month</span>
                        <span className="rounded bg-[#067373] px-1.5 py-0.5 font-semibold text-white">
                          30 days
                        </span>
                        <span className="px-1.5 py-0.5 text-[#525D68]">This year</span>
                      </div>
                      <span className="hidden items-center gap-1 rounded-md border border-[#E5E9EF] px-2 py-1 text-[10px] text-[#6B7280] xl:inline-flex">
                        <RefreshCw className="h-2.5 w-2.5" aria-hidden="true" />
                        as of just now
                      </span>
                      <button
                        type="button"
                        onClick={onStartFree}
                        className="inline-flex items-center gap-1 rounded-md bg-[#067373] px-2.5 py-1 text-[10px] font-semibold text-white transition-colors hover:bg-[#055E5E] whitespace-nowrap cursor-pointer"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                        Add watch
                      </button>
                    </div>
                  </div>

                  {/* Preview Mint KPI Panel */}
                  <div className="mt-4 rounded-xl border border-[#E4ECEB] bg-[#F2F7F6] p-4">
                    <div className="border-b border-[#DFEAE8] pb-3.5">
                      <p className="text-[9.5px] font-semibold tracking-[0.06em] text-[#5C6B73]">
                        REVENUE
                      </p>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="font-display text-[22px] leading-none font-bold text-[#14171A] tabular-nums">
                          €180,263
                        </span>
                        <span className="text-[10.5px] font-semibold text-[#15803D] tabular-nums">
                          ↑ 96.3%
                        </span>
                      </div>
                      <svg
                        viewBox="0 0 220 34"
                        className="mt-2 h-8 w-44"
                        role="img"
                        aria-label="Revenue trend chart"
                      >
                        <path
                          d="M2,28 C14,26 18,22 26,23 C36,24 44,10 54,14 C64,18 70,29 82,25 C94,21 102,24 114,25 C124,26 130,6 138,8 C146,10 156,22 168,21 C180,20 192,26 216,25"
                          fill="none"
                          stroke="#067373"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>

                    <div className="mt-3.5 grid grid-cols-3 gap-3">
                      <div>
                        <p className="text-[9px] font-semibold tracking-[0.06em] text-[#5C6B73]">
                          AVG MARGIN
                        </p>
                        <div className="mt-1 flex items-baseline gap-1">
                          <span className="font-display text-[15px] font-bold text-[#14171A] tabular-nums">
                            17.4%
                          </span>
                          <span className="text-[9.5px] font-semibold text-[#15803D] tabular-nums">
                            ↑ 3.2pp
                          </span>
                        </div>
                        <p className="mt-0.5 text-[10px] text-[#6B7280] tabular-nums">
                          €31,280 profit
                        </p>
                        <svg
                          viewBox="0 0 110 24"
                          className="mt-1.5 h-5 w-24"
                          role="img"
                          aria-label="Margin trend chart"
                        >
                          <path
                            d="M2,19 L14,17 L24,18 L34,11 L46,16 L58,7 L68,20 L80,19 L92,7 L106,15"
                            fill="none"
                            stroke="#D4A62A"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>

                      <div>
                        <p className="text-[9px] font-semibold tracking-[0.06em] text-[#5C6B73]">
                          SALES RECORDED
                        </p>
                        <p className="mt-1 font-display text-[15px] font-bold text-[#14171A] tabular-nums">
                          17
                        </p>
                        <p className="mt-0.5 text-[10px] text-[#6B7280]">last 30 days</p>
                      </div>

                      <div>
                        <p className="text-[9px] font-semibold tracking-[0.06em] text-[#5C6B73]">
                          INVENTORY VALUE
                        </p>
                        <p className="mt-1 font-display text-[15px] font-bold text-[#14171A] tabular-nums">
                          €1,154,006
                        </p>
                        <p className="mt-0.5 text-[9.5px] leading-snug text-[#6B7280] tabular-nums">
                          Watches €989,214 · 86 live
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-[10px] text-[#6B7280]">
                    Margin is worked out from the sales that have a cost recorded. The trend line
                    plots the days that had one.
                  </p>

                  {/* Preview Operational Cards */}
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#EAECEF] bg-white p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#14171A]">
                          <span className="flex h-5 w-5 items-center justify-center rounded bg-[#E7F4F2] text-[#067373]">
                            <DollarSign className="h-3 w-3" aria-hidden="true" />
                          </span>
                          Sales
                        </span>
                        <span className="text-[10px] font-semibold text-[#067373]">Open →</span>
                      </div>

                      <div className="mt-3 grid grid-cols-3 gap-2">
                        <div>
                          <p className="font-display text-[12px] font-bold text-[#14171A] tabular-nums">
                            €180,263
                          </p>
                          <p className="text-[9.5px] text-[#6B7280]">Revenue</p>
                        </div>
                        <div>
                          <p className="font-display text-[12px] font-bold text-[#14171A] tabular-nums">
                            17.4%
                          </p>
                          <p className="text-[9.5px] text-[#6B7280]">Margin</p>
                        </div>
                        <div>
                          <p className="font-display text-[12px] font-bold text-[#14171A] tabular-nums">
                            17
                          </p>
                          <p className="text-[9.5px] text-[#6B7280]">Sales</p>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between rounded-lg border border-[#EAECEF] bg-[#FAFBFB] px-2.5 py-1.5 text-[10px] text-[#374151]">
                        <span className="inline-flex items-center gap-1.5">
                          <FileText className="h-3 w-3 text-[#6B7280]" aria-hidden="true" />
                          10 completed sales not invoiced
                        </span>
                        <ArrowRight className="h-3 w-3 text-[#8B95A1]" aria-hidden="true" />
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#EAECEF] bg-white p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#14171A]">
                          <span className="flex h-5 w-5 items-center justify-center rounded bg-[#FEF3C7] text-[#B45309]">
                            <Package className="h-3 w-3" aria-hidden="true" />
                          </span>
                          Inventory
                        </span>
                        <span className="text-[10px] font-semibold text-[#067373]">Open →</span>
                      </div>

                      <div className="mt-3 flex items-baseline gap-6">
                        <div>
                          <p className="font-display text-[12px] font-bold text-[#14171A] tabular-nums">
                            €989,214
                          </p>
                          <p className="text-[9.5px] text-[#6B7280]">Watch stock value</p>
                        </div>
                        <div>
                          <p className="font-display text-[12px] font-bold text-[#14171A] tabular-nums">
                            86
                          </p>
                          <p className="text-[9.5px] text-[#6B7280]">Watches in stock</p>
                        </div>
                      </div>

                      <div className="mt-3">
                        <p className="text-[9.5px] text-[#6B7280]">
                          Watches by status and stock health
                        </p>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#ECEFF3]">
                          <div className="flex h-full w-full">
                            <span className="h-full w-[86%] bg-[#15803D]" />
                            <span className="h-full w-[14%] bg-[#D97706]" />
                          </div>
                        </div>
                        <p className="mt-1.5 text-[9.5px] text-[#6B7280] tabular-nums">
                          80 published · 6 draft
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-[#EAECEF] bg-white px-3.5 py-2.5">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#14171A]">
                        <span className="flex h-5 w-5 items-center justify-center rounded bg-[#E7F4F2] text-[#067373]">
                          <Radio className="h-3 w-3" aria-hidden="true" />
                        </span>
                        Channels
                      </span>
                      <span className="text-[10px] font-semibold text-[#067373]">Open →</span>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-[#EAECEF] bg-white px-3.5 py-2.5">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#14171A]">
                        <span className="flex h-5 w-5 items-center justify-center rounded bg-[#FEF6D8] text-[#9A7209]">
                          <Users className="h-3 w-3" aria-hidden="true" />
                        </span>
                        Clients
                      </span>
                      <span className="text-[10px] font-semibold text-[#067373]">Open →</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* About Us Section */}
        <section id="about" className="border-t border-[#EAECEF] bg-white py-20">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold tracking-[0.08em] text-[#067373] uppercase">
                  About us
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.025em] text-[#14171A] [text-wrap:balance]">
                  Built inside a working watch showroom, not a software agency
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
                <article className="rounded-2xl border border-[#E4ECEB] bg-[#F2F7F6] p-6">
                  <p className="font-mono text-xs font-semibold text-[#067373]">01.</p>
                  <h3 className="mt-2 font-display text-base font-bold text-[#14171A]">
                    Stock &amp; cost ledger
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5C6670]">
                    Sequential stock numbers, multi-photo galleries, box-and-papers scope, and
                    instant cost-bracket filtering with one-click financial privacy.
                  </p>
                </article>

                <article className="rounded-2xl border border-[#E5E9EF] bg-white p-6">
                  <p className="font-mono text-xs font-semibold text-[#067373]">02.</p>
                  <h3 className="mt-2 font-display text-base font-bold text-[#14171A]">
                    Margin scheme invoicing
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5C6670]">
                    Upload your shop emblem once in Settings and generate compliant dealer invoices
                    and credit notes with locked operating currency.
                  </p>
                </article>

                <article className="rounded-2xl border border-[#E5E9EF] bg-white p-6">
                  <p className="font-mono text-xs font-semibold text-[#067373]">03.</p>
                  <h3 className="mt-2 font-display text-base font-bold text-[#14171A]">
                    Client-ready Store Mode
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5C6670]">
                    Present published timepieces across the showroom counter while keeping internal
                    acquisition costs completely hidden.
                  </p>
                </article>

                <article className="rounded-2xl border border-[#E4ECEB] bg-[#F2F7F6] p-6">
                  <p className="font-mono text-xs font-semibold text-[#067373]">04.</p>
                  <h3 className="mt-2 font-display text-base font-bold text-[#14171A]">
                    Multi-channel listing sync
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5C6670]">
                    Publish once and keep availability, references, and asking prices aligned across
                    Chrono24, eBay, Shopify, and WooCommerce.
                  </p>
                </article>
              </div>
            </div>
          </div>
        </section>

        {/* Blog Section */}
        <section id="blog" className="border-t border-[#EAECEF] bg-[#FAFBFB] py-20">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.08em] text-[#067373] uppercase">
                  Dealer journal
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.025em] text-[#14171A]">
                  From the KarobarDesk Blog
                </h2>
              </div>
              <p className="max-w-md text-sm text-[#5C6670]">
                Practical notes on watch inventory operations, margin scheme bookkeeping, and
                showroom photography.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {BLOG_ARTICLES.map((article) => (
                <article
                  key={article.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#E5E9EF] bg-white p-6 transition-colors hover:border-[#CBD5E1]"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#6B7280] tabular-nums">
                      <span className="font-semibold text-[#067373]">{article.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.readTime}</span>
                    </div>
                    <h3 className="mt-3 font-display text-lg leading-snug font-bold text-[#14171A]">
                      {article.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#5C6670]">
                      {article.excerpt}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveArticle(article)}
                    className="mt-6 inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-[#067373] transition-colors hover:text-[#044F4F] cursor-pointer"
                  >
                    <span>Read article</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="border-t border-[#EAECEF] bg-white py-20">
          <div className="mx-auto max-w-[1040px] px-5 sm:px-8 lg:px-10">
            <div className="text-center">
              <p className="text-xs font-semibold tracking-[0.08em] text-[#067373] uppercase">
                Simple dealer pricing
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.025em] text-[#14171A]">
                Start free, upgrade when your showroom scales
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm text-[#5C6670]">
                No setup fees or per-watch commissions. Keep full ownership of your stock records.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="flex flex-col justify-between rounded-2xl border border-[#E5E9EF] bg-[#FAFBFB] p-7">
                <div>
                  <p className="text-xs font-semibold text-[#5C6670]">For independent dealers</p>
                  <h3 className="mt-1 font-display text-xl font-bold text-[#14171A]">Free</h3>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="font-display text-4xl font-bold text-[#14171A] tabular-nums">
                      €0
                    </span>
                    <span className="text-sm text-[#6B7280]">/ month</span>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[#5C6670]">
                    Everything you need to catalog up to 15 active watches with photos, cost
                    tracking, and Store Mode.
                  </p>

                  <ul className="mt-6 space-y-2.5 text-sm text-[#374151]">
                    {[
                      'Up to 15 active inventory watches',
                      'Multi-photo gallery & draft listings',
                      'Cost & estimated margin ledger',
                      'Client-ready Store Mode',
                    ].map((feat) => (
                      <li key={feat} className="flex items-center gap-2.5">
                        <Check className="h-4 w-4 shrink-0 text-[#067373]" aria-hidden="true" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={onStartFree}
                  className="mt-8 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#067373] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#055E5E] active:bg-[#044F4F] whitespace-nowrap cursor-pointer"
                >
                  <span>Start with Free</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-[#067373]/30 bg-white p-7 shadow-[0_18px_40px_-22px_rgba(6,115,115,0.2)]">
                <div>
                  <p className="text-xs font-semibold text-[#067373]">For established watch shops</p>
                  <h3 className="mt-1 font-display text-xl font-bold text-[#14171A]">Dealer Pro</h3>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="font-display text-4xl font-bold text-[#14171A] tabular-nums">
                      €99
                    </span>
                    <span className="text-sm text-[#6B7280]">/ month</span>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[#5C6670]">
                    Unlimited inventory, automated Chrono24 &amp; eBay sync, and branded margin
                    scheme invoicing.
                  </p>

                  <ul className="mt-6 space-y-2.5 text-sm text-[#374151]">
                    {[
                      'Unlimited active & archived watches',
                      'Chrono24, eBay, Shopify & WooCommerce sync',
                      'Margin scheme invoices & credit notes',
                      'Custom shop logo & multi-user access',
                    ].map((feat) => (
                      <li key={feat} className="flex items-center gap-2.5">
                        <Check className="h-4 w-4 shrink-0 text-[#067373]" aria-hidden="true" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={onGetStarted}
                  className="mt-8 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#067373] bg-white px-5 text-sm font-semibold text-[#067373] transition-colors hover:bg-[#E7F4F2] whitespace-nowrap cursor-pointer"
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Us Section */}
        <section id="contact" className="border-t border-[#EAECEF] bg-[#FAFBFB] py-20">
          <div className="mx-auto max-w-[1040px] px-5 sm:px-8 lg:px-10">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold tracking-[0.08em] text-[#067373] uppercase">
                  Contact us
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.025em] text-[#14171A] [text-wrap:balance]">
                  Talk directly with our dealer onboarding team
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#5C6670]">
                  Need help importing your current stock sheet, setting up VAT margin invoices, or
                  connecting Chrono24? Send us a note and we’ll respond within one business day.
                </p>

                <div className="mt-6 space-y-2 text-sm text-[#374151]">
                  <p className="inline-flex items-center gap-2 font-medium text-[#14171A]">
                    <Mail className="h-4 w-4 text-[#067373]" aria-hidden="true" />
                    <span>support@karobardesk.com</span>
                  </p>
                  <p className="text-xs text-[#6B7280]">Monday – Friday · 09:00 – 18:00 CET</p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E5E9EF] bg-white p-6 lg:col-span-7">
                {contactSubmitted ? (
                  <div className="py-8 text-center">
                    <CheckCircle2
                      className="mx-auto h-9 w-9 text-[#067373]"
                      aria-hidden="true"
                    />
                    <h3 className="mt-3 font-display text-lg font-bold text-[#14171A]">
                      Message received
                    </h3>
                    <p className="mt-1.5 text-sm text-[#5C6670]">
                      Thank you for reaching out. Our onboarding desk will reply shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setContactSubmitted(false)}
                      className="mt-5 h-9 rounded-lg border border-[#E2E8F0] px-4 text-xs font-semibold text-[#374151] hover:bg-[#F8FAFC] cursor-pointer"
                    >
                      Send another message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="mb-1 block text-xs font-semibold text-[#374151]"
                        >
                          Your name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={contactName}
                          onChange={(e) => {
                            setContactName(e.target.value);
                            setContactError(null);
                          }}
                          placeholder="e.g., Faizan Tariq"
                          className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-white px-3 text-sm text-[#14171A] focus:border-[#067373] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="mb-1 block text-xs font-semibold text-[#374151]"
                        >
                          Work email
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={contactEmail}
                          onChange={(e) => {
                            setContactEmail(e.target.value);
                            setContactError(null);
                          }}
                          placeholder="admin@karobardesk.com"
                          className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-white px-3 text-sm text-[#14171A] focus:border-[#067373] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="mb-1 block text-xs font-semibold text-[#374151]"
                      >
                        How can we help?
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        value={contactMessage}
                        onChange={(e) => {
                          setContactMessage(e.target.value);
                          setContactError(null);
                        }}
                        placeholder="Tell us about your watch inventory size or channels..."
                        className="w-full rounded-lg border border-[#DCE2EA] bg-white p-3 text-sm text-[#14171A] focus:border-[#067373] focus:outline-none"
                      />
                    </div>

                    {contactError && (
                      <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                        {contactError}
                      </p>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#067373] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#055E5E] whitespace-nowrap cursor-pointer"
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Send message</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Quiet Footer */}
        <footer className="border-t border-[#EAECEF] bg-white py-8">
          <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-5 text-xs text-[#6B7280] sm:px-8 lg:px-10">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center">
                <BrandMark className="h-6 w-6" />
              </span>
              <span className="font-display font-bold text-[#14171A]">KarobarDesk</span>
              <span aria-hidden="true">·</span>
              <span>© {new Date().getFullYear()} All rights reserved.</span>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onOpenHelp}
                className="hover:text-[#14171A] cursor-pointer"
              >
                Help Center
              </button>
              <button
                type="button"
                onClick={onOpenPrivacy}
                className="hover:text-[#14171A] cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={onSignIn}
                className="hover:text-[#14171A] cursor-pointer"
              >
                Sign in
              </button>
            </div>
          </div>
        </footer>
      </main>

      {/* Blog Article Reader Modal */}
      {activeArticle && (
        <div
          onClick={() => setActiveArticle(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14171A]/40 p-4 backdrop-blur-[2px]"
        >
          <article
            role="dialog"
            aria-modal="true"
            aria-labelledby="blog-reader-title"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E5E9EF] bg-white p-6 shadow-[0_24px_56px_-16px_rgba(20,23,26,0.22)] sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-[#6B7280] tabular-nums">
                <span className="font-semibold text-[#067373]">{activeArticle.category}</span>
                <span aria-hidden="true">·</span>
                <span>{activeArticle.date}</span>
                <span aria-hidden="true">·</span>
                <span>{activeArticle.readTime}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close article"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#6B7280] hover:bg-[#F3F5F7] hover:text-[#14171A] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <h3
              id="blog-reader-title"
              className="mt-3 font-display text-2xl leading-tight font-bold tracking-[-0.02em] text-[#14171A]"
            >
              {activeArticle.title}
            </h3>

            <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-[#374151]">
              {activeArticle.paragraphs.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>

            <div className="mt-7 flex items-center justify-between border-t border-[#EAECEF] pt-5">
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="h-9 rounded-lg border border-[#E2E8F0] px-4 text-xs font-medium text-[#374151] hover:bg-[#F8FAFC] cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveArticle(null);
                  onStartFree();
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#067373] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#055E5E] active:bg-[#044F4F] cursor-pointer"
              >
                <span>Start with Free</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>
      )}

      {/* Bottom Cookie Consent Bar (dismissible) */}
      {!cookieDismissed && (
        <div
          role="region"
          aria-label="Cookie preferences"
          className="sticky bottom-0 z-20 border-t border-[#EAECEF] bg-white px-5 py-3.5 sm:px-8"
        >
          <div className="mx-auto flex max-w-[1320px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-relaxed text-[#5C6670]">
              We use essential cookies for authentication and security. Optional cookies help us
              improve your experience.{' '}
              <button
                type="button"
                onClick={onOpenPrivacy}
                className="font-medium text-[#067373] underline underline-offset-2 hover:text-[#044F4F] cursor-pointer"
              >
                Cookie Policy
              </button>{' '}
              and{' '}
              <button
                type="button"
                onClick={onOpenPrivacy}
                className="font-medium text-[#067373] underline underline-offset-2 hover:text-[#044F4F] cursor-pointer"
              >
                Privacy Policy
              </button>
              .
            </p>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setCookieCustomOpen((prev) => !prev)}
                className="h-8 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-[#374151] hover:bg-[#F8FAFC] whitespace-nowrap cursor-pointer"
              >
                Customise
              </button>
              <button
                type="button"
                onClick={() => setCookieDismissed(true)}
                className="h-8 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-[#374151] hover:bg-[#F8FAFC] whitespace-nowrap cursor-pointer"
              >
                Reject all
              </button>
              <button
                type="button"
                onClick={() => setCookieDismissed(true)}
                className="h-8 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-[#14171A] hover:bg-[#F8FAFC] whitespace-nowrap cursor-pointer"
              >
                Accept all
              </button>
            </div>
          </div>

          {cookieCustomOpen && (
            <div className="mx-auto mt-3 flex max-w-[1320px] flex-wrap items-center justify-between gap-3 border-t border-[#F1F3F5] pt-3 text-xs text-[#374151]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={analyticsCookies}
                  onChange={(e) => setAnalyticsCookies(e.target.checked)}
                  className="h-3.5 w-3.5 rounded accent-[#067373]"
                />
                <span>Allow optional analytics cookies</span>
              </label>
              <button
                type="button"
                onClick={() => setCookieDismissed(true)}
                className="rounded-md bg-[#067373] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#055E5E] cursor-pointer"
              >
                Save preferences
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
