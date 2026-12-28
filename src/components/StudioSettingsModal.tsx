import React, { useEffect } from 'react';
import { Monitor, Moon, Settings, Shield, Sun, Volume2, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useModalScrollLock } from '../hooks/useModalScrollLock';
import type { ResolvedTheme, ThemeMode } from '../hooks/useTheme';
import { ModelConfig, TtsVoiceName } from '../types/story';
import { ModelConfigPanel } from './ModelConfigPanel';
import { PWAInstallButton } from './PWAInstallButton';

interface StudioSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  modelConfig: ModelConfig;
  onChangeModelConfig: (next: ModelConfig) => void;
  preferredVoice: TtsVoiceName;
  onChangeVoice: (nextVoice: TtsVoiceName) => void;
  autoPlayNarration: boolean;
  onChangeAutoPlayNarration: (enabled: boolean) => void;
  onOpenAccountSettings: () => void;
  themeMode?: ThemeMode;
  systemTheme?: ResolvedTheme;
  onChangeThemeMode?: (mode: ThemeMode) => void;
}

const VOICE_OPTIONS: Array<{ id: TtsVoiceName; label: string }> = [
  { id: 'Charon', label: 'Charon — Warm Baritone' },
  { id: 'Kore', label: 'Kore — Clear Literary' },
  { id: 'Fenrir', label: 'Fenrir — Deep Dramatic' },
  { id: 'Puck', label: 'Puck — Lively Expressive' },
  { id: 'Zephyr', label: 'Zephyr — Calm Velvet' },
];

export const StudioSettingsModal: React.FC<StudioSettingsModalProps> = ({
  isOpen,
  onClose,
  modelConfig,
  onChangeModelConfig,
  preferredVoice,
  onChangeVoice,
  autoPlayNarration,
  onChangeAutoPlayNarration,
  onOpenAccountSettings,
  themeMode = 'system',
  systemTheme = 'light',
  onChangeThemeMode,
}) => {
  const { user } = useAuth();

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
      aria-labelledby="studio-settings-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl bg-white dark:bg-[#111827] border border-neutral-200 dark:border-[#263042] rounded-xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-200 dark:border-[#263042] flex items-start justify-between gap-4 shrink-0">
          <div className="flex items-start gap-3">
            <Settings className="w-5 h-5 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0 mt-1" />
            <div>
              <p className="text-xs text-[#6B7280] dark:text-[#94A3B8]">
                Narration, Playback &amp; Model Defaults
              </p>
              <h2
                id="studio-settings-heading"
                className="font-editorial text-xl sm:text-2xl font-semibold text-[#111827] dark:text-[#F1F5F9] mt-0.5"
              >
                Studio Settings
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close studio settings"
            className="p-2 text-[#6B7280] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC] hover:bg-neutral-100 dark:hover:bg-[#263042] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 overflow-y-auto overscroll-contain flex-1 min-h-0">
          {/* Appearance / Theme Section */}
          {onChangeThemeMode && (
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-neutral-100 dark:border-[#1E293B]">
                <div className="flex items-center gap-2">
                  {themeMode === 'dark' ? (
                    <Moon className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0" />
                  ) : themeMode === 'light' ? (
                    <Sun className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0" />
                  ) : (
                    <Monitor className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0" />
                  )}
                  <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9]">
                    Appearance
                  </h3>
                </div>
                {themeMode === 'system' && (
                  <span className="text-xs text-[#6B7280] dark:text-[#94A3B8]">
                    System detected: {systemTheme === 'dark' ? 'Dark' : 'Light'}
                  </span>
                )}
              </div>

              <div
                role="radiogroup"
                aria-label="Color theme"
                className="grid grid-cols-3 gap-1 p-1 bg-neutral-100 dark:bg-[#0B0F17] rounded-lg"
              >
                {(
                  [
                    { id: 'system', label: 'System', icon: Monitor },
                    { id: 'light', label: 'Light', icon: Sun },
                    { id: 'dark', label: 'Dark', icon: Moon },
                  ] as const
                ).map(({ id, label, icon: Icon }) => {
                  const selected = themeMode === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => onChangeThemeMode(id)}
                      className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selected
                          ? 'bg-white dark:bg-[#1E293B] text-[#111827] dark:text-[#F1F5F9] shadow-sm'
                          : 'text-[#6B7280] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      {label}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[#6B7280] dark:text-[#94A3B8]">
                System automatically follows your device light or dark appearance setting and updates live when it changes.
              </p>
            </section>
          )}

          {/* Narration & Playback Section */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-neutral-100 dark:border-[#1E293B]">
              <Volume2 className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0" />
              <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9]">
                Narration &amp; Playback
              </h3>
            </div>

            <div className="px-4 py-3 bg-neutral-50 dark:bg-[#161E2E] border border-neutral-200 dark:border-[#263042] rounded-lg text-xs text-[#4B5563] dark:text-[#CBD5E1] leading-relaxed">
              <span className="font-semibold text-[#111827] dark:text-[#F1F5F9]">
                Narration pre-computation is always on.
              </span>{' '}
              Scenes are automatically synthesized in the background so narration is ready immediately when you listen.
            </div>

            <label
              htmlFor="studio-autoplay-narration"
              className="flex items-start justify-between gap-4 p-4 border border-neutral-200 dark:border-[#263042] rounded-xl hover:border-neutral-300 dark:hover:border-[#475569] cursor-pointer transition-colors"
            >
              <div className="min-w-0">
                <span className="block text-sm font-medium text-[#111827] dark:text-[#F1F5F9]">
                  Automatically start playback when narration is ready
                </span>
                <span className="block text-xs text-[#6B7280] dark:text-[#94A3B8] mt-1 leading-relaxed">
                  When a newly generated or rewritten scene finishes pre-computing audio, begin reading it aloud automatically on success.
                </span>
              </div>
              <input
                id="studio-autoplay-narration"
                type="checkbox"
                checked={autoPlayNarration}
                onChange={(e) => onChangeAutoPlayNarration(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-neutral-300 dark:border-[#334155] text-[#1D4ED8] dark:text-[#60A5FA] focus:ring-[#1D4ED8] dark:focus:ring-[#60A5FA] shrink-0 cursor-pointer"
              />
            </label>

            <div>
              <label
                htmlFor="studio-tts-voice"
                className="block text-xs font-medium text-[#111827] dark:text-[#F1F5F9] mb-1"
              >
                Narrator Voice (Text-to-Speech)
              </label>
              <select
                id="studio-tts-voice"
                value={preferredVoice}
                onChange={(e) => onChangeVoice(e.target.value as TtsVoiceName)}
                className="w-full px-3 py-2 text-xs bg-white dark:bg-[#111827] border border-neutral-300 dark:border-[#334155] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] dark:focus:ring-[#60A5FA]"
              >
                {VOICE_OPTIONS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* AI Model Configuration */}
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9] pb-2 border-b border-neutral-100 dark:border-[#1E293B]">
              Narrative Model &amp; Reasoning
            </h3>
            <ModelConfigPanel config={modelConfig} onChange={onChangeModelConfig} />
          </section>

          {/* Persistence & Cloud Sync Link */}
          <section className="p-4 bg-neutral-50 dark:bg-[#161E2E] border border-neutral-200 dark:border-[#263042] rounded-xl flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <Shield className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#111827] dark:text-[#F1F5F9]">
                  {user ? `Synced to ${user.email || 'Google Account'}` : 'Saved locally in this browser'}
                </p>
                <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-0.5">
                  {user
                    ? 'Changes persist across sessions and devices in Firestore.'
                    : 'Sign in with Google OAuth to sync preferences and stories across devices.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAccountSettings();
              }}
              className="px-3 py-1.5 text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] bg-white dark:bg-[#111827] hover:bg-[#EFF6FF] dark:hover:bg-[#172554]/60 border border-[#BFDBFE] dark:border-[#1E40AF]/70 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {user ? 'Account & Models' : 'Sign In to Sync'}
            </button>
          </section>

          <PWAInstallButton variant="settings" />
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-neutral-200 dark:border-[#263042] bg-white dark:bg-[#111827] flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-sm font-medium text-white bg-[#1D4ED8] dark:bg-[#2563EB] hover:bg-[#1E40AF] dark:hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
