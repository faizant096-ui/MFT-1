import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  ArrowUpDown,
  CheckCircle2,
  ChevronDown,
  Copy,
  DollarSign,
  Download,
  FileText,
  MoreHorizontal,
  Package,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  ScanLine,
  Search,
  Trash2,
  Upload,
  Watch,
} from 'lucide-react';
import { WatchItem, WatchStatus, formatEuro } from './types';
import { WatchDetailDrawer } from './WatchDetailDrawer';

type StatusTab = 'all' | WatchStatus;
type HealthFilter = 'all' | 'needs-attention' | 'ready';
type CostFilter = 'any' | 'recorded' | 'missing' | 'under-5k' | '5k-15k' | 'over-15k';
type SortOption = 'newest' | 'oldest' | 'price-desc' | 'price-asc' | 'brand-asc';

interface WatchesViewProps {
  watches: WatchItem[];
  onOpenAddWatch: () => void;
  onEditWatch: (watch: WatchItem) => void;
  onRecordSale: (watch: WatchItem) => void;
  onSetWatchStatus: (watchId: string, status: WatchStatus) => void;
  onDuplicateWatch: (watch: WatchItem) => void;
  onPrintLabel: (watch: WatchItem) => void;
  onDeleteWatch: (watchId: string) => void;
  onBulkUpdateStatus: (ids: string[], status: WatchStatus) => void;
  onBulkDelete: (ids: string[]) => void;
  onImportWatches: (items: Array<Pick<WatchItem, 'brand' | 'model' | 'reference' | 'askingPrice' | 'costPrice'>>) => void;
}

const HEALTH_LABELS: Record<HealthFilter, string> = {
  all: 'All stock',
  'needs-attention': 'Needs attention',
  ready: 'Ready to sell',
};

const COST_LABELS: Record<CostFilter, string> = {
  any: 'Any cost',
  recorded: 'Cost recorded',
  missing: 'No cost',
  'under-5k': 'Under €5,000',
  '5k-15k': '€5,000 – €15,000',
  'over-15k': 'Over €15,000',
};

const SORT_LABELS: Record<SortOption, string> = {
  newest: 'Newest first',
  oldest: 'Oldest first',
  'price-desc': 'Price: High to low',
  'price-asc': 'Price: Low to high',
  'brand-asc': 'Brand: A–Z',
};

export function WatchesView({
  watches,
  onOpenAddWatch,
  onEditWatch,
  onRecordSale,
  onSetWatchStatus,
  onDuplicateWatch,
  onPrintLabel,
  onDeleteWatch,
  onBulkUpdateStatus,
  onBulkDelete,
  onImportWatches,
}: WatchesViewProps) {
  const [statusTab, setStatusTab] = useState<StatusTab>('all');
  const [search, setSearch] = useState('');
  const [healthFilter, setHealthFilter] = useState<HealthFilter>('all');
  const [costFilter, setCostFilter] = useState<CostFilter>('any');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [showFinancials, setShowFinancials] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [detailWatchId, setDetailWatchId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const activeDetailWatch = useMemo(
    () => (detailWatchId ? watches.find((w) => w.id === detailWatchId) ?? null : null),
    [watches, detailWatchId],
  );

  const searchInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openMenuId) return;
    function handleOutside(event: MouseEvent) {
      if (menuContainerRef.current && !menuContainerRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    }
    function handleEsc(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpenMenuId(null);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [openMenuId]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const counts = useMemo(
    () => ({
      all: watches.length,
      published: watches.filter((w) => w.status === 'published').length,
      draft: watches.filter((w) => w.status === 'draft').length,
      sold: watches.filter((w) => w.status === 'sold').length,
      archived: watches.filter((w) => w.status === 'archived').length,
    }),
    [watches],
  );

  const filteredWatches = useMemo(() => {
    const q = search.trim().toLowerCase();

    const list = watches.filter((w) => {
      if (statusTab !== 'all' && w.status !== statusTab) return false;

      if (q) {
        const haystack = `${w.stockNo} ${w.brand} ${w.model} ${w.reference}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      const isReady = w.photoTargetSet && w.intakeChecked && w.serviceAssessed;
      if (healthFilter === 'ready' && !isReady) return false;
      if (healthFilter === 'needs-attention' && isReady) return false;

      const cost = Number(w.costPrice) || 0;
      if (costFilter === 'recorded' && cost <= 0) return false;
      if (costFilter === 'missing' && cost > 0) return false;
      if (costFilter === 'under-5k' && (cost <= 0 || cost >= 5000)) return false;
      if (costFilter === '5k-15k' && (cost < 5000 || cost > 15000)) return false;
      if (costFilter === 'over-15k' && cost <= 15000) return false;

      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return a.createdAt - b.createdAt;
        case 'price-desc':
          return b.askingPrice - a.askingPrice;
        case 'price-asc':
          return a.askingPrice - b.askingPrice;
        case 'brand-asc':
          return `${a.brand} ${a.model}`.localeCompare(`${b.brand} ${b.model}`);
        case 'newest':
        default:
          return b.createdAt - a.createdAt;
      }
    });
  }, [watches, statusTab, search, healthFilter, costFilter, sortBy]);

  const allVisibleSelected =
    filteredWatches.length > 0 && filteredWatches.every((w) => selectedIds.includes(w.id));

  function toggleSelectAll() {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredWatches.map((w) => w.id));
    }
  }

  function toggleRowSelect(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function handleExportCsv() {
    const header = [
      'Stock No',
      'Brand',
      'Model',
      'Reference',
      'Year',
      'Scope of Delivery',
      'Condition',
      'Cost (EUR)',
      'Price (EUR)',
      'Business Unit',
      'Status',
    ];
    const rows = filteredWatches.map((w) =>
      [
        w.stockNo,
        w.brand,
        w.model,
        w.reference,
        w.year ?? '',
        w.scopeOfDelivery,
        w.condition,
        w.costPrice,
        w.askingPrice,
        w.businessUnit,
        w.status,
      ]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(','),
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'karobardesk-watches.csv';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    setToastMessage(`Exported ${filteredWatches.length} watch${filteredWatches.length === 1 ? '' : 'es'} to CSV.`);
  }

  function handleImportFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length < 2) {
        setToastMessage('CSV must contain a header row and at least one watch row.');
        return;
      }
      const imported: Array<
        Pick<WatchItem, 'brand' | 'model' | 'reference' | 'askingPrice' | 'costPrice'>
      > = [];
      for (let i = 1; i < lines.length; i += 1) {
        const cols = lines[i].split(',').map((c) => c.replace(/^"|"$/g, '').trim());
        const brand = cols[0] || cols[1];
        const model = cols[1] || 'Timepiece';
        const reference = cols[2] || 'Ref. N/A';
        const askingPrice = Number(cols[3] || cols[8] || 0);
        const costPrice = Number(cols[4] || cols[7] || 0);
        if (brand && askingPrice > 0) {
          imported.push({
            brand,
            model,
            reference,
            askingPrice,
            costPrice: Number.isFinite(costPrice) ? costPrice : 0,
          });
        }
      }
      if (imported.length === 0) {
        setToastMessage('No valid watch rows found. Expected: brand,model,reference,price,cost');
      } else {
        onImportWatches(imported);
        setToastMessage(`Imported ${imported.length} watch${imported.length === 1 ? '' : 'es'}.`);
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  }

  function renderStatusBadge(status: WatchStatus) {
    if (status === 'published') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D8EDE4] bg-[#F2FBF7] px-2.5 py-0.5 text-xs font-medium text-[#15803D] whitespace-nowrap">
          <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" aria-hidden="true" />
          Published
        </span>
      );
    }
    if (status === 'sold') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CDE7E6] bg-[#EEF7F6] px-2.5 py-0.5 text-xs font-medium text-[#067373] whitespace-nowrap">
          <span className="h-1.5 w-1.5 rounded-full bg-[#067373]" aria-hidden="true" />
          Sold
        </span>
      );
    }
    if (status === 'draft') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F3E5B5] bg-[#FEF9E7] px-2.5 py-0.5 text-xs font-medium text-[#9A5B13] whitespace-nowrap">
          <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" aria-hidden="true" />
          Draft
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 text-xs font-medium text-[#64748B] whitespace-nowrap">
        <span className="h-1.5 w-1.5 rounded-full bg-[#94A3B8]" aria-hidden="true" />
        Archived
      </span>
    );
  }

  const tabs: Array<{ id: StatusTab; label: string; count: number }> = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'published', label: 'Published', count: counts.published },
    { id: 'draft', label: 'Draft', count: counts.draft },
    { id: 'sold', label: 'Sold', count: counts.sold },
    { id: 'archived', label: 'Archived', count: counts.archived },
  ];

  return (
    <div className="flex w-full flex-1 flex-col px-5 pt-7 pb-6 sm:px-8 sm:pt-8">
      {/* Hidden file input for CSV Import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,text/csv"
        onChange={handleImportFile}
        className="hidden"
        aria-hidden="true"
      />

      {/* Page Header Row */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E7F4F2] text-[#067373]">
            <Package className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#14171A]">
              Watches
            </h1>
            <p className="mt-0.5 text-sm text-[#5C6670]">
              Every watch you own in one place. Search and filter by status, channel, or brand.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-xs font-medium text-[#374151] transition-colors duration-150 hover:bg-[#F8FAFC] hover:text-[#14171A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5 text-[#525D68]" aria-hidden="true" />
            <span>Import</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-xs font-medium text-[#374151] transition-colors duration-150 hover:bg-[#F8FAFC] hover:text-[#14171A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-[#525D68]" aria-hidden="true" />
            <span>Export</span>
          </button>

          <button
            type="button"
            onClick={onOpenAddWatch}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#067373] px-3.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#055E5E] active:bg-[#044F4F] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
            <span>Add watch</span>
          </button>
        </div>
      </div>

      {/* Status Filter Tabs (All, Published, Sold, Archived — excluding Reserved, Retired, Drafts) */}
      <div
        role="tablist"
        aria-label="Filter watches by status"
        className="mt-6 flex flex-wrap items-center gap-2"
      >
        {tabs.map((tab) => {
          const active = statusTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setStatusTab(tab.id);
                setSelectedIds([]);
              }}
              className={`inline-flex h-10 items-center gap-2 rounded-xl border px-3.5 text-[13px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'border-[#067373] bg-[#067373] text-white'
                  : 'border-[#E5E9EF] bg-white text-[#374151] hover:border-[#CBD5E1] hover:text-[#14171A]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums ${
                  active ? 'bg-white text-[#067373]' : 'bg-[#F1F5F9] text-[#525D68]'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Filter Dropdown Bar */}
      <div className="mt-4 flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8B95A1]"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Stock no., brand, model or ref."
            className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white pr-10 pl-10 text-sm text-[#14171A] placeholder:text-[#8B95A1] transition-colors focus:border-[#067373] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => searchInputRef.current?.focus()}
            aria-label="Scan or focus stock number search"
            className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-[#6B7280] hover:bg-[#F3F5F7] hover:text-[#14171A] cursor-pointer"
          >
            <ScanLine className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Health filter */}
          <div className="relative">
            <select
              aria-label="Filter by stock health"
              value={healthFilter}
              onChange={(e) => setHealthFilter(e.target.value as HealthFilter)}
              className="h-10 appearance-none rounded-xl border border-[#E2E8F0] bg-white pr-8 pl-3.5 text-xs font-medium text-[#374151] transition-colors hover:border-[#CBD5E1] focus:border-[#067373] focus:outline-none cursor-pointer"
            >
              {(Object.keys(HEALTH_LABELS) as HealthFilter[]).map((key) => (
                <option key={key} value={key}>
                  Health: {HEALTH_LABELS[key]}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#8B95A1]"
              aria-hidden="true"
            />
          </div>

          {/* Cost filter */}
          <div className="relative">
            <select
              aria-label="Filter by cost"
              value={costFilter}
              onChange={(e) => {
                const next = e.target.value as CostFilter;
                setCostFilter(next);
                if (next !== 'any') {
                  setShowFinancials(true);
                }
              }}
              className="h-10 appearance-none rounded-xl border border-[#E2E8F0] bg-white pr-8 pl-3.5 text-xs font-medium text-[#374151] transition-colors hover:border-[#CBD5E1] focus:border-[#067373] focus:outline-none cursor-pointer"
            >
              {(Object.keys(COST_LABELS) as CostFilter[]).map((key) => (
                <option key={key} value={key}>
                  Cost: {COST_LABELS[key]}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#8B95A1]"
              aria-hidden="true"
            />
          </div>

          {/* Sort dropdown */}
          <div className="relative">
            <ArrowUpDown
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]"
              aria-hidden="true"
            />
            <select
              aria-label="Sort watches"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-10 appearance-none rounded-xl border border-[#E2E8F0] bg-white pr-8 pl-8 text-xs font-medium text-[#374151] transition-colors hover:border-[#CBD5E1] focus:border-[#067373] focus:outline-none cursor-pointer"
            >
              {(Object.keys(SORT_LABELS) as SortOption[]).map((key) => (
                <option key={key} value={key}>
                  {SORT_LABELS[key]}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#8B95A1]"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {/* Count line + Bulk Selection Bar + Toast */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 text-xs text-[#5C6670]">
          <p className="tabular-nums">
            <span className="font-semibold text-[#14171A]">{filteredWatches.length}</span>{' '}
            {filteredWatches.length === 1 ? 'watch' : 'watches'} in inventory
          </p>

          {selectedIds.length > 0 && (
            <div className="flex items-center gap-2 border-l border-[#E2E8F0] pl-4">
              <span className="font-medium text-[#14171A] tabular-nums">
                {selectedIds.length} selected
              </span>
              <button
                type="button"
                onClick={() => {
                  onBulkUpdateStatus(selectedIds, 'archived');
                  setSelectedIds([]);
                }}
                className="rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#374151] hover:bg-[#F8FAFC] cursor-pointer"
              >
                Archive
              </button>
              <button
                type="button"
                onClick={() => {
                  onBulkDelete(selectedIds);
                  setSelectedIds([]);
                }}
                className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1 text-xs font-medium text-[#DC2626] hover:bg-[#FEE2E2] cursor-pointer"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="text-xs text-[#6B7280] hover:text-[#14171A] cursor-pointer"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        {toastMessage && (
          <p
            role="status"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#067373]"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{toastMessage}</span>
          </p>
        )}
      </div>

      {/* Main Watches Data Table */}
      <div className="mt-3 flex min-h-[360px] flex-1 flex-col rounded-2xl border border-[#E5E9EF] bg-white">
        <div className="flex-1 overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#EAECEF] bg-[#FAFBFB] text-[11px] font-semibold tracking-[0.05em] text-[#5C6670] uppercase">
                <th className="w-11 py-3.5 pl-4 pr-2">
                  <input
                    type="checkbox"
                    aria-label="Select all visible watches"
                    checked={allVisibleSelected}
                    onChange={toggleSelectAll}
                    className="h-4 w-4 rounded border-[#CBD5E1] accent-[#067373] cursor-pointer"
                  />
                </th>
                <th className="py-3.5 pr-4 pl-1">
                  <button
                    type="button"
                    onClick={() =>
                      setSortBy((prev) => (prev === 'brand-asc' ? 'newest' : 'brand-asc'))
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.05em] text-[#5C6670] uppercase hover:text-[#14171A] cursor-pointer"
                  >
                    <span>WATCH</span>
                    <ArrowUpDown className="h-3 w-3 text-[#94A3B8]" aria-hidden="true" />
                  </button>
                </th>
                <th className="px-3 py-3.5">YEAR</th>
                <th className="px-3 py-3.5">SCOPE OF DELIVERY</th>
                <th className="px-3 py-3.5">CONDITION</th>
                {showFinancials && (
                  <>
                    <th className="px-3 py-3.5 text-right">COST</th>
                    <th className="px-3 py-3.5 text-right">EST. MARGIN</th>
                  </>
                )}
                <th className="px-3 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() =>
                      setSortBy((prev) => (prev === 'price-desc' ? 'price-asc' : 'price-desc'))
                    }
                    className="inline-flex items-center justify-end gap-1 text-[11px] font-semibold tracking-[0.05em] text-[#5C6670] uppercase hover:text-[#14171A] cursor-pointer"
                  >
                    <ArrowUpDown className="h-3 w-3 text-[#94A3B8]" aria-hidden="true" />
                    <span>PRICE</span>
                  </button>
                </th>
                <th className="px-3 py-3.5">STATUS</th>
                <th className="w-12 py-3.5 pr-4 pl-2" aria-label="Actions" />
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F1F3F5] text-sm">
              {filteredWatches.length === 0 ? (
                <tr>
                  <td
                    colSpan={showFinancials ? 10 : 8}
                    className="px-6 py-14 text-center"
                  >
                    <Watch className="mx-auto h-8 w-8 text-[#94A3B8]" aria-hidden="true" />
                    <p className="mt-3 font-display text-sm font-semibold text-[#14171A]">
                      No watches match your filters
                    </p>
                    <p className="mt-1 text-xs text-[#6B7280]">
                      Try clearing your search or status filter, or add a new watch to inventory.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredWatches.map((watch) => {
                  const isSelected = selectedIds.includes(watch.id);
                  const isMenuOpen = openMenuId === watch.id;
                  const profit = watch.askingPrice - watch.costPrice;
                  const marginPct =
                    watch.costPrice > 0 && watch.askingPrice > 0
                      ? `${((profit / watch.askingPrice) * 100).toFixed(1)}%`
                      : '—';

                  return (
                    <tr
                      key={watch.id}
                      className={`transition-colors ${
                        isSelected ? 'bg-[#F4FAF9]' : 'hover:bg-[#FAFBFB]'
                      }`}
                    >
                      <td className="py-4 pl-4 pr-2 align-middle">
                        <input
                          type="checkbox"
                          aria-label={`Select ${watch.brand} ${watch.model}`}
                          checked={isSelected}
                          onChange={() => toggleRowSelect(watch.id)}
                          className="h-4 w-4 rounded border-[#CBD5E1] accent-[#067373] cursor-pointer"
                        />
                      </td>

                      {/* Watch details cell */}
                      <td className="py-4 pr-4 pl-1 align-middle">
                        <div className="flex items-start gap-3.5">
                          <button
                            type="button"
                            onClick={() => setDetailWatchId(watch.id)}
                            aria-label={`View details for ${watch.brand} ${watch.model}`}
                            className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E5E9EF] bg-[#FAFBFB] text-[#6B7280] transition-colors hover:border-[#067373]/50 cursor-pointer"
                          >
                            {watch.photos[0] ? (
                              <img
                                src={watch.photos[0]}
                                alt={`${watch.brand} ${watch.model}`}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Watch className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
                            )}
                          </button>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => setDetailWatchId(watch.id)}
                              className="group block text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] cursor-pointer"
                            >
                              <p className="font-display text-[13.5px] font-bold text-[#14171A] transition-colors group-hover:text-[#067373]">
                                {watch.brand}
                              </p>
                              <p className="text-[13px] text-[#374151] transition-colors group-hover:text-[#067373]">
                                {watch.model}
                              </p>
                            </button>

                            <p className="mt-1 font-mono text-[11.5px] text-[#6B7280] tabular-nums">
                              {watch.stockNo} · {watch.reference}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-4 align-middle text-xs text-[#525D68] tabular-nums">
                        {watch.year ?? '-'}
                      </td>

                      <td className="px-3 py-4 align-middle text-[13px] text-[#374151] whitespace-nowrap">
                        {watch.scopeOfDelivery}
                      </td>

                      <td className="px-3 py-4 align-middle">
                        <span className="inline-block rounded-md border border-[#E5E9EF] bg-[#F8FAFC] px-2 py-0.5 text-xs font-medium text-[#475569] whitespace-nowrap">
                          {watch.condition}
                        </span>
                      </td>

                      {showFinancials && (
                        <>
                          <td className="px-3 py-4 text-right align-middle text-xs text-[#525D68] tabular-nums">
                            {watch.costPrice > 0 ? formatEuro(watch.costPrice) : '-'}
                          </td>
                          <td className="px-3 py-4 text-right align-middle text-xs font-semibold text-[#15803D] tabular-nums whitespace-nowrap">
                            {watch.costPrice > 0 ? `${formatEuro(profit)} (${marginPct})` : '—'}
                          </td>
                        </>
                      )}

                      <td className="px-3 py-4 text-right align-middle font-display text-[13.5px] font-bold text-[#14171A] tabular-nums whitespace-nowrap">
                        {watch.askingPrice > 0 ? formatEuro(watch.askingPrice) : '-'}
                      </td>

                      <td className="px-3 py-4 align-middle">
                        {renderStatusBadge(watch.status)}
                      </td>

                      {/* Row Action Menu */}
                      <td className="relative py-4 pr-4 pl-2 text-right align-middle">
                        <div
                          className="relative inline-block"
                          ref={isMenuOpen ? menuContainerRef : undefined}
                        >
                          <button
                            type="button"
                            onClick={() => setOpenMenuId(isMenuOpen ? null : watch.id)}
                            aria-label={`Actions for ${watch.brand} ${watch.model}`}
                            aria-expanded={isMenuOpen}
                            aria-haspopup="menu"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6B7280] transition-colors hover:bg-[#F1F5F9] hover:text-[#14171A] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#067373] cursor-pointer"
                          >
                            <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                          </button>

                          {isMenuOpen && (
                            <div
                              role="menu"
                              className="absolute right-0 z-30 mt-1 w-48 overflow-hidden rounded-xl border border-[#E5E9EF] bg-white py-1.5 text-left shadow-[0_14px_34px_-10px_rgba(20,23,26,0.18)]"
                            >
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onEditWatch(watch);
                                }}
                                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-[13px] text-[#374151] transition-colors hover:bg-[#F5F7FA] hover:text-[#14171A] cursor-pointer"
                              >
                                <Pencil className="h-3.5 w-3.5 text-[#6B7280]" aria-hidden="true" />
                                <span>Edit details</span>
                              </button>

                              {watch.status === 'draft' && (
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onSetWatchStatus(watch.id, 'published');
                                    setToastMessage(`Published ${watch.brand} ${watch.model}.`);
                                  }}
                                  className="flex w-full items-center gap-2.5 px-3.5 py-2 text-[13px] text-[#374151] transition-colors hover:bg-[#F5F7FA] hover:text-[#14171A] cursor-pointer"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                                  <span>Publish watch</span>
                                </button>
                              )}

                              {watch.status === 'published' && (
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onSetWatchStatus(watch.id, 'draft');
                                  }}
                                  className="flex w-full items-center gap-2.5 px-3.5 py-2 text-[13px] text-[#374151] transition-colors hover:bg-[#F5F7FA] hover:text-[#14171A] cursor-pointer"
                                >
                                  <FileText className="h-3.5 w-3.5 text-[#6B7280]" aria-hidden="true" />
                                  <span>Move to draft</span>
                                </button>
                              )}

                              {watch.status !== 'sold' && watch.status !== 'draft' && (
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onRecordSale(watch);
                                    setToastMessage(`Recorded sale for ${watch.brand} ${watch.model}.`);
                                  }}
                                  className="flex w-full items-center gap-2.5 px-3.5 py-2 text-[13px] text-[#374151] transition-colors hover:bg-[#F5F7FA] hover:text-[#14171A] cursor-pointer"
                                >
                                  <DollarSign className="h-3.5 w-3.5 text-[#6B7280]" aria-hidden="true" />
                                  <span>Record sale</span>
                                </button>
                              )}

                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  const nextStatus: WatchStatus =
                                    watch.status === 'archived' ? 'published' : 'archived';
                                  setOpenMenuId(null);
                                  onSetWatchStatus(watch.id, nextStatus);
                                }}
                                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-[13px] text-[#374151] transition-colors hover:bg-[#F5F7FA] hover:text-[#14171A] cursor-pointer"
                              >
                                {watch.status === 'archived' ? (
                                  <>
                                    <RotateCcw className="h-3.5 w-3.5 text-[#6B7280]" aria-hidden="true" />
                                    <span>Restore to published</span>
                                  </>
                                ) : (
                                  <>
                                    <Archive className="h-3.5 w-3.5 text-[#6B7280]" aria-hidden="true" />
                                    <span>Archive</span>
                                  </>
                                )}
                              </button>

                              <div className="my-1 border-t border-[#F1F3F5]" />

                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onDuplicateWatch(watch);
                                  setToastMessage(`Duplicated ${watch.brand} ${watch.model}.`);
                                }}
                                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-[13px] text-[#374151] transition-colors hover:bg-[#F5F7FA] hover:text-[#14171A] cursor-pointer"
                              >
                                <Copy className="h-3.5 w-3.5 text-[#6B7280]" aria-hidden="true" />
                                <span>Duplicate</span>
                              </button>

                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onPrintLabel(watch);
                                }}
                                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-[13px] text-[#374151] transition-colors hover:bg-[#F5F7FA] hover:text-[#14171A] cursor-pointer"
                              >
                                <Printer className="h-3.5 w-3.5 text-[#6B7280]" aria-hidden="true" />
                                <span>Print label</span>
                              </button>

                              <div className="my-1 border-t border-[#F1F3F5]" />

                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onDeleteWatch(watch.id);
                                }}
                                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-[13px] font-medium text-[#DC2626] transition-colors hover:bg-[#FEF2F2] cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Delete</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <WatchDetailDrawer
        watch={activeDetailWatch}
        showFinancials={showFinancials}
        onToggleFinancials={() => setShowFinancials((prev) => !prev)}
        onClose={() => setDetailWatchId(null)}
        onEdit={(watch) => onEditWatch(watch)}
        onRecordSale={(watch) => {
          onRecordSale(watch);
          setToastMessage(`Recorded sale for ${watch.brand} ${watch.model}.`);
        }}
        onSetStatus={onSetWatchStatus}
        onPrintLabel={onPrintLabel}
        onDelete={onDeleteWatch}
      />
    </div>
  );
}
