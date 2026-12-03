import { useEffect, useState } from 'react';
import {
  Archive,
  Camera,
  CheckCircle2,
  CheckSquare,
  DollarSign,
  Eye,
  EyeOff,
  FileText,
  Pencil,
  Printer,
  RotateCcw,
  Trash2,
  Watch,
  Wrench,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { WatchItem, WatchStatus, formatEuro } from './types';

interface WatchDetailDrawerProps {
  watch: WatchItem | null;
  showFinancials: boolean;
  onToggleFinancials: () => void;
  onClose: () => void;
  onEdit: (watch: WatchItem) => void;
  onRecordSale: (watch: WatchItem) => void;
  onSetStatus: (watchId: string, status: WatchStatus) => void;
  onPrintLabel: (watch: WatchItem) => void;
  onDelete: (watchId: string) => void;
}

export function WatchDetailDrawer({
  watch,
  showFinancials,
  onToggleFinancials,
  onClose,
  onEdit,
  onRecordSale,
  onSetStatus,
  onPrintLabel,
  onDelete,
}: WatchDetailDrawerProps) {
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  useEffect(() => {
    setActivePhotoIndex(0);
  }, [watch?.id, watch?.photos.length]);

  useEffect(() => {
    if (!watch) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [watch, onClose]);

  function renderStatusBadge(status: WatchStatus) {
    if (status === 'published') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D8EDE4] bg-[#F2FBF7] px-2.5 py-0.5 text-xs font-medium text-[#15803D]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" aria-hidden="true" />
          Published
        </span>
      );
    }
    if (status === 'draft') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F3E5B5] bg-[#FEF9E7] px-2.5 py-0.5 text-xs font-medium text-[#9A5B13]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" aria-hidden="true" />
          Draft
        </span>
      );
    }
    if (status === 'sold') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CDE7E6] bg-[#EEF7F6] px-2.5 py-0.5 text-xs font-medium text-[#067373]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#067373]" aria-hidden="true" />
          Sold
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 text-xs font-medium text-[#64748B]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#94A3B8]" aria-hidden="true" />
        Archived
      </span>
    );
  }

  function getStockLabel(status: WatchStatus): string {
    if (status === 'published') return 'In stock';
    if (status === 'draft') return 'Draft';
    if (status === 'sold') return 'Sold';
    return 'Archived';
  }

  return (
    <AnimatePresence>
      {watch && (
        <motion.div
          key="watch-detail-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-40 flex justify-end bg-[#14171A]/35 backdrop-blur-[1px]"
        >
          <motion.aside
            key="watch-detail-panel"
            role="dialog"
            aria-modal="true"
            aria-label={`${watch.brand} ${watch.model} details`}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-[500px] flex-col border-l border-[#E5E9EF] bg-white shadow-[-16px_0_40px_-12px_rgba(20,23,26,0.18)]"
          >
            {/* Top Sticky Action Bar */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#EAECEF] px-5 py-3.5">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close watch details"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#067373] bg-white text-[#14171A] transition-colors hover:bg-[#F4FAF9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(watch)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-xs font-semibold text-[#14171A] transition-colors hover:bg-[#F8FAFC] whitespace-nowrap cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5 text-[#525D68]" aria-hidden="true" />
                  <span>Edit</span>
                </button>

                {watch.status === 'draft' ? (
                  <button
                    type="button"
                    onClick={() => onSetStatus(watch.id, 'published')}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#067373] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#055E5E] whitespace-nowrap cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Publish watch</span>
                  </button>
                ) : watch.status !== 'sold' ? (
                  <button
                    type="button"
                    onClick={() => onRecordSale(watch)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#067373] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#055E5E] whitespace-nowrap cursor-pointer"
                  >
                    <DollarSign className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Record sale</span>
                  </button>
                ) : (
                  <span className="inline-flex h-9 items-center rounded-lg bg-[#EEF7F6] px-3.5 text-xs font-semibold text-[#067373]">
                    Sale recorded
                  </span>
                )}
              </div>
            </div>

            {/* Scrollable Detail Content */}
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              {/* Hero Watch Identity & Gallery */}
              <div>
                <div className="flex items-start gap-4">
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E5E9EF] bg-[#FAFBFB] text-[#6B7280]">
                    {watch.photos[activePhotoIndex] ? (
                      <img
                        src={watch.photos[activePhotoIndex]}
                        alt={`${watch.brand} ${watch.model}`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Watch className="h-9 w-9" strokeWidth={1.45} aria-hidden="true" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 pt-0.5">
                    <div>{renderStatusBadge(watch.status)}</div>
                    <h2 className="mt-2 font-display text-lg leading-tight font-bold text-[#14171A]">
                      {watch.brand}
                    </h2>
                    <p className="mt-0.5 text-sm text-[#374151]">{watch.model}</p>
                    <p className="mt-1 font-mono text-xs text-[#6B7280] tabular-nums break-all">
                      {watch.reference}
                    </p>
                  </div>
                </div>

                {/* Thumbnail Strip */}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {watch.photos.length > 0 ? (
                    watch.photos.map((src, idx) => (
                      <button
                        key={`${src.slice(0, 24)}-${idx}`}
                        type="button"
                        onClick={() => setActivePhotoIndex(idx)}
                        aria-label={`View photo ${idx + 1}`}
                        className={`h-12 w-12 overflow-hidden rounded-lg border transition-colors cursor-pointer ${
                          activePhotoIndex === idx
                            ? 'border-[#067373] ring-2 ring-[#067373]/25'
                            : 'border-[#E5E9EF] hover:border-[#CBD5E1]'
                        }`}
                      >
                        <img
                          src={src}
                          alt={`${watch.brand} thumbnail ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))
                  ) : (
                    <button
                      type="button"
                      onClick={() => onEdit(watch)}
                      title="Add watch photos"
                      className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#E5E9EF] bg-[#FAFBFB] text-[#6B7280] transition-colors hover:border-[#067373]/50 hover:text-[#067373] cursor-pointer"
                    >
                      <Watch className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                    </button>
                  )}
                </div>

                {/* Readiness Checklist Line */}
                {(() => {
                  const missing = [
                    !watch.photoTargetSet && {
                      key: 'photo',
                      Icon: Camera,
                      label: 'Photo target not set',
                    },
                    !watch.intakeChecked && {
                      key: 'intake',
                      Icon: CheckSquare,
                      label: 'Intake not checked',
                    },
                    !watch.serviceAssessed && {
                      key: 'service',
                      Icon: Wrench,
                      label: 'Service not assessed',
                    },
                  ].filter(Boolean) as Array<{
                    key: string;
                    Icon: typeof Camera;
                    label: string;
                  }>;

                  return missing.length > 0 ? (
                    <div className="mt-3 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-[#7A8694]">
                      {missing.map(({ key, Icon, label }) => (
                        <span key={key} className="inline-flex items-center gap-1">
                          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{label}</span>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D]">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Intake, photos &amp; service complete</span>
                    </p>
                  );
                })()}
              </div>

              {/* Card 1: Watch Details */}
              <section className="rounded-xl border border-[#EAECEF] bg-white p-4">
                <h3 className="font-display text-sm font-bold text-[#14171A]">Watch details</h3>
                <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4">
                  <div>
                    <dt className="text-[11px] font-semibold tracking-[0.05em] text-[#6B7280] uppercase">
                      Reference
                    </dt>
                    <dd className="mt-1 font-mono text-xs leading-relaxed text-[#14171A] tabular-nums break-words">
                      {watch.reference}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold tracking-[0.05em] text-[#6B7280] uppercase">
                      Stock number
                    </dt>
                    <dd className="mt-1 font-mono text-xs text-[#14171A] tabular-nums">
                      {watch.stockNo}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold tracking-[0.05em] text-[#6B7280] uppercase">
                      Condition
                    </dt>
                    <dd className="mt-1 text-sm text-[#14171A]">{watch.condition}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold tracking-[0.05em] text-[#6B7280] uppercase">
                      Scope of delivery
                    </dt>
                    <dd className="mt-1 text-sm text-[#14171A]">{watch.scopeOfDelivery}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold tracking-[0.05em] text-[#6B7280] uppercase">
                      Dial
                    </dt>
                    <dd className="mt-1 text-sm text-[#14171A]">{watch.dial || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold tracking-[0.05em] text-[#6B7280] uppercase">
                      Stock
                    </dt>
                    <dd className="mt-1 text-sm text-[#14171A]">{getStockLabel(watch.status)}</dd>
                  </div>
                  {watch.year && (
                    <div>
                      <dt className="text-[11px] font-semibold tracking-[0.05em] text-[#6B7280] uppercase">
                        Year
                      </dt>
                      <dd className="mt-1 text-sm text-[#14171A] tabular-nums">{watch.year}</dd>
                    </div>
                  )}
                  {watch.businessUnit && (
                    <div>
                      <dt className="text-[11px] font-semibold tracking-[0.05em] text-[#6B7280] uppercase">
                        Business unit
                      </dt>
                      <dd className="mt-1 text-sm text-[#14171A]">{watch.businessUnit}</dd>
                    </div>
                  )}
                </dl>
              </section>

              {/* Card 2: Pricing and Margin */}
              <section className="rounded-xl border border-[#EAECEF] bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-sm font-bold text-[#14171A]">
                    Pricing and margin
                  </h3>
                  <button
                    type="button"
                    onClick={onToggleFinancials}
                    aria-label={showFinancials ? 'Hide financials' : 'Show financials'}
                    aria-pressed={showFinancials}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#525D68] transition-colors hover:bg-[#F3F5F7] hover:text-[#14171A] cursor-pointer"
                  >
                    {showFinancials ? (
                      <Eye className="h-4 w-4 text-[#067373]" aria-hidden="true" />
                    ) : (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>

                <div className="mt-3.5 flex items-baseline justify-between gap-4">
                  <span className="text-xs text-[#6B7280]">Asking price</span>
                  <span className="font-display text-base font-bold text-[#14171A] tabular-nums">
                    {watch.askingPrice > 0 ? formatEuro(watch.askingPrice) : '—'}
                  </span>
                </div>

                {showFinancials ? (
                  <div className="mt-3 space-y-2 border-t border-[#F1F3F5] pt-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[#6B7280]">Cost</span>
                      <span className="font-semibold text-[#14171A] tabular-nums">
                        {watch.costPrice > 0 ? formatEuro(watch.costPrice) : 'Not recorded'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#6B7280]">Estimated profit</span>
                      <span className="font-semibold text-[#15803D] tabular-nums">
                        {watch.costPrice > 0 && watch.askingPrice > 0
                          ? formatEuro(watch.askingPrice - watch.costPrice)
                          : '—'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#6B7280]">Margin</span>
                      <span className="font-semibold text-[#067373] tabular-nums">
                        {watch.costPrice > 0 && watch.askingPrice > 0
                          ? `${(((watch.askingPrice - watch.costPrice) / watch.askingPrice) * 100).toFixed(1)}%`
                          : 'N/A'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="mt-2.5">
                    <p className="text-xs text-[#6B7280]">Cost</p>
                    <button
                      type="button"
                      onClick={onToggleFinancials}
                      className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#DCE2EA] bg-[#FAFBFB] px-3 py-2.5 text-xs font-medium text-[#525D68] transition-colors hover:border-[#067373]/50 hover:bg-[#F4FAF9] hover:text-[#067373] cursor-pointer"
                    >
                      <EyeOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Cost and margin hidden. Show financials</span>
                    </button>
                  </div>
                )}
              </section>

              {/* Card 3: Cost Breakdown */}
              <section className="rounded-xl border border-[#EAECEF] bg-white p-4">
                <h3 className="font-display text-sm font-bold text-[#14171A]">Cost breakdown</h3>
                {showFinancials ? (
                  <dl className="mt-3 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <dt className="text-[#6B7280]">Acquisition cost</dt>
                      <dd className="font-medium text-[#14171A] tabular-nums">
                        {formatEuro(watch.costPrice)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-[#6B7280]">Service &amp; preparation</dt>
                      <dd className="font-medium text-[#14171A] tabular-nums">€0</dd>
                    </div>
                    <div className="flex items-center justify-between border-t border-[#F1F3F5] pt-2">
                      <dt className="font-semibold text-[#14171A]">Total landed cost</dt>
                      <dd className="font-bold text-[#14171A] tabular-nums">
                        {formatEuro(watch.costPrice)}
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <p className="mt-2 text-xs leading-relaxed text-[#6B7280]">
                    Costs are hidden. Use the financials toggle above to show them.
                  </p>
                )}
              </section>
            </div>

            {/* Bottom Sticky Footer Actions */}
            <div className="shrink-0 space-y-3 border-t border-[#EAECEF] bg-white px-5 py-3.5">
              <button
                type="button"
                onClick={() => {
                  onDelete(watch.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525D68] transition-colors hover:text-[#DC2626] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onPrintLabel(watch)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-[#14171A] transition-colors hover:bg-[#F8FAFC] whitespace-nowrap cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5 text-[#525D68]" aria-hidden="true" />
                  <span>Print label</span>
                </button>

                {watch.status === 'published' && (
                  <button
                    type="button"
                    onClick={() => onSetStatus(watch.id, 'draft')}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-[#14171A] transition-colors hover:bg-[#F8FAFC] whitespace-nowrap cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#525D68]" aria-hidden="true" />
                    <span>Move to draft</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    onSetStatus(watch.id, watch.status === 'archived' ? 'published' : 'archived')
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-[#14171A] transition-colors hover:bg-[#F8FAFC] whitespace-nowrap cursor-pointer"
                >
                  {watch.status === 'archived' ? (
                    <>
                      <RotateCcw className="h-3.5 w-3.5 text-[#525D68]" aria-hidden="true" />
                      <span>Restore</span>
                    </>
                  ) : (
                    <>
                      <Archive className="h-3.5 w-3.5 text-[#525D68]" aria-hidden="true" />
                      <span>Archive</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
