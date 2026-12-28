import React, { useEffect } from 'react';
import { Scale, X } from 'lucide-react';
import { useModalScrollLock } from '../hooks/useModalScrollLock';

interface ImpressumModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ImpressumModal: React.FC<ImpressumModalProps> = ({
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useModalScrollLock(isOpen);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 dark:bg-black/70 p-4 sm:p-6 overflow-hidden overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-labelledby="impressum-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl bg-white dark:bg-[#111827] border border-neutral-200 dark:border-[#263042] rounded-xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-200 dark:border-[#263042] flex items-start justify-between gap-4 shrink-0">
          <div className="flex items-start gap-3">
            <Scale className="w-5 h-5 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0 mt-1" />
            <div>
              <p className="text-xs text-[#6B7280] dark:text-[#94A3B8]">
                Informationen gemäß § 5 ECG &amp; Offenlegung gemäß § 25 MedienG
              </p>
              <h2
                id="impressum-heading"
                className="font-editorial text-xl sm:text-2xl font-semibold text-[#111827] dark:text-[#F1F5F9] mt-0.5"
              >
                Impressum
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Impressum schließen"
            className="p-1.5 text-[#6B7280] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC] hover:bg-neutral-100 dark:hover:bg-[#263042] rounded-lg transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 text-sm text-[#374151] dark:text-[#CBD5E1] leading-relaxed overflow-y-auto overscroll-contain flex-1 min-h-0">
          <section className="space-y-2">
            <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9]">
              Medieninhaber, Herausgeber und für den Inhalt verantwortliche Person
            </h3>
            <address className="not-italic bg-neutral-50 dark:bg-[#161E2E] border border-neutral-200 dark:border-[#263042] rounded-lg px-4 py-3 text-[#111827] dark:text-[#F1F5F9] space-y-2">
              <div>
                <p className="font-semibold">Jakob Mayer, BSc</p>
                <p>Hof 16</p>
                <p>4910 Pattigham</p>
                <p>Österreich (Austria)</p>
              </div>
              <p className="pt-2 border-t border-neutral-200 dark:border-[#263042] text-sm">
                <span className="text-[#6B7280] dark:text-[#94A3B8]">E-Mail: </span>
                <a
                  href="mailto:jakob.mayer@jakedot.net"
                  className="font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:underline break-all"
                >
                  jakob.mayer@jakedot.net
                </a>
              </p>
            </address>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9]">
              Grundlegende Richtung (Blattlinie) gemäß § 25 Abs. 4 MedienG
            </h3>
            <p>
              Folio &amp; Canon ist eine webbasierte Anwendung zum interaktiven
              Geschichtenerzählen, zur Verwaltung von Charakteren, Kapiteln und
              Weltwissen sowie zur kreativen Textbearbeitung.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9]">
              Haftung für Inhalte
            </h3>
            <p>
              Die Inhalte dieser Website werden mit größter Sorgfalt erstellt. Für die
              Richtigkeit, Vollständigkeit und Aktualität der Inhalte können wir jedoch
              keine Gewähr übernehmen. Insbesondere fiktionale, nutzergenerierte oder
              KI-gestützt erzeugte Texte innerhalb des Studios dienen ausschließlich
              kreativen Zwecken.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9]">
              Haftung für Links
            </h3>
            <p>
              Dieses Angebot kann Links zu externen Websites Dritter enthalten, auf deren
              Inhalte kein Einfluss besteht. Deshalb kann für diese fremden Inhalte auch
              keine Gewähr übernommen werden. Für die Inhalte der verlinkten Seiten ist
              stets der jeweilige Anbieter oder Betreiber verantwortlich. Bei
              Bekanntwerden von Rechtsverletzungen werden derartige Links umgehend
              entfernt.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9]">
              Urheberrecht
            </h3>
            <p>
              Die durch den Betreiber erstellten Inhalte, das Design und der Quellcode
              dieser Anwendung unterliegen dem österreichischen Urheberrecht. Eine
              Vervielfältigung, Bearbeitung, Verbreitung oder Verwertung außerhalb der
              Grenzen des Urheberrechts bedarf der schriftlichen Zustimmung des
              jeweiligen Erstellers.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9]">
              Verbraucherstreitbeilegung (AStG)
            </h3>
            <p>
              Wir sind weder verpflichtet noch bereit, an Streitbeilegungsverfahren vor
              einer Verbraucherschlichtungsstelle teilzunehmen.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-neutral-200 dark:border-[#263042] flex items-center justify-between gap-3 shrink-0 bg-neutral-50/60 dark:bg-[#0F172A]">
          <span className="text-xs text-[#6B7280] dark:text-[#94A3B8]">
            Stand: Österreichisches Recht (§ 5 ECG, § 25 MedienG)
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-medium text-[#111827] dark:text-[#F1F5F9] bg-white dark:bg-[#111827] border border-neutral-300 dark:border-[#334155] hover:bg-neutral-50 dark:hover:bg-[#1E293B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Schließen
          </button>
        </div>
      </div>
    </div>
  );
};
