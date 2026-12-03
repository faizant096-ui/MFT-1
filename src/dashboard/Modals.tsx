import { ChangeEvent, DragEvent, FormEvent, useEffect, useRef, useState } from 'react';
import { FileText, ImagePlus, Printer, Star, X } from 'lucide-react';
import {
  BusinessProfile,
  ClientRecord,
  ScopeOfDelivery,
  WatchCondition,
  WatchItem,
  WatchStatus,
  formatEuro,
} from './types';

interface ModalShellProps {
  open: boolean;
  title: string;
  subtitle: string;
  onClose: () => void;
  children: React.ReactNode;
}

function ModalShell({ open, title, subtitle, onClose, children }: ModalShellProps) {
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14171A]/40 p-4 backdrop-blur-[2px]"
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E5E9EF] bg-white shadow-[0_24px_56px_-16px_rgba(20,23,26,0.22)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#EAECEF] px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-[#14171A]">
              {title}
            </h2>
            <p className="mt-0.5 text-xs text-[#5C6670]">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6B7280] hover:bg-[#F3F5F7] hover:text-[#14171A] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export type WatchFormPayload = Omit<WatchItem, 'id' | 'stockNo' | 'createdAt'>;

interface AddWatchModalProps {
  open: boolean;
  editingWatch?: WatchItem | null;
  onClose: () => void;
  onSave: (watch: WatchFormPayload, editingId?: string) => void;
}

export function AddWatchModal({ open, editingWatch, onClose, onSave }: AddWatchModalProps) {
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [reference, setReference] = useState('');
  const [year, setYear] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [askingPrice, setAskingPrice] = useState('');
  const [scopeOfDelivery, setScopeOfDelivery] = useState<ScopeOfDelivery>('Full set');
  const [condition, setCondition] = useState<WatchCondition>('New');
  const [dial, setDial] = useState('');
  const [businessUnit, setBusinessUnit] = useState('');
  const [status, setStatus] = useState<WatchStatus>('published');
  const [photoTargetSet, setPhotoTargetSet] = useState(false);
  const [intakeChecked, setIntakeChecked] = useState(false);
  const [serviceAssessed, setServiceAssessed] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmExitOpen, setConfirmExitOpen] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    if (editingWatch) {
      setBrand(editingWatch.brand);
      setModel(editingWatch.model);
      setReference(editingWatch.reference);
      setYear(editingWatch.year ? String(editingWatch.year) : '');
      setCostPrice(editingWatch.costPrice ? String(editingWatch.costPrice) : '');
      setAskingPrice(String(editingWatch.askingPrice));
      setScopeOfDelivery(editingWatch.scopeOfDelivery);
      setCondition(editingWatch.condition);
      setDial(editingWatch.dial);
      setBusinessUnit(editingWatch.businessUnit);
      setStatus(editingWatch.status);
      setPhotoTargetSet(editingWatch.photoTargetSet);
      setIntakeChecked(editingWatch.intakeChecked);
      setServiceAssessed(editingWatch.serviceAssessed);
      setPhotos(editingWatch.photos);
    } else {
      setBrand('');
      setModel('');
      setReference('');
      setYear('');
      setCostPrice('');
      setAskingPrice('');
      setScopeOfDelivery('Full set');
      setCondition('New');
      setDial('');
      setBusinessUnit('');
      setStatus('published');
      setPhotoTargetSet(false);
      setIntakeChecked(false);
      setServiceAssessed(false);
      setPhotos([]);
    }
    setIsDragging(false);
    setPhotoError(null);
    setError(null);
    setConfirmExitOpen(false);
  }, [open, editingWatch]);

  function processPhotoFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setPhotoError(null);

    const files = Array.from(fileList);
    const validFiles = files.filter((file) => {
      if (!file.type.startsWith('image/')) {
        setPhotoError('Only image files (JPG, PNG, WEBP) can be added.');
        return false;
      }
      if (file.size > 8 * 1024 * 1024) {
        setPhotoError('Each photo must be under 8 MB.');
        return false;
      }
      return true;
    });

    validFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : null;
        if (!result) return;
        setPhotos((prev) => [...prev, result]);
        setPhotoTargetSet(true);
      };
      reader.readAsDataURL(file);
    });
  }

  function handlePhotoInputChange(e: ChangeEvent<HTMLInputElement>) {
    processPhotoFiles(e.target.files);
    e.target.value = '';
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    processPhotoFiles(e.dataTransfer.files);
  }

  function handleRemovePhoto(index: number) {
    setPhotos((prev) => {
      const next = prev.filter((_, i) => i !== index);
      if (next.length === 0) {
        setPhotoTargetSet(false);
      }
      return next;
    });
  }

  function handleMakeCover(index: number) {
    if (index === 0) return;
    setPhotos((prev) => {
      const chosen = prev[index];
      if (!chosen) return prev;
      return [chosen, ...prev.filter((_, i) => i !== index)];
    });
  }

  function buildPayload(forcedStatus?: WatchStatus): WatchFormPayload {
    const parsedAsk = Number(askingPrice || 0);
    const parsedCost = Number(costPrice || 0);
    const parsedYear = year.trim() ? Number(year) : null;
    const isDraftSave = forcedStatus === 'draft';

    return {
      brand: brand.trim() || (isDraftSave ? 'Untitled watch' : ''),
      model: model.trim() || (isDraftSave ? 'Draft listing' : ''),
      reference: reference.trim() || 'Ref. N/A',
      year: parsedYear && Number.isFinite(parsedYear) ? parsedYear : null,
      scopeOfDelivery,
      condition,
      dial: dial.trim(),
      costPrice: Number.isFinite(parsedCost) ? Math.max(0, parsedCost) : 0,
      askingPrice: Number.isFinite(parsedAsk) ? Math.max(0, parsedAsk) : 0,
      businessUnit: businessUnit.trim(),
      status: forcedStatus ?? status,
      photoTargetSet,
      intakeChecked,
      serviceAssessed,
      photos,
    };
  }

  function handleRequestClose() {
    if (confirmExitOpen) {
      setConfirmExitOpen(false);
      return;
    }
    if (!editingWatch) {
      setConfirmExitOpen(true);
      return;
    }
    onClose();
  }

  function handleSaveToDraft() {
    onSave(buildPayload('draft'), editingWatch?.id);
    setConfirmExitOpen(false);
    onClose();
  }

  function handleDiscardAndClose() {
    setConfirmExitOpen(false);
    onClose();
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const parsedAsk = Number(askingPrice);

    if (status !== 'draft' && (!brand.trim() || !model.trim() || !parsedAsk || parsedAsk <= 0)) {
      setError('Please enter brand, model, and a valid price.');
      return;
    }

    onSave(buildPayload(), editingWatch?.id);
    setConfirmExitOpen(false);
    onClose();
  }

  return (
    <ModalShell
      open={open}
      title={editingWatch ? `Edit watch · ${editingWatch.stockNo}` : 'Add watch to inventory'}
      subtitle={
        editingWatch
          ? 'Update specifications, intake checks, pricing, or status.'
          : 'New timepieces update your live inventory valuation immediately.'
      }
      onClose={handleRequestClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Watch Photos Upload & Gallery */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="block text-xs font-semibold text-[#374151]">
              Watch photos{' '}
              <span className="font-normal text-[#8B95A1]">
                ({photos.length} added)
              </span>
            </label>
            {photos.length > 0 && (
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="text-xs font-medium text-[#067373] hover:underline cursor-pointer"
              >
                + Add more
              </button>
            )}
          </div>

          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handlePhotoInputChange}
            className="hidden"
            aria-label="Upload watch photos"
          />

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => photoInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                photoInputRef.current?.click();
              }
            }}
            className={`flex min-h-[168px] flex-col items-center justify-center rounded-xl border border-dashed px-4 py-9 text-center transition-colors cursor-pointer ${
              isDragging
                ? 'border-[#067373] bg-[#E7F4F2]/60'
                : 'border-[#CBD5E1] bg-[#FAFBFB] hover:border-[#067373]/60 hover:bg-[#F4FAF9]'
            }`}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#067373] ring-1 ring-[#E2E8F0]">
              <ImagePlus className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-2.5 text-xs font-semibold text-[#14171A]">
              Click to upload or drag &amp; drop watch photos
            </p>
            <p className="mt-1 text-[11px] text-[#6B7280]">
              JPG, PNG or WEBP · Multiple photos supported (first image is the cover)
            </p>
          </div>

          {photoError && <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">{photoError}</p>}

          {photos.length > 0 && (
            <div className="mt-3 grid grid-cols-4 gap-2.5">
              {photos.map((src, index) => (
                <div
                  key={`${src.slice(0, 32)}-${index}`}
                  className="group relative aspect-square overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]"
                >
                  <img
                    src={src}
                    alt={`Watch preview ${index + 1}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />

                  {index === 0 ? (
                    <span className="absolute bottom-1 left-1 rounded bg-[#14171A]/75 px-1.5 py-0.5 text-[10px] font-medium text-white">
                      Cover
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMakeCover(index);
                      }}
                      title="Set as cover photo"
                      className="absolute bottom-1 left-1 inline-flex items-center gap-0.5 rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-medium text-[#14171A] opacity-0 shadow-xs transition-opacity group-hover:opacity-100 hover:bg-white cursor-pointer"
                    >
                      <Star className="h-2.5 w-2.5 text-[#067373]" aria-hidden="true" />
                      Cover
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemovePhoto(index);
                    }}
                    aria-label={`Remove photo ${index + 1}`}
                    className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#14171A]/75 text-white transition-colors hover:bg-[#DC2626] cursor-pointer"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#374151]">Brand</label>
            <input
              type="text"
              value={brand}
              onChange={(e) => {
                setBrand(e.target.value);
                setError(null);
              }}
              placeholder="e.g., Oris, Rolex, Omega"
              className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-[#F8FAFC] px-3 text-sm text-[#14171A] focus:border-[#067373] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#374151]">Model</label>
            <input
              type="text"
              value={model}
              onChange={(e) => {
                setModel(e.target.value);
                setError(null);
              }}
              placeholder="e.g., Big Crown ProPilot"
              className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-[#F8FAFC] px-3 text-sm text-[#14171A] focus:border-[#067373] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#374151]">Reference</label>
            <input
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="e.g., 01 111 7711 4163"
              className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-[#F8FAFC] px-3 text-sm text-[#14171A] focus:border-[#067373] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#374151]">
              Year <span className="font-normal text-[#8B95A1]">(optional)</span>
            </label>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="e.g., 2024"
              min={1950}
              max={2027}
              className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-[#F8FAFC] px-3 text-sm text-[#14171A] tabular-nums focus:border-[#067373] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#374151]">
              Scope of delivery
            </label>
            <select
              value={scopeOfDelivery}
              onChange={(e) => setScopeOfDelivery(e.target.value as ScopeOfDelivery)}
              className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-[#F8FAFC] px-3 text-sm text-[#14171A] focus:border-[#067373] focus:bg-white focus:outline-none"
            >
              <option value="Full set">Full set</option>
              <option value="Box only">Box only</option>
              <option value="Papers only">Papers only</option>
              <option value="Watch only">Watch only</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#374151]">Condition</label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value as WatchCondition)}
              className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-[#F8FAFC] px-3 text-sm text-[#14171A] focus:border-[#067373] focus:bg-white focus:outline-none"
            >
              <option value="New">New</option>
              <option value="Unworn">Unworn</option>
              <option value="Mint">Mint</option>
              <option value="Very Good">Very Good</option>
              <option value="Pre-Owned">Pre-Owned</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#374151]">Cost price (€)</label>
            <input
              type="number"
              value={costPrice}
              onChange={(e) => setCostPrice(e.target.value)}
              placeholder="4950"
              min={0}
              className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-[#F8FAFC] px-3 text-sm text-[#14171A] tabular-nums focus:border-[#067373] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#374151]">
              Asking price (€)
            </label>
            <input
              type="number"
              value={askingPrice}
              onChange={(e) => {
                setAskingPrice(e.target.value);
                setError(null);
              }}
              placeholder="6449"
              min={1}
              className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-[#F8FAFC] px-3 text-sm text-[#14171A] tabular-nums focus:border-[#067373] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#374151]">
              Dial <span className="font-normal text-[#8B95A1]">(opt.)</span>
            </label>
            <input
              type="text"
              value={dial}
              onChange={(e) => setDial(e.target.value)}
              placeholder="e.g., Grey, Black"
              className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-[#F8FAFC] px-3 text-sm text-[#14171A] focus:border-[#067373] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#374151]">
              Business unit <span className="font-normal text-[#8B95A1]">(opt.)</span>
            </label>
            <input
              type="text"
              value={businessUnit}
              onChange={(e) => setBusinessUnit(e.target.value)}
              placeholder="Main Showroom"
              className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-[#F8FAFC] px-3 text-sm text-[#14171A] focus:border-[#067373] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#374151]">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as WatchStatus)}
              className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-[#F8FAFC] px-3 text-sm text-[#14171A] focus:border-[#067373] focus:bg-white focus:outline-none"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="sold">Sold</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        <div className="rounded-xl border border-[#EAECEF] bg-[#FAFBFB] p-3.5">
          <p className="mb-2 text-xs font-semibold text-[#374151]">Intake & listing readiness</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <label className="flex items-center gap-2 text-xs text-[#374151] cursor-pointer">
              <input
                type="checkbox"
                checked={photoTargetSet}
                onChange={(e) => setPhotoTargetSet(e.target.checked)}
                className="h-4 w-4 rounded border-[#CBD5E1] accent-[#067373]"
              />
              <span>Photo target set</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-[#374151] cursor-pointer">
              <input
                type="checkbox"
                checked={intakeChecked}
                onChange={(e) => setIntakeChecked(e.target.checked)}
                className="h-4 w-4 rounded border-[#CBD5E1] accent-[#067373]"
              />
              <span>Intake checked</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-[#374151] cursor-pointer">
              <input
                type="checkbox"
                checked={serviceAssessed}
                onChange={(e) => setServiceAssessed(e.target.checked)}
                className="h-4 w-4 rounded border-[#CBD5E1] accent-[#067373]"
              />
              <span>Service assessed</span>
            </label>
          </div>
        </div>

        {error && <p className="text-xs font-medium text-[#B91C1C]">{error}</p>}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={handleRequestClose}
            className="h-9 rounded-lg border border-[#E2E8F0] px-4 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-9 rounded-lg bg-[#067373] px-4 text-xs font-semibold text-white hover:bg-[#055E5E] cursor-pointer"
          >
            {editingWatch ? 'Save changes' : 'Save watch'}
          </button>
        </div>
      </form>

      {/* Exit Confirmation Dialog for Add Watch */}
      {confirmExitOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#14171A]/45 p-4 backdrop-blur-[2px]"
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="leave-add-watch-title"
            className="w-full max-w-sm rounded-2xl border border-[#E5E9EF] bg-white p-6 shadow-[0_24px_56px_-16px_rgba(20,23,26,0.28)]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#B45309]">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3
              id="leave-add-watch-title"
              className="mt-4 font-display text-base font-bold text-[#14171A]"
            >
              Save this watch to draft?
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#5C6670]">
              You are leaving the Add watch form. Save your progress as a draft to finish later, or
              cancel and discard your changes.
            </p>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setConfirmExitOpen(false)}
                className="h-9 rounded-lg border border-[#E2E8F0] px-3.5 text-xs font-medium text-[#374151] hover:bg-[#F8FAFC] whitespace-nowrap cursor-pointer"
              >
                Keep editing
              </button>
              <button
                type="button"
                onClick={handleDiscardAndClose}
                className="h-9 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 text-xs font-semibold text-[#DC2626] hover:bg-[#FEE2E2] whitespace-nowrap cursor-pointer"
              >
                Cancel process
              </button>
              <button
                type="button"
                onClick={handleSaveToDraft}
                className="h-9 rounded-lg bg-[#067373] px-3.5 text-xs font-semibold text-white hover:bg-[#055E5E] whitespace-nowrap cursor-pointer"
              >
                Save to draft
              </button>
            </div>
          </div>
        </div>
      )}
    </ModalShell>
  );
}

interface PrintLabelModalProps {
  watch: WatchItem | null;
  onClose: () => void;
}

export function PrintLabelModal({ watch, onClose }: PrintLabelModalProps) {
  return (
    <ModalShell
      open={Boolean(watch)}
      title="Inventory stock label"
      subtitle="Preview tag details before printing for showroom or vault storage."
      onClose={onClose}
    >
      {watch && (
        <div className="space-y-5">
          <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#FAFBFB] p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                {watch.photos[0] && (
                  <img
                    src={watch.photos[0]}
                    alt={`${watch.brand} ${watch.model}`}
                    referrerPolicy="no-referrer"
                    className="h-14 w-14 shrink-0 rounded-lg border border-[#E2E8F0] object-cover"
                  />
                )}
                <div>
                  <p className="text-xs font-semibold text-[#6B7280]">KAROBARDESK</p>
                  <p className="mt-1 font-display text-lg font-bold text-[#14171A]">
                    {watch.brand} {watch.model}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-[#525D68] tabular-nums">
                    {watch.stockNo} · {watch.reference}
                  </p>
                </div>
              </div>
              <p className="font-display text-lg font-bold text-[#067373] tabular-nums">
                {formatEuro(watch.askingPrice)}
              </p>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#E5E9EF] pt-3 text-xs text-[#525D68]">
              <span>{watch.condition}</span>
              <span aria-hidden="true">·</span>
              <span>{watch.scopeOfDelivery}</span>
              {watch.year && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{watch.year}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-lg border border-[#E2E8F0] px-4 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#067373] px-4 text-xs font-semibold text-white hover:bg-[#055E5E] cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print label</span>
            </button>
          </div>
        </div>
      )}
    </ModalShell>
  );
}

interface ProfileModalProps {
  open: boolean;
  profile: BusinessProfile;
  onClose: () => void;
  onSave: (profile: BusinessProfile) => void;
}

export function BusinessProfileModal({ open, profile, onClose, onSave }: ProfileModalProps) {
  const [companyName, setCompanyName] = useState(profile.companyName);
  const [taxId, setTaxId] = useState(profile.taxId);
  const [country, setCountry] = useState(profile.country);
  const [currency, setCurrency] = useState<BusinessProfile['currency']>(profile.currency);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setCompanyName(profile.companyName);
    setTaxId(profile.taxId);
    setCountry(profile.country);
    setCurrency(profile.currency);
    setError(null);
  }, [open, profile]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!companyName.trim() || !taxId.trim()) {
      setError('Please enter your business name and tax / VAT registration ID.');
      return;
    }
    onSave({
      ...profile,
      completed: true,
      companyName: companyName.trim(),
      taxId: taxId.trim(),
      country: country.trim() || 'United Arab Emirates',
      currency,
    });
    setError(null);
    onClose();
  }

  return (
    <ModalShell
      open={open}
      title="Complete your business profile"
      subtitle="Required to unlock automated invoicing, channel integrations, and tax rules."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#374151]">
            Legal business name
          </label>
          <input
            type="text"
            value={companyName}
            onChange={(e) => {
              setCompanyName(e.target.value);
              setError(null);
            }}
            placeholder="KarobarDesk"
            className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-[#F8FAFC] px-3 text-sm text-[#14171A] focus:border-[#067373] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#374151]">
              Tax / VAT Registration ID
            </label>
            <input
              type="text"
              value={taxId}
              onChange={(e) => {
                setTaxId(e.target.value);
                setError(null);
              }}
              placeholder="e.g., TRN-100492817"
              className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-[#F8FAFC] px-3 text-sm text-[#14171A] focus:border-[#067373] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#374151]">
              Reporting currency
            </label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as BusinessProfile['currency'])}
              className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-[#F8FAFC] px-3 text-sm text-[#14171A] focus:border-[#067373] focus:bg-white focus:outline-none"
            >
              <option value="EUR">EUR (€)</option>
              <option value="USD">USD ($)</option>
              <option value="CHF">CHF (Fr.)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#374151]">Country</label>
          <input
            type="text"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-[#F8FAFC] px-3 text-sm text-[#14171A] focus:border-[#067373] focus:bg-white focus:outline-none"
          />
        </div>

        {error && <p className="text-xs font-medium text-[#B91C1C]">{error}</p>}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg border border-[#E2E8F0] px-4 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-9 rounded-lg bg-[#067373] px-4 text-xs font-semibold text-white hover:bg-[#055E5E] cursor-pointer"
          >
            Save profile
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

interface AddClientModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (client: Omit<ClientRecord, 'id'>) => void;
}

export function AddClientModal({ open, onClose, onSave }: AddClientModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [tier, setTier] = useState<ClientRecord['tier']>('Active');
  const [followUpDue, setFollowUpDue] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      email: email.trim() || 'collector@example.com',
      tier,
      followUpDue,
    });
    setName('');
    setEmail('');
    setFollowUpDue(false);
    onClose();
  }

  return (
    <ModalShell
      open={open}
      title="Add client or partner"
      subtitle="Track buyers, collectors, and wholesale dealer partners."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#374151]">Full name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Elena Vance"
            className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-[#F8FAFC] px-3 text-sm text-[#14171A] focus:border-[#067373] focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#374151]">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="elena@example.com"
            className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-[#F8FAFC] px-3 text-sm text-[#14171A] focus:border-[#067373] focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#374151]">Relationship tier</label>
          <select
            value={tier}
            onChange={(e) => setTier(e.target.value as ClientRecord['tier'])}
            className="h-10 w-full rounded-lg border border-[#DCE2EA] bg-[#F8FAFC] px-3 text-sm text-[#14171A] focus:border-[#067373] focus:bg-white focus:outline-none"
          >
            <option value="Active">Active</option>
            <option value="VIP">VIP</option>
            <option value="Lead">Lead</option>
          </select>
        </div>
        <label className="flex items-center gap-2 text-sm text-[#374151] cursor-pointer">
          <input
            type="checkbox"
            checked={followUpDue}
            onChange={(e) => setFollowUpDue(e.target.checked)}
            className="h-4 w-4 rounded border-[#CBD5E1] accent-[#067373]"
          />
          <span>Schedule follow-up reminder</span>
        </label>
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg border border-[#E2E8F0] px-4 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-9 rounded-lg bg-[#067373] px-4 text-xs font-semibold text-white hover:bg-[#055E5E] cursor-pointer"
          >
            Save client
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
