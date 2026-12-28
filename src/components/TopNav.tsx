import React from 'react';
import { LogIn, Monitor, Moon, Settings, Sun, User as UserIcon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import type { ResolvedTheme, ThemeMode } from '../hooks/useTheme';

export type WorkspaceTab =
  | 'discover'
  | 'story'
  | 'chapters'
  | 'characters'
  | 'cross-index'
  | 'save-points';

interface TopNavProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onOpenNewStory: () => void;
  onOpenStudioSettings: () => void;
  onOpenAccountSettings: () => void;
  accountUsername?: string;
  themeMode?: ThemeMode;
  resolvedTheme?: ResolvedTheme;
  onCycleThemeMode?: () => void;
}

const NAV_ITEMS: Array<{ id: WorkspaceTab; label: string }> = [
  { id: 'discover', label: 'Discover' },
  { id: 'story', label: 'Story' },
  { id: 'chapters', label: 'Chapters' },
  { id: 'characters', label: 'Characters' },
  { id: 'cross-index', label: 'Cross-Index' },
  { id: 'save-points', label: 'Save Points' },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  onSelectTab,
  onOpenNewStory,
  onOpenStudioSettings,
  onOpenAccountSettings,
  accountUsername,
  themeMode = 'system',
  resolvedTheme = 'light',
  onCycleThemeMode,
}) => {
  const { user } = useAuth();

  const accountTooltip = user
    ? `Account (${accountUsername || user.displayName || 'Signed in'})`
    : accountUsername
      ? `Account (${accountUsername})`
      : 'Account & Sign In';

  const nextThemeLabel =
    themeMode === 'system' ? 'Light' : themeMode === 'light' ? 'Dark' : 'System';
  const themeTooltip =
    themeMode === 'system'
      ? `Theme: System (${resolvedTheme === 'dark' ? 'Dark' : 'Light'}) — switch to ${nextThemeLabel}`
      : `Theme: ${themeMode === 'dark' ? 'Dark' : 'Light'} — switch to ${nextThemeLabel}`;

  return (
    <header className="sticky top-0 z-30 bg-white dark:bg-[#111827] border-b border-neutral-200 dark:border-[#263042]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('discover')}
          className="font-editorial text-xl font-semibold tracking-tight text-[#111827] dark:text-[#F1F5F9] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] dark:focus-visible:ring-[#60A5FA] rounded-sm"
        >
          Folio &amp; Canon
        </button>

        {/* Zone 2: Navigation links */}
        <nav
          aria-label="Primary Workspace"
          className="flex items-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] dark:focus-visible:ring-[#60A5FA] ${
                  isActive
                    ? 'text-[#111827] dark:text-[#F1F5F9]'
                    : 'text-[#6B7280] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F1F5F9]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[#1D4ED8] dark:bg-[#60A5FA]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme Toggle, Studio Settings Gear, Icon-only Account Button & New Story */}
        <div className="flex items-center gap-2.5 shrink-0">
          {onCycleThemeMode && (
            <button
              type="button"
              onClick={onCycleThemeMode}
              aria-label={themeTooltip}
              title={themeTooltip}
              data-testid="theme-toggle-btn"
              className="p-2 text-[#4B5563] dark:text-[#CBD5E1] hover:text-[#111827] dark:hover:text-[#F1F5F9] bg-white dark:bg-[#161E2E] hover:bg-neutral-50 dark:hover:bg-[#1F2937] border border-neutral-300 dark:border-[#334155] rounded-lg transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] dark:focus-visible:ring-[#60A5FA] cursor-pointer"
            >
              {themeMode === 'system' ? (
                <Monitor className="w-4 h-4" />
              ) : themeMode === 'dark' ? (
                <Moon className="w-4 h-4 text-[#60A5FA]" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenStudioSettings}
            aria-label="Studio settings"
            title="Studio settings"
            className="p-2 text-[#4B5563] dark:text-[#CBD5E1] hover:text-[#111827] dark:hover:text-[#F1F5F9] bg-white dark:bg-[#161E2E] hover:bg-neutral-50 dark:hover:bg-[#1F2937] border border-neutral-300 dark:border-[#334155] rounded-lg transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] dark:focus-visible:ring-[#60A5FA] cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onOpenAccountSettings}
            aria-label={accountTooltip}
            title={accountTooltip}
            data-testid="account-icon-btn"
            className="p-2 text-[#4B5563] dark:text-[#CBD5E1] hover:text-[#111827] dark:hover:text-[#F1F5F9] bg-white dark:bg-[#161E2E] hover:bg-neutral-50 dark:hover:bg-[#1F2937] border border-neutral-300 dark:border-[#334155] rounded-lg transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] dark:focus-visible:ring-[#60A5FA] cursor-pointer"
          >
            {user ? (
              <UserIcon className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
            ) : (
              <LogIn className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
            )}
          </button>
          <button
            type="button"
            onClick={onOpenNewStory}
            className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] dark:bg-[#2563EB] hover:bg-[#1E40AF] dark:hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] dark:focus-visible:ring-[#60A5FA] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#111827]"
          >
            New Story
          </button>
        </div>
      </div>
    </header>
  );
};
