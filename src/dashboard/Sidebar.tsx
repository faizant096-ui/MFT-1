import { useState } from 'react';
import {
  Bell,
  ChevronDown,
  ChevronRight,
  DollarSign,
  HelpCircle,
  LayoutGrid,
  Package,
  PanelLeft,
  Settings,
  Store,
  TrendingUp,
  X,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { DashboardRoute } from './types';

interface SidebarProps {
  activeRoute: DashboardRoute;
  collapsed: boolean;
  mobileOpen: boolean;
  unreadNotifications: number;
  logoUrl: string | null;
  onSelectRoute: (route: DashboardRoute) => void;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onOpenHelp: () => void;
}

const INVENTORY_CHILDREN: Array<{ route: DashboardRoute; label: string }> = [
  { route: 'inventory-watches', label: 'Watches' },
];

export function Sidebar({
  activeRoute,
  collapsed,
  mobileOpen,
  unreadNotifications,
  logoUrl,
  onSelectRoute,
  onToggleCollapse,
  onCloseMobile,
  onOpenHelp,
}: SidebarProps) {
  const [inventoryExpanded, setInventoryExpanded] = useState(true);

  const isInventoryActive = activeRoute.startsWith('inventory-');

  function handleNavigate(route: DashboardRoute) {
    onSelectRoute(route);
    onCloseMobile();
  }

  const navContent = (isCompact: boolean) => (
    <div className="flex h-full flex-col bg-[#FCFCFC] text-[#374151]">
      {/* Brand header */}
      <div
        className={`flex h-14 shrink-0 items-center justify-between border-b border-[#EAECEF] ${
          isCompact ? 'px-2' : 'px-4'
        }`}
      >
        <button
          type="button"
          onClick={() => handleNavigate('dashboard')}
          className="flex min-w-0 items-center gap-2 overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#067373] cursor-pointer"
        >
          <span
            className={`flex shrink-0 items-center justify-center overflow-hidden rounded-lg ${
              isCompact ? 'h-6 w-6' : 'h-7 w-7'
            }`}
          >
            {logoUrl ? (
              <img
                src={logoUrl}
                alt="Business logo"
                referrerPolicy="no-referrer"
                className="h-full w-full object-contain"
              />
            ) : (
              <BrandMark className="h-full w-full" />
            )}
          </span>
          {!isCompact && (
            <span className="font-display text-[15px] font-bold tracking-[-0.02em] text-[#14171A] whitespace-nowrap">
              KarobarDesk
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={mobileOpen ? onCloseMobile : onToggleCollapse}
          aria-label={mobileOpen ? 'Close navigation' : 'Toggle sidebar'}
          className={`flex shrink-0 items-center justify-center rounded-lg text-[#6B7280] transition-colors duration-150 hover:bg-[#F3F4F6] hover:text-[#14171A] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#067373] cursor-pointer ${
            isCompact ? 'h-7 w-7' : 'h-8 w-8'
          }`}
        >
          {mobileOpen ? (
            <X className="h-4 w-4" aria-hidden="true" />
          ) : (
            <PanelLeft className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Navigation groups */}
      <nav aria-label="Dealer workspace navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {/* Main */}
        <div>
          {!isCompact && (
            <p className="mb-1.5 px-2.5 text-[11px] font-medium text-[#8B95A1]">Main</p>
          )}
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => handleNavigate('dashboard')}
              title={isCompact ? 'Dashboard' : undefined}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] transition-colors duration-150 cursor-pointer ${
                activeRoute === 'dashboard'
                  ? 'bg-[#EAF3F2] font-semibold text-[#067373]'
                  : 'font-medium text-[#3D4650] hover:bg-[#F3F5F7] hover:text-[#14171A]'
              }`}
            >
              <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!isCompact && <span className="truncate whitespace-nowrap">Dashboard</span>}
            </button>

            {/* Inventory tree */}
            <div>
              <button
                type="button"
                onClick={() => {
                  if (isCompact) {
                    handleNavigate('inventory-watches');
                  } else {
                    setInventoryExpanded((prev) => !prev);
                  }
                }}
                aria-expanded={!isCompact ? inventoryExpanded : undefined}
                title={isCompact ? 'Inventory' : undefined}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[13.5px] transition-colors duration-150 cursor-pointer ${
                  isInventoryActive
                    ? 'bg-[#EAF3F2]/70 font-semibold text-[#067373]'
                    : 'font-medium text-[#3D4650] hover:bg-[#F3F5F7] hover:text-[#14171A]'
                }`}
              >
                <span className="flex items-center gap-2.5 overflow-hidden">
                  <Package className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {!isCompact && <span className="truncate whitespace-nowrap">Inventory</span>}
                </span>
                {!isCompact &&
                  (inventoryExpanded ? (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#8B95A1]" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#8B95A1]" aria-hidden="true" />
                  ))}
              </button>

              {!isCompact && inventoryExpanded && (
                <div className="mt-0.5 ml-6 space-y-0.5 pl-2">
                  {INVENTORY_CHILDREN.map((child) => {
                    const active = activeRoute === child.route;
                    return (
                      <button
                        key={child.route}
                        type="button"
                        onClick={() => handleNavigate(child.route)}
                        className={`flex w-full items-center rounded-md px-2.5 py-1.5 text-[13px] transition-colors duration-150 cursor-pointer ${
                          active
                            ? 'bg-[#EAF3F2] font-semibold text-[#067373]'
                            : 'font-normal text-[#525D68] hover:bg-[#F3F5F7] hover:text-[#14171A]'
                        }`}
                      >
                        <span className="truncate whitespace-nowrap">{child.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleNavigate('store-mode')}
              title={isCompact ? 'Store mode' : undefined}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] transition-colors duration-150 cursor-pointer ${
                activeRoute === 'store-mode'
                  ? 'bg-[#EAF3F2] font-semibold text-[#067373]'
                  : 'font-medium text-[#3D4650] hover:bg-[#F3F5F7] hover:text-[#14171A]'
              }`}
            >
              <Store className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!isCompact && <span className="truncate whitespace-nowrap">Store mode</span>}
            </button>
          </div>
        </div>

        {/* Sales */}
        <div>
          {!isCompact && (
            <p className="mb-1.5 px-2.5 text-[11px] font-medium text-[#8B95A1]">Sales</p>
          )}
          <div className="space-y-0.5">
            {(
              [
                { route: 'sales', label: 'Sales', Icon: DollarSign },
                { route: 'analytics', label: 'Analytics', Icon: TrendingUp },
              ] as const
            ).map(({ route, label, Icon }) => {
              const active = activeRoute === route;
              return (
                <button
                  key={route}
                  type="button"
                  onClick={() => handleNavigate(route)}
                  title={isCompact ? label : undefined}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[13.5px] transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'bg-[#EAF3F2] font-semibold text-[#067373]'
                      : 'font-medium text-[#3D4650] hover:bg-[#F3F5F7] hover:text-[#14171A]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 overflow-hidden">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {!isCompact && <span className="truncate whitespace-nowrap">{label}</span>}
                  </span>
                  {!isCompact && (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#9CA3AF]" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Account */}
        <div>
          {!isCompact && (
            <p className="mb-1.5 px-2.5 text-[11px] font-medium text-[#8B95A1]">Account</p>
          )}
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => handleNavigate('settings')}
              title={isCompact ? 'Settings' : undefined}
              className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[13.5px] transition-colors duration-150 cursor-pointer ${
                activeRoute === 'settings'
                  ? 'bg-[#EAF3F2] font-semibold text-[#067373]'
                  : 'font-medium text-[#3D4650] hover:bg-[#F3F5F7] hover:text-[#14171A]'
              }`}
            >
              <span className="flex items-center gap-2.5 overflow-hidden">
                <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!isCompact && <span className="truncate whitespace-nowrap">Settings</span>}
              </span>
              {!isCompact && (
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#9CA3AF]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleNavigate('notifications')}
              title={isCompact ? 'Notifications' : undefined}
              className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[13.5px] transition-colors duration-150 cursor-pointer ${
                activeRoute === 'notifications'
                  ? 'bg-[#EAF3F2] font-semibold text-[#067373]'
                  : 'font-medium text-[#3D4650] hover:bg-[#F3F5F7] hover:text-[#14171A]'
              }`}
            >
              <span className="flex items-center gap-2.5 overflow-hidden">
                <Bell className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!isCompact && <span className="truncate whitespace-nowrap">Notifications</span>}
              </span>
              {!isCompact && unreadNotifications > 0 && (
                <span className="text-xs font-semibold text-[#067373] tabular-nums">
                  {unreadNotifications}
                </span>
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Bottom Help & Support */}
      <div className="shrink-0 border-t border-[#EAECEF] px-3 py-3">
        <button
          type="button"
          onClick={() => {
            onOpenHelp();
            onCloseMobile();
          }}
          title={isCompact ? 'Help & support' : undefined}
          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-[#525D68] transition-colors duration-150 hover:bg-[#F3F5F7] hover:text-[#14171A] cursor-pointer"
        >
          <HelpCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!isCompact && <span className="truncate whitespace-nowrap">Help & support</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-[#EAECEF] lg:block transition-[width] duration-200 ${
          collapsed ? 'w-[68px]' : 'w-[228px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{navContent(collapsed)}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-[#14171A]/35 backdrop-blur-[1px]"
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[260px] max-w-[82vw] border-r border-[#EAECEF] bg-[#FCFCFC] shadow-xl">
            {navContent(false)}
          </aside>
        </div>
      )}
    </>
  );
}
