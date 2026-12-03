import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Building2,
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  Settings,
} from 'lucide-react';
import { DashboardRoute, NotificationItem } from './types';

interface DashboardHeaderProps {
  activeRoute: DashboardRoute;
  userFullName: string;
  userInitials: string;
  userEmail: string;
  notifications: NotificationItem[];
  onOpenMobileMenu: () => void;
  onNavigate: (route: DashboardRoute) => void;
  onOpenProfileModal: () => void;
  onMarkAllRead: () => void;
  onSignOut: () => void;
}

const ROUTE_BREADCRUMBS: Record<DashboardRoute, string[]> = {
  dashboard: ['Dealer', 'Dashboard'],
  'inventory-watches': ['Dealer', 'Inventory', 'Watches'],
  'store-mode': ['Dealer', 'Store mode'],
  channels: ['Dealer', 'Channels'],
  sales: ['Dealer', 'Sales'],
  analytics: ['Dealer', 'Analytics'],
  clients: ['Dealer', 'Clients & Partners'],
  settings: ['Dealer', 'Settings'],
  notifications: ['Dealer', 'Notifications'],
};

export function DashboardHeader({
  activeRoute,
  userFullName,
  userInitials,
  userEmail,
  notifications,
  onOpenMobileMenu,
  onNavigate,
  onOpenProfileModal,
  onMarkAllRead,
  onSignOut,
}: DashboardHeaderProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const crumbs = ROUTE_BREADCRUMBS[activeRoute];

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setProfileOpen(false);
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-14 w-full items-center justify-between gap-4 border-b border-[#EAECEF] bg-white px-4 sm:px-6">
      {/* Left: mobile drawer toggle + breadcrumb */}
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-[#525D68] hover:bg-[#F3F5F7] hover:text-[#14171A] lg:hidden cursor-pointer"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13.5px] truncate">
          {crumbs.map((crumb, index) => {
            const isLast = index === crumbs.length - 1;
            return (
              <span key={crumb} className="flex items-center gap-1.5 whitespace-nowrap">
                {index > 0 && (
                  <ChevronRight className="h-3.5 w-3.5 text-[#B0B8C1]" aria-hidden="true" />
                )}
                {isLast ? (
                  <span className="font-semibold text-[#14171A]">{crumb}</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate('dashboard')}
                    className="text-[#6B7280] transition-colors hover:text-[#14171A] cursor-pointer"
                  >
                    {crumb}
                  </button>
                )}
              </span>
            );
          })}
        </nav>
      </div>

      {/* Right: notification bell + user profile dropdown */}
      <div className="flex shrink-0 items-center gap-3">
        {/* Notifications popover */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
            aria-expanded={notifOpen}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg text-[#4B5563] transition-colors duration-150 hover:bg-[#F3F5F7] hover:text-[#14171A] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#067373] cursor-pointer"
          >
            <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="sr-only">{unreadCount} unread notifications</span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 z-30 mt-2 w-80 overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-[0_14px_34px_-10px_rgba(20,23,26,0.16)]">
              <div className="flex items-center justify-between border-b border-[#EAECEF] px-4 py-3">
                <span className="font-display text-sm font-semibold text-[#14171A]">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="text-xs font-medium text-[#067373] hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-72 divide-y divide-[#F1F3F5] overflow-y-auto">
                {notifications.map((item) => (
                  <div
                    key={item.id}
                    className={`px-4 py-3 text-left ${item.read ? 'bg-white' : 'bg-[#F4F9F8]'}`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-xs font-semibold text-[#14171A]">{item.title}</p>
                      <span className="shrink-0 text-[11px] text-[#8B95A1] tabular-nums">
                        {item.time}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#525D68]">{item.detail}</p>
                  </div>
                ))}
              </div>
              <div className="border-t border-[#EAECEF] bg-[#FAFAFB] px-4 py-2.5 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    onNavigate('notifications');
                  }}
                  className="text-xs font-medium text-[#067373] hover:underline cursor-pointer"
                >
                  View all notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            aria-expanded={profileOpen}
            aria-haspopup="menu"
            className="flex items-center gap-2.5 rounded-xl px-2 py-1 text-left transition-colors duration-150 hover:bg-[#F3F5F7] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#067373] cursor-pointer"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#067373] font-display text-xs font-semibold text-white">
              {userInitials}
            </span>
            <span className="hidden sm:block leading-tight">
              <span className="block text-[13px] font-semibold text-[#14171A] whitespace-nowrap">
                {userFullName}
              </span>
              <span className="block max-w-[170px] truncate text-[11.5px] text-[#6B7280]">
                {userEmail}
              </span>
            </span>
            <ChevronDown className="hidden h-3.5 w-3.5 text-[#8B95A1] sm:block" aria-hidden="true" />
          </button>

          {profileOpen && (
            <div
              role="menu"
              className="absolute right-0 z-30 mt-2 w-56 overflow-hidden rounded-xl border border-[#E5E7EB] bg-white p-1.5 shadow-[0_14px_34px_-10px_rgba(20,23,26,0.16)]"
            >
              <div className="border-b border-[#F1F3F5] px-3 py-2 sm:hidden">
                <p className="text-xs font-semibold text-[#14171A]">{userFullName}</p>
                <p className="truncate text-[11px] text-[#6B7280]">{userEmail}</p>
              </div>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setProfileOpen(false);
                  onOpenProfileModal();
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-[#374151] transition-colors hover:bg-[#F3F5F7] hover:text-[#14171A] cursor-pointer"
              >
                <Building2 className="h-4 w-4 text-[#6B7280]" aria-hidden="true" />
                <span>Business profile</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setProfileOpen(false);
                  onNavigate('settings');
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-[#374151] transition-colors hover:bg-[#F3F5F7] hover:text-[#14171A] cursor-pointer"
              >
                <Settings className="h-4 w-4 text-[#6B7280]" aria-hidden="true" />
                <span>Settings</span>
              </button>

              <div className="my-1 border-t border-[#F1F3F5]" />

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setProfileOpen(false);
                  onSignOut();
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-[#B91C1C] transition-colors hover:bg-[#FEF2F2] cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
