import { useEffect, useState } from 'react';
import {
  deleteWatchesInSupabase,
  fetchWorkspaceData,
  insertClientInSupabase,
  insertSaleInSupabase,
  updateWatchesStatusInSupabase,
  upsertDealerProfileInSupabase,
  upsertWatchInSupabase,
  upsertWatchesInSupabase,
} from '../lib/supabaseData';
import { AuthSession } from '../utils/authStorage';
import { DashboardHeader } from './DashboardHeader';
import { DashboardOverview } from './DashboardOverview';
import {
  AddClientModal,
  AddWatchModal,
  BusinessProfileModal,
  PrintLabelModal,
  WatchFormPayload,
} from './Modals';
import { SettingsView } from './SettingsView';
import { Sidebar } from './Sidebar';
import { SubPages } from './SubPages';
import { WatchesView } from './WatchesView';
import {
  BusinessProfile,
  ChannelItem,
  ClientRecord,
  DashboardRoute,
  INITIAL_CHANNELS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PROFILE,
  INITIAL_WATCHES,
  NotificationItem,
  SaleRecord,
  TimeRange,
  WatchItem,
  WatchStatus,
  deriveUserIdentity,
  formatNextStockNo,
} from './types';

interface DealerWorkspaceProps {
  session: AuthSession;
  onSignOut: () => void;
  onOpenHelp: () => void;
}

export function DealerWorkspace({ session, onSignOut, onOpenHelp }: DealerWorkspaceProps) {
  const identity = deriveUserIdentity(session.email);

  const [activeRoute, setActiveRoute] = useState<DashboardRoute>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [timeRange, setTimeRange] = useState<TimeRange>('30d');
  const [lastUpdatedLabel, setLastUpdatedLabel] = useState('as of just now');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [watches, setWatches] = useState<WatchItem[]>(INITIAL_WATCHES);
  const [sales, setSales] = useState<SaleRecord[]>([]);
  const [channels, setChannels] = useState<ChannelItem[]>(INITIAL_CHANNELS);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [profile, setProfile] = useState<BusinessProfile>(() => ({
    ...INITIAL_PROFILE,
    fullName: session.fullName ?? INITIAL_PROFILE.fullName,
    companyName: session.companyName ?? INITIAL_PROFILE.companyName,
  }));
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  const [watchModalOpen, setWatchModalOpen] = useState(false);
  const [editingWatch, setEditingWatch] = useState<WatchItem | null>(null);
  const [printLabelWatch, setPrintLabelWatch] = useState<WatchItem | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [addClientOpen, setAddClientOpen] = useState(false);

  useEffect(() => {
    if (!session.userId) return;
    let active = true;

    void fetchWorkspaceData(session.userId).then((snapshot) => {
      if (!active || !snapshot) return;
      if (snapshot.watches && snapshot.watches.length > 0) {
        setWatches(snapshot.watches);
      }
      if (snapshot.sales) {
        setSales(snapshot.sales);
      }
      if (snapshot.clients) {
        setClients(snapshot.clients);
      }
      if (snapshot.profile) {
        setProfile(snapshot.profile);
      }
    });

    return () => {
      active = false;
    };
  }, [session.userId]);

  async function handleRefresh() {
    if (isRefreshing) return;
    setIsRefreshing(true);

    if (session.userId) {
      const snapshot = await fetchWorkspaceData(session.userId);
      if (snapshot) {
        if (snapshot.watches && snapshot.watches.length > 0) {
          setWatches(snapshot.watches);
        }
        if (snapshot.sales) setSales(snapshot.sales);
        if (snapshot.clients) setClients(snapshot.clients);
        if (snapshot.profile) setProfile(snapshot.profile);
      }
      const nowStr = new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      }).format(new Date());
      setLastUpdatedLabel(`as of ${nowStr}`);
      setIsRefreshing(false);
      return;
    }

    window.setTimeout(() => {
      const nowStr = new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      }).format(new Date());
      setLastUpdatedLabel(`as of ${nowStr}`);
      setIsRefreshing(false);
    }, 350);
  }

  function handleOpenAddWatch() {
    setEditingWatch(null);
    setWatchModalOpen(true);
  }

  function handleEditWatch(watch: WatchItem) {
    setEditingWatch(watch);
    setWatchModalOpen(true);
  }

  function handleSaveWatch(payload: WatchFormPayload, editingId?: string) {
    if (editingId) {
      setWatches((prev) =>
        prev.map((w) => {
          if (w.id !== editingId) return w;
          const updated = { ...w, ...payload };
          void upsertWatchInSupabase(updated, session.userId);
          return updated;
        }),
      );
      return;
    }

    setWatches((prev) => {
      const stockNo = formatNextStockNo(prev);
      const created: WatchItem = {
        ...payload,
        id: `W-${stockNo}-${Date.now()}`,
        stockNo,
        createdAt: Date.now(),
      };
      void upsertWatchInSupabase(created, session.userId);
      return [created, ...prev];
    });

    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title: payload.status === 'draft' ? 'Watch saved to draft' : 'Watch added to inventory',
        detail:
          payload.status === 'draft'
            ? `${payload.brand} ${payload.model} was saved to Drafts so you can finish it later.`
            : `${payload.brand} ${payload.model} listed at €${Math.round(
                payload.askingPrice,
              ).toLocaleString('en-US')}.`,
        time: 'Just now',
        read: false,
      },
      ...prev,
    ]);
  }

  function handleSetWatchStatus(watchId: string, status: WatchStatus) {
    setWatches((prev) => prev.map((w) => (w.id === watchId ? { ...w, status } : w)));
    void updateWatchesStatusInSupabase([watchId], status, session.userId);
  }

  function handleRecordSaleFromWatch(watch: WatchItem) {
    if (watch.status === 'sold') return;
    const today = new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date());

    const saleRecord: SaleRecord = {
      id: `S-${Date.now()}`,
      watchTitle: `${watch.brand} ${watch.model}`,
      clientName: clients[0]?.name ?? 'Walk-in Collector',
      salePrice: watch.askingPrice,
      costPrice: watch.costPrice,
      date: today,
      invoiced: true,
    };

    setSales((prev) => [saleRecord, ...prev]);
    void insertSaleInSupabase(saleRecord, session.userId);

    setWatches((prev) =>
      prev.map((w) => (w.id === watch.id ? { ...w, status: 'sold' } : w)),
    );
    void updateWatchesStatusInSupabase([watch.id], 'sold', session.userId);

    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title: 'Sale recorded',
        detail: `${watch.brand} ${watch.model} sold for €${Math.round(
          watch.askingPrice,
        ).toLocaleString('en-US')}.`,
        time: 'Just now',
        read: false,
      },
      ...prev,
    ]);
  }

  function handleDuplicateWatch(watch: WatchItem) {
    setWatches((prev) => {
      const stockNo = formatNextStockNo(prev);
      const duplicate: WatchItem = {
        ...watch,
        id: `W-${stockNo}-${Date.now()}`,
        stockNo,
        status: 'published',
        photos: [...watch.photos],
        createdAt: Date.now(),
      };
      void upsertWatchInSupabase(duplicate, session.userId);
      return [duplicate, ...prev];
    });
  }

  function handleDeleteWatch(watchId: string) {
    setWatches((prev) => prev.filter((w) => w.id !== watchId));
    void deleteWatchesInSupabase([watchId], session.userId);
  }

  function handleBulkUpdateStatus(ids: string[], status: WatchStatus) {
    setWatches((prev) =>
      prev.map((w) => (ids.includes(w.id) ? { ...w, status } : w)),
    );
    void updateWatchesStatusInSupabase(ids, status, session.userId);
  }

  function handleBulkDelete(ids: string[]) {
    setWatches((prev) => prev.filter((w) => !ids.includes(w.id)));
    void deleteWatchesInSupabase(ids, session.userId);
  }

  function handleImportWatches(
    items: Array<Pick<WatchItem, 'brand' | 'model' | 'reference' | 'askingPrice' | 'costPrice'>>,
  ) {
    setWatches((prev) => {
      let nextList = [...prev];
      const imported: WatchItem[] = [];
      items.forEach((item, index) => {
        const stockNo = formatNextStockNo(nextList);
        const created: WatchItem = {
          id: `W-${stockNo}-${Date.now()}-${index}`,
          stockNo,
          brand: item.brand,
          model: item.model,
          reference: item.reference,
          year: null,
          scopeOfDelivery: 'Full set',
          condition: 'New',
          dial: '',
          costPrice: item.costPrice,
          askingPrice: item.askingPrice,
          businessUnit: '',
          status: 'published',
          photoTargetSet: false,
          intakeChecked: false,
          serviceAssessed: false,
          photos: [],
          createdAt: Date.now() + index,
        };
        imported.push(created);
        nextList = [created, ...nextList];
      });
      void upsertWatchesInSupabase(imported, session.userId);
      return nextList;
    });
  }

  function handleToggleChannel(channelId: string) {
    setChannels((prev) =>
      prev.map((ch) =>
        ch.id === channelId ? { ...ch, connected: !ch.connected } : ch,
      ),
    );
  }

  function handleAddClient(client: Omit<ClientRecord, 'id'>) {
    const created: ClientRecord = { ...client, id: `C-${Date.now()}` };
    setClients((prev) => [created, ...prev]);
    void insertClientInSupabase(created, session.userId);
  }

  function handleSaveProfile(updated: BusinessProfile) {
    setProfile(updated);
    void upsertDealerProfileInSupabase(updated, session.userId);
    setNotifications((prev) =>
      prev.map((n) => (n.id === 'n-1' ? { ...n, read: true } : n)),
    );
  }

  function handleMarkAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  const unreadNotifications = notifications.filter((n) => !n.read).length;
  const effectiveFullName = profile.fullName.trim() || identity.fullName;
  const effectiveNameParts = effectiveFullName.split(/\s+/).filter(Boolean);
  const effectiveFirstName = effectiveNameParts[0] || identity.firstName;
  const effectiveInitials =
    effectiveNameParts.length >= 2
      ? `${effectiveNameParts[0][0]}${effectiveNameParts[1][0]}`.toUpperCase()
      : effectiveFirstName.slice(0, 2).toUpperCase();

  return (
    <div className="flex min-h-screen w-full bg-white text-[#14171A]">
      <Sidebar
        activeRoute={activeRoute}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        unreadNotifications={unreadNotifications}
        logoUrl={profile.logoUrl}
        onSelectRoute={setActiveRoute}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenHelp={onOpenHelp}
      />

      <div className="flex min-w-0 flex-1 flex-col bg-white">
        <DashboardHeader
          activeRoute={activeRoute}
          userFullName={effectiveFullName}
          userInitials={effectiveInitials}
          userEmail={session.email}
          notifications={notifications}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={setActiveRoute}
          onOpenProfileModal={() => setProfileModalOpen(true)}
          onMarkAllRead={handleMarkAllRead}
          onSignOut={onSignOut}
        />

        <main className="flex flex-1 flex-col bg-white">
          {activeRoute === 'dashboard' ? (
            <DashboardOverview
              firstName={effectiveFirstName}
              timeRange={timeRange}
              lastUpdatedLabel={lastUpdatedLabel}
              isRefreshing={isRefreshing}
              watches={watches}
              sales={sales}
              channels={channels}
              clients={clients}
              onTimeRangeChange={setTimeRange}
              onRefresh={handleRefresh}
              onOpenAddWatch={handleOpenAddWatch}
              onNavigate={setActiveRoute}
            />
          ) : activeRoute === 'inventory-watches' ? (
            <WatchesView
              watches={watches}
              onOpenAddWatch={handleOpenAddWatch}
              onEditWatch={handleEditWatch}
              onRecordSale={handleRecordSaleFromWatch}
              onSetWatchStatus={handleSetWatchStatus}
              onDuplicateWatch={handleDuplicateWatch}
              onPrintLabel={(watch) => setPrintLabelWatch(watch)}
              onDeleteWatch={handleDeleteWatch}
              onBulkUpdateStatus={handleBulkUpdateStatus}
              onBulkDelete={handleBulkDelete}
              onImportWatches={handleImportWatches}
            />
          ) : activeRoute === 'settings' ? (
            <SettingsView
              userEmail={session.email}
              defaultFullName={identity.fullName}
              profile={profile}
              currencyLocked={watches.length > 0 || sales.length > 0}
              onSaveProfile={handleSaveProfile}
              onLogoChange={(nextLogo) =>
                setProfile((prev) => {
                  const updated = { ...prev, logoUrl: nextLogo };
                  void upsertDealerProfileInSupabase(updated, session.userId);
                  return updated;
                })
              }
              onOpenHelp={onOpenHelp}
              onSignOut={onSignOut}
            />
          ) : (
            <SubPages
              route={activeRoute}
              watches={watches}
              sales={sales}
              channels={channels}
              clients={clients}
              notifications={notifications}
              onToggleChannel={handleToggleChannel}
              onOpenAddClient={() => setAddClientOpen(true)}
              onMarkAllRead={handleMarkAllRead}
            />
          )}
        </main>
      </div>

      <AddWatchModal
        open={watchModalOpen}
        editingWatch={editingWatch}
        onClose={() => {
          setWatchModalOpen(false);
          setEditingWatch(null);
        }}
        onSave={handleSaveWatch}
      />

      <PrintLabelModal
        watch={printLabelWatch}
        onClose={() => setPrintLabelWatch(null)}
      />

      <BusinessProfileModal
        open={profileModalOpen}
        profile={profile}
        onClose={() => setProfileModalOpen(false)}
        onSave={handleSaveProfile}
      />

      <AddClientModal
        open={addClientOpen}
        onClose={() => setAddClientOpen(false)}
        onSave={handleAddClient}
      />
    </div>
  );
}
