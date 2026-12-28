import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TopNav } from '../../src/components/TopNav';
import { StudioSettingsModal } from '../../src/components/StudioSettingsModal';
import { THEME_STORAGE_KEY, useTheme } from '../../src/hooks/useTheme';

vi.mock('../../src/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: null,
  }),
}));

vi.mock('../../src/components/ModelConfigPanel', () => ({
  ModelConfigPanel: () => <div data-testid="mock-model-panel" />,
}));

function installMatchMediaMock(initialDark: boolean) {
  let matches = initialDark;
  const listeners = new Set<(event: MediaQueryListEvent) => void>();

  const mock = vi.fn().mockImplementation((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addEventListener: vi.fn((_event: string, cb: (event: MediaQueryListEvent) => void) => {
      listeners.add(cb);
    }),
    removeEventListener: vi.fn((_event: string, cb: (event: MediaQueryListEvent) => void) => {
      listeners.delete(cb);
    }),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));

  vi.stubGlobal('matchMedia', mock);

  return {
    setSystemDark(nextDark: boolean) {
      matches = nextDark;
      const evt = { matches: nextDark, media: '(prefers-color-scheme: dark)' } as MediaQueryListEvent;
      for (const cb of listeners) {
        cb(evt);
      }
    },
  };
}

describe('useTheme and theme UI controls', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = '';
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('auto-detects dark mode from system settings and updates live on OS change', () => {
    const media = installMatchMediaMock(true);

    const { result } = renderHook(() => useTheme());

    expect(result.current.themeMode).toBe('system');
    expect(result.current.systemTheme).toBe('dark');
    expect(result.current.resolvedTheme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.style.colorScheme).toBe('dark');

    act(() => {
      media.setSystemDark(false);
    });

    expect(result.current.systemTheme).toBe('light');
    expect(result.current.resolvedTheme).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.documentElement.style.colorScheme).toBe('light');
  });

  it('overrides system preference when user chooses explicit light or dark and persists choice', () => {
    const media = installMatchMediaMock(true);

    const { result } = renderHook(() => useTheme());
    expect(result.current.resolvedTheme).toBe('dark');

    act(() => {
      result.current.setThemeMode('light');
    });

    expect(result.current.themeMode).toBe('light');
    expect(result.current.resolvedTheme).toBe('light');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    // Changing OS preference should not override explicit 'light' mode
    act(() => {
      media.setSystemDark(false);
      media.setSystemDark(true);
    });
    expect(result.current.resolvedTheme).toBe('light');

    act(() => {
      result.current.cycleThemeMode();
    });
    expect(result.current.themeMode).toBe('dark');
    expect(result.current.resolvedTheme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    act(() => {
      result.current.cycleThemeMode();
    });
    expect(result.current.themeMode).toBe('system');
    expect(result.current.resolvedTheme).toBe('dark');
  });

  it('syncs theme mode across tabs via storage events', () => {
    installMatchMediaMock(false);
    const { result } = renderHook(() => useTheme());

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', { key: THEME_STORAGE_KEY, newValue: 'dark' }),
      );
    });

    expect(result.current.themeMode).toBe('dark');
    expect(result.current.resolvedTheme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('renders theme toggle button in TopNav and System/Light/Dark radios in StudioSettingsModal', () => {
    const onCycle = vi.fn();
    const onChangeTheme = vi.fn();

    render(
      <>
        <TopNav
          activeTab="discover"
          onSelectTab={() => {}}
          onOpenNewStory={() => {}}
          onOpenStudioSettings={() => {}}
          onOpenAccountSettings={() => {}}
          themeMode="system"
          resolvedTheme="dark"
          onCycleThemeMode={onCycle}
        />
        <StudioSettingsModal
          isOpen={true}
          onClose={() => {}}
          modelConfig={{ model: 'gemini-4-hydrogen', thinkingLevel: 'HIGH' }}
          onChangeModelConfig={() => {}}
          preferredVoice="Charon"
          onChangeVoice={() => {}}
          autoPlayNarration={false}
          onChangeAutoPlayNarration={() => {}}
          onOpenAccountSettings={() => {}}
          themeMode="system"
          systemTheme="dark"
          onChangeThemeMode={onChangeTheme}
        />
      </>,
    );

    const toggleBtn = screen.getByTestId('theme-toggle-btn');
    expect(toggleBtn).toHaveAttribute('aria-label', expect.stringMatching(/System \(Dark\)/));
    fireEvent.click(toggleBtn);
    expect(onCycle).toHaveBeenCalledTimes(1);

    expect(screen.getByText(/System detected: Dark/i)).toBeInTheDocument();
    const darkRadio = screen.getByRole('radio', { name: 'Dark' });
    expect(darkRadio).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(darkRadio);
    expect(onChangeTheme).toHaveBeenCalledWith('dark');
  });
});
