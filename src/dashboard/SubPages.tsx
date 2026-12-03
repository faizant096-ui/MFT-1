import { useState } from 'react';
import {
  Bell,
  DollarSign,
  Eye,
  EyeOff,
  Plus,
  Radio,
  Store,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  ChannelItem,
  ClientRecord,
  DashboardRoute,
  NotificationItem,
  SaleRecord,
  WatchItem,
  formatEuro,
} from './types';

interface SubPagesProps {
  route: Exclude<DashboardRoute, 'dashboard' | 'inventory-watches' | 'settings'>;
  watches: WatchItem[];
  sales: SaleRecord[];
  channels: ChannelItem[];
  clients: ClientRecord[];
  notifications: NotificationItem[];
  onToggleChannel: (channelId: string) => void;
  onOpenAddClient: () => void;
  onMarkAllRead: () => void;
}

export function SubPages({
  route,
  watches,
  sales,
  channels,
  clients,
  notifications,
  onToggleChannel,
  onOpenAddClient,
  onMarkAllRead,
}: SubPagesProps) {
  const [hideCostInStore, setHideCostInStore] = useState(true);

  if (route === 'store-mode') {
    const published = watches.filter((w) => w.status === 'published');
    return (
      <div className="mx-auto w-full max-w-[1160px] px-5 py-7 sm:px-8 sm:py-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E7F4F2] text-[#067373]">
              <Store className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#14171A]">
                Store mode
              </h1>
              <p className="text-sm text-[#5C6670]">
                Client-ready showroom display of your published timepieces.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setHideCostInStore((prev) => !prev)}
            className="inline-flex h-9 items-center gap-2 self-start rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-xs font-medium text-[#374151] hover:bg-[#F8FAFC] whitespace-nowrap cursor-pointer"
          >
            {hideCostInStore ? (
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{hideCostInStore ? 'Cost prices hidden' : 'Showing internal costs'}</span>
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {published.map((watch) => (
            <div
              key={watch.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E8ECEF] bg-white"
            >
              {watch.photos[0] && (
                <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#F1F3F5] bg-[#FAFBFB]">
                  <img
                    src={watch.photos[0]}
                    alt={`${watch.brand} ${watch.model}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-[#6B7280]">{watch.brand}</p>
                  <h2 className="mt-1 font-display text-lg font-bold text-[#14171A]">{watch.model}</h2>
                  <p className="mt-1 text-xs text-[#6B7280] tabular-nums">
                    {watch.reference} · {watch.scopeOfDelivery} · {watch.condition}
                  </p>
                </div>
                <div className="mt-6 flex items-baseline justify-between border-t border-[#F1F3F5] pt-4">
                  <span className="font-display text-xl font-bold text-[#067373] tabular-nums">
                    {formatEuro(watch.askingPrice)}
                  </span>
                  {!hideCostInStore && (
                    <span className="text-xs text-[#6B7280] tabular-nums">
                      Cost {formatEuro(watch.costPrice)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (route === 'channels') {
    return (
      <div className="mx-auto w-full max-w-[1160px] px-5 py-7 sm:px-8 sm:py-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
            <Radio className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#14171A]">
              Channels
            </h1>
            <p className="text-sm text-[#5C6670]">
              Connect marketplaces to automatically sync published KarobarDesk stock.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {channels.map((ch) => (
            <div
              key={ch.id}
              className="flex items-center justify-between gap-4 rounded-2xl border border-[#E8ECEF] bg-white p-5"
            >
              <div>
                <h2 className="font-display text-base font-semibold text-[#14171A]">{ch.name}</h2>
                <p className="mt-1 text-xs leading-relaxed text-[#5C6670]">{ch.description}</p>
              </div>
              <button
                type="button"
                onClick={() => onToggleChannel(ch.id)}
                className={`h-9 shrink-0 rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  ch.connected
                    ? 'border border-[#067373]/30 bg-[#E7F4F2] text-[#067373] hover:bg-[#D7ECE8]'
                    : 'bg-[#067373] text-white hover:bg-[#055E5E]'
                }`}
              >
                {ch.connected ? 'Connected' : 'Connect'}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (route === 'sales') {
    return (
      <div className="mx-auto w-full max-w-[1160px] px-5 py-7 sm:px-8 sm:py-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F3F2] text-[#067373]">
            <DollarSign className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#14171A]">
              Sales
            </h1>
            <p className="text-sm text-[#5C6670]">
              Completed transactions, recorded margins, and invoice statuses.
            </p>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto rounded-2xl border border-[#E8ECEF] bg-white">
          {sales.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <DollarSign className="mx-auto h-8 w-8 text-[#94A3B8]" aria-hidden="true" />
              <p className="mt-3 font-display text-sm font-semibold text-[#14171A]">
                No sales recorded in this period
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">
                Choose “Record sale” from any watch’s action menu in Inventory &gt; Watches.
              </p>
            </div>
          ) : (
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-[#EAECEF] bg-[#FAFAFB] text-[11px] font-semibold tracking-[0.04em] text-[#6B7280] uppercase">
                <tr>
                  <th className="px-5 py-3">Timepiece</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Sale Price</th>
                  <th className="px-5 py-3 text-right">Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F3F5]">
                {sales.map((sale) => (
                  <tr key={sale.id}>
                    <td className="px-5 py-3.5 font-semibold text-[#14171A]">{sale.watchTitle}</td>
                    <td className="px-4 py-3.5 text-xs text-[#525D68]">{sale.clientName}</td>
                    <td className="px-4 py-3.5 text-xs text-[#6B7280] tabular-nums">{sale.date}</td>
                    <td className="px-4 py-3.5 text-right font-semibold text-[#14171A] tabular-nums">
                      {formatEuro(sale.salePrice)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold text-[#15803D] tabular-nums">
                      +{formatEuro(sale.salePrice - sale.costPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  }

  if (route === 'analytics') {
    const totalRevenue = sales.reduce((sum, s) => sum + s.salePrice, 0);
    const totalProfit = sales.reduce((sum, s) => sum + (s.salePrice - s.costPrice), 0);
    const inventoryTotal = watches
      .filter((w) => w.status !== 'sold')
      .reduce((sum, w) => sum + w.askingPrice, 0);

    return (
      <div className="mx-auto w-full max-w-[1160px] px-5 py-7 sm:px-8 sm:py-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E7F4F2] text-[#067373]">
            <TrendingUp className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#14171A]">
              Analytics
            </h1>
            <p className="text-sm text-[#5C6670]">
              Real-time margin performance and capital allocation across stock.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E8ECEF] bg-white p-5">
            <p className="text-xs font-semibold text-[#6B7280]">GROSS REVENUE</p>
            <p className="mt-2 font-display text-2xl font-bold text-[#14171A] tabular-nums">
              {formatEuro(totalRevenue)}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E8ECEF] bg-white p-5">
            <p className="text-xs font-semibold text-[#6B7280]">REALIZED PROFIT</p>
            <p className="mt-2 font-display text-2xl font-bold text-[#15803D] tabular-nums">
              {formatEuro(totalProfit)}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E8ECEF] bg-white p-5">
            <p className="text-xs font-semibold text-[#6B7280]">ACTIVE CAPITAL IN STOCK</p>
            <p className="mt-2 font-display text-2xl font-bold text-[#14171A] tabular-nums">
              {formatEuro(inventoryTotal)}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (route === 'clients') {
    return (
      <div className="mx-auto w-full max-w-[1160px] px-5 py-7 sm:px-8 sm:py-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FCE7F3] text-[#DB2777]">
              <Users className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#14171A]">
                Clients &amp; Partners
              </h1>
              <p className="text-sm text-[#5C6670]">
                Collectors, VIP buyers, and trade partners.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenAddClient}
            className="inline-flex h-9 items-center gap-1.5 self-start rounded-lg bg-[#067373] px-3.5 text-xs font-semibold text-white hover:bg-[#055E5E] whitespace-nowrap cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add client</span>
          </button>
        </div>

        <div className="mt-6 rounded-2xl border border-[#E8ECEF] bg-white">
          {clients.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <Users className="mx-auto h-8 w-8 text-[#94A3B8]" aria-hidden="true" />
              <p className="mt-3 font-display text-sm font-semibold text-[#14171A]">
                No clients added yet
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">
                Add your first buyer or VIP collector to track leads and follow-ups.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#F1F3F5]">
              {clients.map((client) => (
                <div
                  key={client.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#14171A]">{client.name}</p>
                    <p className="text-xs text-[#6B7280]">{client.email}</p>
                  </div>
                  <div className="text-xs text-[#525D68]">
                    <span className="font-semibold text-[#067373]">{client.tier}</span>
                    {client.followUpDue && <span> · Follow-up due</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1160px] px-5 py-7 sm:px-8 sm:py-8">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#475569]">
            <Bell className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#14171A]">
              Notifications
            </h1>
            <p className="text-sm text-[#5C6670]">Recent account and inventory alerts.</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onMarkAllRead}
          className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-xs font-medium text-[#374151] hover:bg-[#F8FAFC] cursor-pointer"
        >
          Mark all read
        </button>
      </div>

      <div className="mt-6 divide-y divide-[#F1F3F5] overflow-hidden rounded-2xl border border-[#E8ECEF] bg-white">
        {notifications.map((item) => (
          <div
            key={item.id}
            className={`px-5 py-4 ${item.read ? 'bg-white' : 'bg-[#F4F9F8]'}`}
          >
            <div className="flex items-baseline justify-between gap-4">
              <p className="text-sm font-semibold text-[#14171A]">{item.title}</p>
              <span className="text-xs text-[#8B95A1] tabular-nums">{item.time}</span>
            </div>
            <p className="mt-1 text-xs text-[#5C6670]">{item.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
