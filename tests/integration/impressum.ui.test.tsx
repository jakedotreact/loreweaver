import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ImpressumModal } from '../../src/components/ImpressumModal';

describe('ImpressumModal (Austrian legal notice)', () => {
  it('renders responsible person details and statutory sections, and closes on button or Escape', () => {
    const onClose = vi.fn();

    render(<ImpressumModal isOpen onClose={onClose} />);

    const dialog = screen.getByRole('dialog', { name: 'Impressum' });
    expect(dialog).toBeInTheDocument();
    expect(dialog.textContent).toContain('Jakob Mayer, BSc');
    expect(dialog.textContent).toContain('Hof 16');
    expect(dialog.textContent).toContain('4910 Pattigham');
    expect(dialog.textContent).toContain('Austria');
    expect(dialog.textContent).toContain('§ 5 ECG');
    expect(dialog.textContent).toContain('§ 25 MedienG');
    const emailLink = screen.getByRole('link', { name: 'jakob.mayer@jakedot.net' });
    expect(emailLink).toHaveAttribute('href', 'mailto:jakob.mayer@jakedot.net');

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Schließen' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('does not render when closed', () => {
    render(<ImpressumModal isOpen={false} onClose={vi.fn()} />);
    expect(screen.queryByRole('dialog', { name: 'Impressum' })).not.toBeInTheDocument();
  });
});
