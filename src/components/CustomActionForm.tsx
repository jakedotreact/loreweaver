import React, { forwardRef, useCallback, useImperativeHandle, useRef, useState } from 'react';
import { Send, Square } from 'lucide-react';
import { DictaquillButton } from './DictaquillButton';

export interface CustomActionFormHandle {
  setTextAndFocus: (text: string) => void;
}

interface CustomActionFormProps {
  disabled: boolean;
  contextHint: string;
  onSubmitAction: (action: string) => void;
  onCancel?: () => void;
}

/**
 * Fully uncontrolled prompt form with no typing event handler so the browser
 * handles input natively. Validation runs only when Continue Story is pressed.
 */
export const CustomActionForm = React.memo(
  forwardRef<CustomActionFormHandle, CustomActionFormProps>(
    function CustomActionForm({ disabled, contextHint, onSubmitAction, onCancel }, ref) {
      const [emptyError, setEmptyError] = useState(false);
      const textareaRef = useRef<HTMLTextAreaElement>(null);

      useImperativeHandle(ref, () => ({
        setTextAndFocus(text: string) {
          const el = textareaRef.current;
          if (el) {
            el.value = text;
          }
          if (text.trim()) {
            setEmptyError(false);
          }
          requestAnimationFrame(() => {
            const target = textareaRef.current;
            if (!target) return;
            target.focus();
            target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            const end = target.value.length;
            target.setSelectionRange(end, end);
          });
        },
      }));

      const handleTranscribe = useCallback((dictated: string) => {
        const el = textareaRef.current;
        if (!el) return;
        const prev = el.value;
        const next = prev.trim() ? `${prev.trimEnd()} ${dictated}` : dictated;
        el.value = next;
        if (next.trim()) {
          setEmptyError(false);
        }
      }, []);

      const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (disabled) return;
        const el = textareaRef.current;
        const text = el?.value.trim() ?? '';
        if (!text) {
          setEmptyError(true);
          el?.focus();
          return;
        }
        setEmptyError(false);
        if (el) {
          el.value = '';
        }
        onSubmitAction(text);
      };

      return (
        <form
          onSubmit={handleSubmit}
          className="pt-4 border-t border-neutral-200 dark:border-[#263042] space-y-3 [contain:layout_style]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="custom-story-action"
              className="block text-xs font-semibold text-[#111827] dark:text-[#F1F5F9]"
            >
              Custom Action or Dialogue
            </label>
            <DictaquillButton
              disabled={disabled}
              contextHint={contextHint}
              onTranscribe={handleTranscribe}
            />
          </div>
          <div className="space-y-3">
            <textarea
              ref={textareaRef}
              id="custom-story-action"
              rows={3}
              defaultValue=""
              disabled={disabled}
              aria-invalid={emptyError || undefined}
              aria-describedby={emptyError ? 'custom-story-action-error' : undefined}
              placeholder="Write or dictate with Dictaquill any move, spell, dialogue, or multi-line plot direction..."
              className="w-full px-4 py-2.5 text-sm bg-white dark:bg-[#111827] text-[#111827] dark:text-[#F1F5F9] border border-neutral-300 dark:border-[#334155] rounded-lg resize-y focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] dark:focus:ring-[#60A5FA] focus:border-[#1D4ED8] dark:focus:border-[#60A5FA]"
            />
            {emptyError && (
              <p
                id="custom-story-action-error"
                role="alert"
                className="text-xs text-[#B91C1C] dark:text-[#FCA5A5]"
              >
                Please enter an action or dialogue before continuing the story.
              </p>
            )}
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-[#6B7280] dark:text-[#94A3B8]">
                Press Enter for a new line. Click Continue Story to submit.
              </span>
              <div className="flex items-center gap-2 shrink-0">
                {disabled && onCancel && (
                  <button
                    type="button"
                    onClick={onCancel}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#B91C1C] dark:text-[#FCA5A5] bg-[#FEF2F2] dark:bg-[#450A0A]/45 border border-[#FECACA] dark:border-[#7F1D1D]/70 hover:bg-[#FEE2E2] dark:hover:bg-[#7F1D1D]/45 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5" />
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  disabled={disabled}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] dark:bg-[#2563EB] hover:bg-[#1E40AF] dark:hover:bg-[#1D4ED8] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Send className="w-4 h-4" />
                  Continue Story
                </button>
              </div>
            </div>
          </div>
        </form>
      );
    },
  ),
);
