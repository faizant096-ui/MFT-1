import {
  ArrowRight,
  CheckCircle2,
  DollarSign,
  LayoutGrid,
  Package,
  Plus,
  Radio,
  RefreshCw,
  Users,
} from 'lucide-react';
import {
  ChannelItem,
  ClientRecord,
  DashboardRoute,
  SaleRecord,
  TimeRange,
  WatchItem,
  formatEuro,
} from './types';

interface DashboardOverviewProps {
  firstName: string;
  timeRange: TimeRange;
  lastUpdatedLabel: string;
  isRefreshing: boolean;
  watches: WatchItem[];
  sales: SaleRecord[];
  channels: ChannelItem[];
  clients: ClientRecord[];
  onTimeRangeChange: (range: TimeRange) => void;
  onRefresh: () => void;
  onOpenAddWatch: () => void;
  onNavigate: (route: DashboardRoute) => void;
}

const TIME_RANGE_LABELS: Record<TimeRange, { button: string; subtitle: string; kpi: string }> = {
  month: { button: 'This month', subtitle: 'this month', kpi: 'this month' },
  '30d': { button: '30 days', subtitle: 'last 30 days', kpi: 'last 30 days' },
  year: { button: 'This year', subtitle: 'this year', kpi: 'this year' },
};

export function DashboardOverview({
  firstName,
  timeRange,
  lastUpdatedLabel,
  isRefreshing,
  watches,
  sales,
  channels,
  clients,
  onTimeRangeChange,
  onRefresh,
  onOpenAddWatch,
  onNavigate,
}: DashboardOverviewProps) {
  // Dynamic metrics derived from live state
  const totalRevenue = sales.reduce((sum, sale) => sum + sale.salePrice, 0);
  const totalProfit = sales.reduce((sum, sale) => sum + (sale.salePrice - sale.costPrice), 0);
  const salesWithCost = sales.filter((sale) => sale.costPrice > 0);
  const avgMarginPct =
    salesWithCost.length > 0 && totalRevenue > 0
      ? `${((totalProfit / totalRevenue) * 100).toFixed(1)}%`
      : 'N/A';

  const uninvoicedCount = sales.filter((s) => !s.invoiced).length;

  const activeStockWatches = watches.filter((w) => w.status !== 'sold');
  const watchStockValue = activeStockWatches.reduce((sum, w) => sum + w.askingPrice, 0);
  const publishedCount = watches.filter((w) => w.status === 'published').length;
  const draftCount = watches.filter((w) => w.status === 'draft').length;
  const archivedCount = watches.filter((w) => w.status === 'archived').length;
  const soldWatchesCount = watches.filter((w) => w.status === 'sold').length;
  const totalWatchesInStock = activeStockWatches.length;
  const totalInventoryValue = watchStockValue;

  const barTotal = watches.length;
  const publishedRatio = barTotal > 0 ? (publishedCount / barTotal) * 100 : 0;
  const draftRatio = barTotal > 0 ? (draftCount / barTotal) * 100 : 0;
  const soldRatio = barTotal > 0 ? (soldWatchesCount / barTotal) * 100 : 0;
  const archivedRatio = barTotal > 0 ? (archivedCount / barTotal) * 100 : 0;

  const activeChannelsCount = channels.filter((c) => c.connected).length;
  const channelOrdersCount = channels.reduce((sum, c) => sum + c.ordersIn, 0);

  const activeClientsCount = clients.filter((c) => c.tier === 'Active').length;
  const vipClientsCount = clients.filter((c) => c.tier === 'VIP').length;
  const leadClientsCount = clients.filter((c) => c.tier === 'Lead').length;
  const followUpsDue = clients.filter((c) => c.followUpDue).length;

  const rangeMeta = TIME_RANGE_LABELS[timeRange];

  return (
    <div className="mx-auto w-full max-w-[1160px] px-5 py-7 sm:px-8 sm:py-8">
      {/* Greeting & Controls Row */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E7F4F2] text-[#067373]">
            <LayoutGrid className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#14171A]">
              Good afternoon, {firstName}
            </h1>
            <p className="mt-0.5 text-sm text-[#5C6670]">
              How your business is doing, {rangeMeta.subtitle}.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Time Range Segmented Control */}
          <div
            role="group"
            aria-label="Time range"
            className="inline-flex items-center rounded-lg border border-[#EAECEF] bg-[#F5F7F9] p-1"
          >
            {(['month', '30d', 'year'] as const).map((range) => {
              const active = timeRange === range;
              return (
                <button
                  key={range}
                  type="button"
                  onClick={() => onTimeRangeChange(range)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#067373] text-white shadow-xs'
                      : 'text-[#525D68] hover:text-[#14171A]'
                  }`}
                >
                  {TIME_RANGE_LABELS[range].button}
                </button>
              );
            })}
          </div>

          {/* Refresh timestamp button */}
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E9EF] bg-white px-3 text-xs font-medium text-[#525D68] transition-colors duration-150 hover:border-[#CFD6DF] hover:text-[#14171A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-[#6B7280] ${isRefreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span className="tabular-nums">{lastUpdatedLabel}</span>
          </button>

          {/* Primary Add Watch CTA */}
          <button
            type="button"
            onClick={onOpenAddWatch}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#067373] px-3.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#055E5E] active:bg-[#044F4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
            <span>Add watch</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Strip Card */}
      <section
        aria-label="Key business metrics"
        className="mt-6 rounded-2xl border border-[#E4ECEB] bg-[#F2F7F6] px-6 py-5"
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-start md:gap-0">
          {/* Revenue (left wider block) */}
          <div className="md:col-span-5 md:border-r md:border-[#DFEAE8] md:pr-6">
            <p className="text-[11px] font-semibold tracking-[0.06em] text-[#5C6B73]">REVENUE</p>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-2.5">
              <span className="font-display text-[28px] leading-none font-bold text-[#14171A] tabular-nums">
                {formatEuro(totalRevenue)}
              </span>
              <span className="text-xs text-[#6B7280]">
                {sales.length === 0 ? 'no baseline to compare' : `${sales.length} completed`}
              </span>
            </div>
          </div>

          {/* Right 3 KPI columns */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 md:col-span-7 md:pl-7">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.06em] text-[#5C6B73]">
                AVG MARGIN
              </p>
              <p className="mt-1.5 font-display text-xl leading-none font-bold text-[#14171A] tabular-nums">
                {avgMarginPct}
              </p>
              <p className="mt-1.5 text-xs text-[#6B7280] tabular-nums">
                {formatEuro(totalProfit)} profit
              </p>
            </div>

            <div>
              <p className="text-[11px] font-semibold tracking-[0.06em] text-[#5C6B73]">
                SALES RECORDED
              </p>
              <p className="mt-1.5 font-display text-xl leading-none font-bold text-[#14171A] tabular-nums">
                {sales.length}
              </p>
              <p className="mt-1.5 text-xs text-[#6B7280]">{rangeMeta.kpi}</p>
            </div>

            <div>
              <p className="text-[11px] font-semibold tracking-[0.06em] text-[#5C6B73]">
                INVENTORY VALUE
              </p>
              <p className="mt-1.5 font-display text-xl leading-none font-bold text-[#14171A] tabular-nums">
                {formatEuro(totalInventoryValue)}
              </p>
              <p className="mt-1.5 text-xs leading-snug text-[#6B7280] tabular-nums">
                Watches {formatEuro(watchStockValue)} · {publishedCount} live
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Margin explanatory note */}
      <p className="mt-5 text-[13px] text-[#5C6670]">
        Margin is worked out from the sales that have a cost recorded. The trend line plots the days
        that had one.
      </p>

      {/* 2x2 Operational Module Cards */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Sales Card */}
        <article className="flex flex-col justify-between rounded-2xl border border-[#E8ECEF] bg-white p-5">
          <div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E6F3F2] text-[#067373]">
                  <DollarSign className="h-4 w-4" aria-hidden="true" />
                </span>
                <h2 className="font-display text-[15px] font-semibold text-[#14171A]">Sales</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('sales')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#067373] transition-colors hover:text-[#044F4F] whitespace-nowrap cursor-pointer"
              >
                <span>Open</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-4">
              <div>
                <p className="font-display text-lg font-bold text-[#14171A] tabular-nums">
                  {formatEuro(totalRevenue)}
                </p>
                <p className="mt-0.5 text-xs text-[#6B7280]">Revenue</p>
              </div>
              <div>
                <p className="font-display text-lg font-bold text-[#14171A] tabular-nums">
                  {avgMarginPct} · {formatEuro(totalProfit)}
                </p>
                <p className="mt-0.5 text-xs text-[#6B7280]">Margin · total profit</p>
              </div>
              <div>
                <p className="font-display text-lg font-bold text-[#14171A] tabular-nums">
                  {sales.length}
                </p>
                <p className="mt-0.5 text-xs text-[#6B7280]">Sales</p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-1.5 text-xs text-[#525D68]">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#15803D]" aria-hidden="true" />
            <span>
              {uninvoicedCount === 0
                ? 'All sales invoiced'
                : `${uninvoicedCount} sale${uninvoicedCount > 1 ? 's' : ''} awaiting invoice`}
            </span>
          </div>
        </article>

        {/* Inventory Card */}
        <article className="flex flex-col justify-between rounded-2xl border border-[#E8ECEF] bg-white p-5">
          <div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#B45309]">
                  <Package className="h-4 w-4" aria-hidden="true" />
                </span>
                <h2 className="font-display text-[15px] font-semibold text-[#14171A]">
                  Inventory
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('inventory-watches')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#067373] transition-colors hover:text-[#044F4F] whitespace-nowrap cursor-pointer"
              >
                <span>Open</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 flex items-start gap-10">
              <div>
                <p className="font-display text-lg font-bold text-[#14171A] tabular-nums">
                  {formatEuro(watchStockValue)}
                </p>
                <p className="mt-0.5 text-xs text-[#6B7280]">Watch stock value</p>
              </div>
              <div>
                <p className="font-display text-lg font-bold text-[#14171A] tabular-nums">
                  {totalWatchesInStock}
                </p>
                <p className="mt-0.5 text-xs text-[#6B7280]">Watches in stock</p>
              </div>
            </div>

            {/* Proportional stock health bar */}
            <div
              className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#ECEFF3]"
              aria-label="Inventory status distribution"
            >
              <svg
                viewBox="0 0 100 8"
                preserveAspectRatio="none"
                className="block h-full w-full"
                role="img"
                aria-label={`${publishedCount} published, ${draftCount} draft, ${soldWatchesCount} sold, ${archivedCount} archived`}
              >
                {publishedRatio > 0 && (
                  <rect x={0} y={0} width={publishedRatio} height={8} fill="#15803D" />
                )}
                {draftRatio > 0 && (
                  <rect
                    x={publishedRatio}
                    y={0}
                    width={draftRatio}
                    height={8}
                    fill="#D97706"
                  />
                )}
                {soldRatio > 0 && (
                  <rect
                    x={publishedRatio + draftRatio}
                    y={0}
                    width={soldRatio}
                    height={8}
                    fill="#067373"
                  />
                )}
                {archivedRatio > 0 && (
                  <rect
                    x={publishedRatio + draftRatio + soldRatio}
                    y={0}
                    width={archivedRatio}
                    height={8}
                    fill="#64748B"
                  />
                )}
              </svg>
            </div>

            {/* Chart key legend */}
            <div className="mt-2.5 flex flex-wrap items-center gap-4 text-[11.5px] text-[#6B7280] tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#15803D]" aria-hidden="true" />
                {publishedCount} published
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#D97706]" aria-hidden="true" />
                {draftCount} draft
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#067373]" aria-hidden="true" />
                {soldWatchesCount} sold
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#64748B]" aria-hidden="true" />
                {archivedCount} archived
              </span>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-1.5 text-xs text-[#525D68]">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#15803D]" aria-hidden="true" />
            <span>
              {totalWatchesInStock > 0 ? 'Stock looks healthy' : 'Add your first timepiece to begin'}
            </span>
          </div>
        </article>

        {/* Channels Card */}
        <article className="flex flex-col justify-between rounded-2xl border border-[#E8ECEF] bg-white p-5">
          <div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#4F46E5]">
                  <Radio className="h-4 w-4" aria-hidden="true" />
                </span>
                <h2 className="font-display text-[15px] font-semibold text-[#14171A]">Channels</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('channels')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#067373] transition-colors hover:text-[#044F4F] whitespace-nowrap cursor-pointer"
              >
                <span>Open</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 flex items-start gap-10">
              <div>
                <p className="font-display text-lg font-bold text-[#14171A] tabular-nums">
                  {activeChannelsCount}
                </p>
                <p className="mt-0.5 text-xs text-[#6B7280]">Active</p>
              </div>
              <div>
                <p className="font-display text-lg font-bold text-[#14171A] tabular-nums">
                  {channelOrdersCount}
                </p>
                <p className="mt-0.5 text-xs text-[#6B7280]">Orders in</p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-1.5 text-xs text-[#525D68]">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#15803D]" aria-hidden="true" />
            <span>
              {activeChannelsCount === 0
                ? 'No channels connected yet'
                : `${activeChannelsCount} channel${activeChannelsCount > 1 ? 's' : ''} syncing live`}
            </span>
          </div>
        </article>

        {/* Clients Card */}
        <article className="flex flex-col justify-between rounded-2xl border border-[#E8ECEF] bg-white p-5">
          <div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FCE7F3] text-[#DB2777]">
                  <Users className="h-4 w-4" aria-hidden="true" />
                </span>
                <h2 className="font-display text-[15px] font-semibold text-[#14171A]">Clients</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('clients')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#067373] transition-colors hover:text-[#044F4F] whitespace-nowrap cursor-pointer"
              >
                <span>Open</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 flex items-start gap-10">
              <div>
                <p className="font-display text-lg font-bold text-[#14171A] tabular-nums">
                  {activeClientsCount}
                </p>
                <p className="mt-0.5 text-xs text-[#6B7280]">Active</p>
              </div>
              <div>
                <p className="font-display text-lg font-bold text-[#14171A] tabular-nums">
                  {vipClientsCount}
                </p>
                <p className="mt-0.5 text-xs text-[#6B7280]">VIPs</p>
              </div>
              <div>
                <p className="font-display text-lg font-bold text-[#14171A] tabular-nums">
                  {leadClientsCount}
                </p>
                <p className="mt-0.5 text-xs text-[#6B7280]">Leads</p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-1.5 text-xs text-[#525D68]">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#15803D]" aria-hidden="true" />
            <span>
              {followUpsDue === 0
                ? 'No follow-ups due'
                : `${followUpsDue} client follow-up${followUpsDue > 1 ? 's' : ''} scheduled`}
            </span>
          </div>
        </article>
      </div>
    </div>
  );
}
