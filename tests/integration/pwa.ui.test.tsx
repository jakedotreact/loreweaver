import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { OfflineIndicator } from '../../src/components/OfflineIndicator';
import { PWAInstallButton } from '../../src/components/PWAInstallButton';

const originalUserAgent = navigator.userAgent;
const originalOnLine = navigator.onLine;
const originalMatchMedia = window.matchMedia;

function setUserAgent(ua: string) {
  Object.defineProperty(window.navigator, 'userAgent', {
    value: ua,
    configurable: true,
  });
}

function setMatchMedia(matchesStandalone: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('display-mode: standalone') ? matchesStandalone : false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

function setOnLine(value: boolean) {
  Object.defineProperty(window.navigator, 'onLine', {
    value,
    configurable: true,
  });
}

afterEach(() => {
  setUserAgent(originalUserAgent);
  setOnLine(originalOnLine);
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: originalMatchMedia,
  });
});

describe('PWA install prompt and offline indicator', () => {
  it('hides install button when already running in standalone mode', () => {
    setMatchMedia(true);
    setUserAgent('Mozilla/5.0 (Android 14; Mobile; rv:130.0) Gecko/130.0 Firefox/130.0');

    const { container } = render(<PWAInstallButton variant="settings" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('triggers beforeinstallprompt and hides after acceptance', async () => {
    setMatchMedia(false);
    setUserAgent('Mozilla/5.0 (Linux; Android 14) Chrome/130.0.0.0 Mobile Safari/537.36');

    render(<PWAInstallButton variant="footer" />);
    expect(screen.queryByRole('button', { name: 'Install App' })).not.toBeInTheDocument();

    const prompt = vi.fn().mockResolvedValue(undefined);
    const event = new Event('beforeinstallprompt', { cancelable: true });
    Object.assign(event, {
      prompt,
      userChoice: Promise.resolve({ outcome: 'accepted', platform: 'web' }),
    });

    act(() => {
      window.dispatchEvent(event);
    });

    const installBtn = await screen.findByRole('button', { name: 'Install App' });
    fireEvent.click(installBtn);

    await waitFor(() => {
      expect(prompt).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole('button', { name: 'Install App' })).not.toBeInTheDocument();
    });
  });

  it('shows Firefox for Android guided install dialog and closes on Escape', () => {
    setMatchMedia(false);
    setUserAgent('Mozilla/5.0 (Android 14; Mobile; rv:130.0) Gecko/130.0 Firefox/130.0');

    render(<PWAInstallButton variant="footer" />);

    fireEvent.click(screen.getByRole('button', { name: 'Install App' }));
    const dialog = screen.getByRole('dialog', { name: 'Install on Android (Firefox)' });
    expect(dialog.textContent).toContain('Install');
    expect(dialog.textContent).toContain('Add to Home screen');

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(
      screen.queryByRole('dialog', { name: 'Install on Android (Firefox)' }),
    ).not.toBeInTheDocument();
  });

  it('shows iOS Safari guided install dialog on iPhone user agent', () => {
    setMatchMedia(false);
    setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1');

    render(<PWAInstallButton variant="settings" />);

    fireEvent.click(screen.getByRole('button', { name: 'Install on iOS' }));
    const dialog = screen.getByRole('dialog', { name: 'Install on iPhone / iPad' });
    expect(dialog.textContent).toContain('Share');
    expect(dialog.textContent).toContain('Add to Home Screen');

    fireEvent.click(screen.getByRole('button', { name: 'Got it' }));
    expect(
      screen.queryByRole('dialog', { name: 'Install on iPhone / iPad' }),
    ).not.toBeInTheDocument();
  });

  it('shows OfflineIndicator only while offline', () => {
    setOnLine(true);
    render(<OfflineIndicator raised />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    act(() => {
      setOnLine(false);
      window.dispatchEvent(new Event('offline'));
    });

    const banner = screen.getByRole('status');
    expect(banner.textContent).toContain('Offline');

    act(() => {
      setOnLine(true);
      window.dispatchEvent(new Event('online'));
    });

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
