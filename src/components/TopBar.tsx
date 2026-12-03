import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, HelpCircle } from 'lucide-react';
import { Locale, SUPPORTED_LOCALES, TRANSLATIONS, TranslationCopy } from '../i18n/translations';
import { BrandMark } from './BrandMark';

interface TopBarProps {
  locale: Locale;
  copy: TranslationCopy['topBar'];
  onLocaleChange: (locale: Locale) => void;
  onOpenHelp: () => void;
  onGoHome?: () => void;
}

export function TopBar({ locale, copy, onLocaleChange, onOpenHelp, onGoHome }: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="w-full border-b border-[#EAECEF] bg-white">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-8 px-6 sm:px-10">
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center">
            <BrandMark className="h-7 w-7" />
          </span>
          <span className="font-display text-base font-bold tracking-[-0.02em] text-[#14171A] whitespace-nowrap">
            {copy.brand}
          </span>
        </button>

        <div className="flex items-center gap-6 shrink-0">
          <button
            type="button"
            onClick={onOpenHelp}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-[#3D4650] transition-colors duration-150 hover:text-[#14171A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <HelpCircle className="h-4 w-4 text-[#525D68]" aria-hidden="true" />
            <span>{copy.help}</span>
          </button>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-[#3D4650] transition-colors duration-150 hover:text-[#14171A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe className="h-4 w-4 text-[#525D68]" aria-hidden="true" />
              <span>{TRANSLATIONS[locale].languageName}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-[#525D68] transition-transform duration-150 ${
                  menuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {menuOpen && (
              <div
                role="menu"
                aria-label={copy.language}
                className="absolute right-0 z-30 mt-1.5 w-40 rounded-xl border border-[#E5E7EB] bg-white p-1 shadow-[0_12px_28px_-8px_rgba(20,23,26,0.12)]"
              >
                {SUPPORTED_LOCALES.map((code) => {
                  const selected = code === locale;
                  return (
                    <button
                      key={code}
                      type="button"
                      role="menuitemradio"
                      aria-checked={selected}
                      onClick={() => {
                        onLocaleChange(code);
                        setMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors duration-150 cursor-pointer ${
                        selected
                          ? 'bg-[#E1F0EC]/70 font-medium text-[#067373]'
                          : 'text-[#3D4650] hover:bg-[#F5F7FA] hover:text-[#14171A]'
                      }`}
                    >
                      <span className="whitespace-nowrap">{TRANSLATIONS[code].languageName}</span>
                      {selected && <Check className="h-4 w-4 text-[#067373]" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
