import { useEffect } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { TranslationCopy } from '../i18n/translations';

export type ModalKind = 'help' | 'privacy' | null;

interface InfoModalProps {
  kind: ModalKind;
  copy: TranslationCopy['modals'];
  onClose: () => void;
}

export function InfoModal({ kind, copy, onClose }: InfoModalProps) {
  useEffect(() => {
    if (!kind) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [kind, onClose]);

  const isHelp = kind === 'help';
  const title = isHelp ? copy.help.title : copy.privacy.title;
  const intro = isHelp ? copy.help.intro : copy.privacy.intro;
  const entries = isHelp ? copy.help.items : copy.privacy.sections;

  return (
    <AnimatePresence>
      {kind && (
        <motion.div
          key="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14171A]/40 p-4 backdrop-blur-[2px]"
        >
          <motion.div
            key="modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="info-modal-title"
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#E6E9EE] bg-white shadow-[0_24px_56px_-16px_rgba(20,23,26,0.22)]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#EAECEF] px-6 py-5">
              <div>
                <h2
                  id="info-modal-title"
                  className="font-display text-xl font-bold tracking-[-0.02em] text-[#14171A]"
                >
                  {title}
                </h2>
                <p className="mt-1 text-sm text-[#525D68]">{intro}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={copy.close}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#525D68] transition-colors duration-150 hover:bg-[#F3F5F8] hover:text-[#14171A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-5 px-6 py-6">
              {entries.map((entry) => (
                <div key={entry.heading}>
                  <h3 className="font-display text-sm font-semibold text-[#14171A]">
                    {entry.heading}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#525D68]">{entry.body}</p>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-[#EAECEF] bg-[#F9FAFB] px-6 py-4">
              {isHelp ? (
                <p className="text-xs text-[#525D68]">
                  <span>{copy.help.contactLabel}</span>
                  <span aria-hidden="true" className="mx-1.5">
                    ·
                  </span>
                  <span className="font-medium text-[#14171A]">{copy.help.contactValue}</span>
                </p>
              ) : (
                <p className="text-xs text-[#525D68] tabular-nums">{copy.privacy.updated}</p>
              )}

              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-9 items-center justify-center rounded-full bg-[#067373] px-5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#055E5E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] whitespace-nowrap cursor-pointer"
              >
                {copy.close}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
