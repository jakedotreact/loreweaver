import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Lock,
  Pencil,
  Plus,
  Search,
  Share2,
  Sparkles,
  Tag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { UNIVERSE_TEMPLATES, UniverseTemplate } from '../data/presets';
import { useModalScrollLock } from '../hooks/useModalScrollLock';
import { ModelConfig, StoryProject, StorySnapshot } from '../types/story';
import { createDefaultTagsForProject } from '../utils/ao3Tags';
import { postJson } from '../utils/api';
import { DictaquillButton } from './DictaquillButton';
import { ImportStoryPanel } from './ImportStoryPanel';
import { ModelConfigPanel } from './ModelConfigPanel';

export type NewStoryModalMode = 'presets' | 'custom' | 'import' | 'library';

interface SeedRow {
  id: string;
  name: string;
  role: 'Protagonist' | 'Companion' | 'Antagonist' | 'NPC';
  notes: string;
}

interface NewStoryModalProps {
  isOpen: boolean;
  initialMode?: NewStoryModalMode;
  onClose: () => void;
  onLoadProject: (project: StoryProject) => void;
  stories: StoryProject[];
  activeStoryId: string;
  onSelectStory: (storyId: string) => void;
  onDeleteStory: (storyId: string) => void;
  onRenameStory?: (storyId: string, nextTitle: string) => void;
  onShareStory?: (story: StoryProject) => void;
  onCollaborateStory?: (story: StoryProject) => void;
  onEditStoryTags?: (story: StoryProject) => void;
  modelConfig: ModelConfig;
  onChangeModelConfig: (next: ModelConfig) => void;
}

export const NewStoryModal: React.FC<NewStoryModalProps> = ({
  isOpen,
  initialMode = 'presets',
  onClose,
  onLoadProject,
  stories,
  activeStoryId,
  onSelectStory,
  onDeleteStory,
  onRenameStory,
  onShareStory,
  onCollaborateStory,
  onEditStoryTags,
  modelConfig,
  onChangeModelConfig,
}) => {
  const [mode, setMode] = useState<NewStoryModalMode>(initialMode);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [libraryQuery, setLibraryQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [createPrivate, setCreatePrivate] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setConfirmDeleteId(null);
      setRenamingId(null);
      setRenameDraft('');
      setLibraryQuery('');
    }
  }, [isOpen, initialMode]);

  const activeStory = useMemo(
    () => stories.find((s) => s.id === activeStoryId) ?? stories[0],
    [stories, activeStoryId],
  );

  const sortedFilteredStories = useMemo(() => {
    const q = libraryQuery.trim().toLowerCase();
    return [...stories]
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .filter((s) => {
        if (!q) return true;
        return (
          s.title.toLowerCase().includes(q) ||
          s.universe.toLowerCase().includes(q) ||
          s.setting.toLowerCase().includes(q) ||
          s.premise.toLowerCase().includes(q)
        );
      });
  }, [stories, libraryQuery]);

  // Custom Universe Builder state
  const [universe, setUniverse] = useState('Harry Potter (Wizarding World)');
  const [title, setTitle] = useState('');
  const [setting, setSetting] = useState('Hogwarts Castle · Autumn 1996');
  const [tone, setTone] = useState('Character-Driven Mystery');
  const [premise, setPremise] = useState(
    'An unrecorded portrait in the Slytherin common room begins speaking in Parseltongue to third-year students during the night before Hogsmeade weekend.',
  );
  const [seeds, setSeeds] = useState<SeedRow[]>([
    { id: 's1', name: 'Harry Potter', role: 'Protagonist', notes: '' },
    { id: 's2', name: 'Luna Lovegood', role: 'Companion', notes: '' },
    { id: 's3', name: 'Draco Malfoy', role: 'Antagonist', notes: '' },
  ]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useModalScrollLock(isOpen);

  if (!isOpen) return null;

  const handleSelectPreset = (tpl: UniverseTemplate) => {
    const cloned: StoryProject = JSON.parse(JSON.stringify(tpl.starterProject));
    cloned.id = `proj-${Date.now()}`;
    cloned.updatedAt = Date.now();
    onLoadProject(cloned);
    onClose();
  };

  const handleAddSeed = () => {
    setSeeds((prev) => [
      ...prev,
      { id: `s-${Date.now()}`, name: '', role: 'NPC', notes: '' },
    ]);
  };

  const handleRemoveSeed = (id: string) => {
    setSeeds((prev) => prev.filter((s) => s.id !== id));
  };

  const handleUpdateSeed = (id: string, patch: Partial<SeedRow>) => {
    setSeeds((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const handleCreateCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!universe.trim() || !setting.trim() || !premise.trim()) {
      setError('Please enter a universe, setting, and opening premise.');
      return;
    }

    setIsGenerating(true);
    try {
      const validSeeds = seeds
        .filter((s) => s.name.trim().length > 0)
        .map((s) => ({
          name: s.name.trim(),
          role: s.role,
          notes: s.notes.trim() || undefined,
        }));

      const data = await postJson<{ snapshot: StorySnapshot }>(
        '/api/story/deduce-universe',
        {
          title: title.trim() || undefined,
          universe: universe.trim(),
          setting: setting.trim(),
          tone: tone.trim(),
          premise: premise.trim(),
          seedCharacters: validSeeds,
          modelConfig,
        },
      );

      const newProject: StoryProject = {
        ...data.snapshot,
        id: `proj-${Date.now()}`,
        isPrivate: createPrivate,
        tags: createDefaultTagsForProject(data.snapshot),
        savePoints: [],
        updatedAt: Date.now(),
      };
      onLoadProject(newProject);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 dark:bg-black/70 p-4 sm:p-6 overflow-hidden overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-story-heading"
    >
      <div className="w-full max-w-4xl bg-white dark:bg-[#111827] border border-neutral-200 dark:border-[#263042] rounded-xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-neutral-200 dark:border-[#263042] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2
              id="new-story-heading"
              className="font-editorial text-2xl font-semibold text-[#111827] dark:text-[#F1F5F9]"
            >
              Start a Story Universe
            </h2>
            <p className="text-sm text-[#4B5563] dark:text-[#CBD5E1] mt-0.5">
              Begin from a curated canon premise or build any fictional or original setting.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 text-[#6B7280] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC] hover:bg-neutral-100 dark:hover:bg-[#263042] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Segmented Bar */}
        <div className="px-6 pt-4 pb-3 border-b border-neutral-100 dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-neutral-100 dark:bg-[#1E293B] rounded-lg">
            <button
              type="button"
              onClick={() => setMode('presets')}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                mode === 'presets'
                  ? 'bg-white dark:bg-[#111827] text-[#111827] dark:text-[#F1F5F9] shadow-sm'
                  : 'text-[#6B7280] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC]'
              }`}
            >
              Curated Worlds
            </button>
            <button
              type="button"
              onClick={() => setMode('custom')}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                mode === 'custom'
                  ? 'bg-white dark:bg-[#111827] text-[#111827] dark:text-[#F1F5F9] shadow-sm'
                  : 'text-[#6B7280] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC]'
              }`}
            >
              Custom Universe &amp; Canon Builder
            </button>
            <button
              type="button"
              onClick={() => setMode('import')}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                mode === 'import'
                  ? 'bg-white dark:bg-[#111827] text-[#111827] dark:text-[#F1F5F9] shadow-sm'
                  : 'text-[#6B7280] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC]'
              }`}
            >
              Import URL / File
            </button>
            <button
              type="button"
              onClick={() => setMode('library')}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                mode === 'library'
                  ? 'bg-white dark:bg-[#111827] text-[#111827] dark:text-[#F1F5F9] shadow-sm'
                  : 'text-[#6B7280] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC]'
              }`}
            >
              My Stories (<span className="font-mono tabular-nums">{stories.length}</span>)
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto overscroll-contain flex-1 min-h-0 space-y-5">
          {mode !== 'library' && activeStory && (
            <div className="px-4 py-2.5 bg-[#F8FAFC] dark:bg-[#161E2E] border border-neutral-200 dark:border-[#263042] rounded-lg flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5563] dark:text-[#CBD5E1]">
              <span>
                Your current story <strong className="text-[#111827] dark:text-[#F1F5F9] font-semibold">“{activeStory.title}”</strong> is automatically saved in{' '}
                <strong className="text-[#111827] dark:text-[#F1F5F9] font-medium">My Stories</strong> and won&apos;t be lost when you start another.
              </span>
              <button
                type="button"
                onClick={() => setMode('library')}
                className="font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:underline whitespace-nowrap shrink-0"
              >
                View My Stories ({stories.length})
              </button>
            </div>
          )}

          {mode === 'library' ? (
            <div className="space-y-4">
              {stories.length > 3 && (
                <div className="relative">
                  <Search className="w-4 h-4 text-[#9CA3AF] dark:text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={libraryQuery}
                    onChange={(e) => setLibraryQuery(e.target.value)}
                    placeholder="Filter saved stories by title, universe, setting, or premise..."
                    className="w-full pl-9 pr-3.5 py-2 text-sm border border-neutral-300 dark:border-[#334155] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] dark:focus:ring-[#60A5FA]"
                  />
                </div>
              )}

              {sortedFilteredStories.length === 0 ? (
                <div className="py-10 text-center border border-neutral-200 dark:border-[#263042] rounded-xl bg-neutral-50/50 dark:bg-[#161E2E]/60">
                  <p className="text-sm font-medium text-[#111827] dark:text-[#F1F5F9]">
                    No saved stories match “{libraryQuery}”
                  </p>
                  <button
                    type="button"
                    onClick={() => setLibraryQuery('')}
                    className="mt-2 text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:underline"
                  >
                    Clear search
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-neutral-200 dark:divide-[#263042] border border-neutral-200 dark:border-[#263042] rounded-xl bg-white dark:bg-[#111827]">
                  {sortedFilteredStories.map((story) => {
                    const isActive = story.id === activeStoryId;
                    const isConfirmingDelete = confirmDeleteId === story.id;
                    const chapterCount = story.chapters?.length ?? 0;
                    return (
                      <div
                        key={story.id}
                        className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                          isActive ? 'bg-[#F8FAFC] dark:bg-[#161E2E]' : ''
                        }`}
                      >
                        <div className="min-w-0 space-y-1">
                          <p className="text-xs text-[#6B7280] dark:text-[#94A3B8]">
                            {isActive && (
                              <>
                                <span className="font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
                                  Currently Open
                                </span>{' '}
                                <span aria-hidden="true">·</span>{' '}
                              </>
                            )}
                            {story.universe} <span aria-hidden="true">·</span>{' '}
                            <span className="font-mono tabular-nums">
                              {story.turns.length}{' '}
                              {story.turns.length === 1 ? 'scene' : 'scenes'}
                            </span>{' '}
                            {chapterCount > 0 && (
                              <>
                                <span aria-hidden="true">·</span>{' '}
                                <span className="font-mono tabular-nums">
                                  {chapterCount}{' '}
                                  {chapterCount === 1 ? 'chapter' : 'chapters'}
                                </span>{' '}
                              </>
                            )}
                            <span aria-hidden="true">·</span>{' '}
                            <span className="font-mono tabular-nums">
                              {story.characters.length} cast
                            </span>{' '}
                            <span aria-hidden="true">·</span> Updated{' '}
                            {new Date(story.updatedAt).toLocaleString()}
                          </p>
                          {renamingId === story.id && onRenameStory ? (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                const cleaned = renameDraft.trim().slice(0, 200);
                                if (!cleaned) return;
                                onRenameStory(story.id, cleaned);
                                setRenamingId(null);
                                setRenameDraft('');
                              }}
                              className="flex flex-wrap items-center gap-2 pt-0.5"
                            >
                              <input
                                type="text"
                                aria-label={`New name for ${story.title}`}
                                maxLength={200}
                                required
                                autoFocus
                                value={renameDraft}
                                onChange={(e) => setRenameDraft(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Escape') {
                                    setRenamingId(null);
                                    setRenameDraft('');
                                  }
                                }}
                                className="font-editorial text-base font-semibold text-[#111827] dark:text-[#F1F5F9] bg-white dark:bg-[#111827] border border-neutral-300 dark:border-[#334155] rounded-lg px-2.5 py-1 min-w-[180px] flex-1 max-w-md focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] dark:focus:ring-[#60A5FA]"
                              />
                              <button
                                type="submit"
                                disabled={!renameDraft.trim()}
                                className="px-2.5 py-1 text-xs font-medium text-white bg-[#1D4ED8] dark:bg-[#2563EB] hover:bg-[#1E40AF] dark:hover:bg-[#1D4ED8] disabled:opacity-50 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setRenamingId(null);
                                  setRenameDraft('');
                                }}
                                className="px-2.5 py-1 text-xs font-medium text-[#4B5563] dark:text-[#CBD5E1] bg-white dark:bg-[#111827] border border-neutral-300 dark:border-[#334155] hover:bg-neutral-50 dark:hover:bg-[#1E293B] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </form>
                          ) : (
                            <div className="flex items-center gap-1.5 min-w-0">
                              <h3 className="font-editorial text-lg font-semibold text-[#111827] dark:text-[#F1F5F9] truncate">
                                {story.title}
                              </h3>
                              {onRenameStory && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRenamingId(story.id);
                                    setRenameDraft(story.title);
                                  }}
                                  aria-label={`Rename story ${story.title}`}
                                  title="Edit story name"
                                  className="p-1 text-[#6B7280] dark:text-[#94A3B8] hover:text-[#1D4ED8] dark:hover:text-[#93C5FD] hover:bg-neutral-100 dark:hover:bg-[#263042] rounded-md transition-colors shrink-0 cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          )}
                          <p className="text-xs text-[#4B5563] dark:text-[#CBD5E1] line-clamp-2 leading-relaxed">
                            {story.setting} <span aria-hidden="true">·</span> {story.premise}
                          </p>
                          {(story.shareId || story.collabId || story.isPrivate) && (
                            <p className="text-[11px] font-mono text-[#1D4ED8] dark:text-[#60A5FA] pt-0.5 flex flex-wrap items-center gap-2">
                              {story.isPrivate && (
                                <span className="inline-flex items-center gap-1 text-[#92400E] dark:text-[#FCD34D]">
                                  <Lock className="w-3 h-3" />
                                  Private (excluded from Story Index)
                                </span>
                              )}
                              {story.shareId ? 'Share link active' : ''}
                              {story.shareId && story.collabId ? ' · ' : ''}
                              {story.collabId ? 'Collaboration link active' : ''}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {isConfirmingDelete ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteStory(story.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-3 py-1.5 text-xs font-medium text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg transition-colors whitespace-nowrap shrink-0"
                              >
                                Confirm Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2.5 py-1.5 text-xs font-medium text-[#4B5563] dark:text-[#CBD5E1] hover:text-[#111827] dark:hover:text-[#F8FAFC] rounded-lg transition-colors whitespace-nowrap shrink-0"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <>
                              {onEditStoryTags && (
                                <button
                                  type="button"
                                  onClick={() => onEditStoryTags(story)}
                                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#111827] dark:text-[#F1F5F9] bg-white dark:bg-[#111827] border border-neutral-300 dark:border-[#334155] hover:bg-neutral-50 dark:hover:bg-[#1E293B] rounded-lg transition-colors whitespace-nowrap shrink-0"
                                >
                                  <Tag className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
                                  Tags &amp; Privacy
                                </button>
                              )}
                              {onShareStory && (
                                <button
                                  type="button"
                                  onClick={() => onShareStory(story)}
                                  aria-label={`Share link for ${story.title}`}
                                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                                    story.shareId
                                      ? 'text-[#1D4ED8] dark:text-[#60A5FA] bg-[#EFF6FF] dark:bg-[#172554]/55 border-[#BFDBFE] dark:border-[#1E40AF]/70 hover:bg-[#DBEAFE] dark:hover:bg-[#1E3A8A]/60'
                                      : 'text-[#111827] dark:text-[#F1F5F9] bg-white dark:bg-[#111827] border-neutral-300 dark:border-[#334155] hover:bg-neutral-50 dark:hover:bg-[#1E293B]'
                                  }`}
                                >
                                  <Share2 className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
                                  Share Link
                                </button>
                              )}
                              {onCollaborateStory && (
                                <button
                                  type="button"
                                  onClick={() => onCollaborateStory(story)}
                                  aria-label={`Collaboration link for ${story.title}`}
                                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                                    story.collabId
                                      ? 'text-[#1D4ED8] dark:text-[#60A5FA] bg-[#EFF6FF] dark:bg-[#172554]/55 border-[#BFDBFE] dark:border-[#1E40AF]/70 hover:bg-[#DBEAFE] dark:hover:bg-[#1E3A8A]/60'
                                      : 'text-[#111827] dark:text-[#F1F5F9] bg-white dark:bg-[#111827] border-neutral-300 dark:border-[#334155] hover:bg-neutral-50 dark:hover:bg-[#1E293B]'
                                  }`}
                                >
                                  <Users className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
                                  Collab Link
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectStory(story.id);
                                  onClose();
                                }}
                                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                                  isActive
                                    ? 'text-[#1D4ED8] dark:text-[#60A5FA] bg-[#EFF6FF] dark:bg-[#172554]/55 border border-[#BFDBFE] dark:border-[#1E40AF]/70 hover:bg-[#DBEAFE] dark:hover:bg-[#1E3A8A]/60'
                                    : 'text-white bg-[#1D4ED8] dark:bg-[#2563EB] hover:bg-[#1E40AF] dark:hover:bg-[#1D4ED8]'
                                }`}
                              >
                                {isActive && <Check className="w-3.5 h-3.5" />}
                                {isActive ? 'Resume Story' : 'Open Story'}
                              </button>
                              {stories.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(story.id)}
                                  aria-label={`Delete story ${story.title}`}
                                  title="Delete story from library"
                                  className="p-2 text-[#6B7280] dark:text-[#94A3B8] hover:text-[#DC2626] dark:hover:text-[#FCA5A5] hover:bg-neutral-100 dark:hover:bg-[#263042] rounded-lg transition-colors shrink-0"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : mode === 'import' ? (
            <ImportStoryPanel
              modelConfig={modelConfig}
              onImportComplete={(importedProject) => {
                onLoadProject(importedProject);
                onClose();
              }}
              onCancel={onClose}
            />
          ) : mode === 'presets' ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {UNIVERSE_TEMPLATES.map((tpl) => {
                const imgBroken = failedImages[tpl.id];
                return (
                  <article
                    key={tpl.id}
                    className="flex flex-col border border-neutral-200 dark:border-[#263042] rounded-xl overflow-hidden bg-white dark:bg-[#111827] hover:border-neutral-300 dark:hover:border-[#475569] transition-colors"
                  >
                    <div className="aspect-video w-full bg-neutral-100 dark:bg-[#1E293B] overflow-hidden relative">
                      {!imgBroken ? (
                        <img
                          src={tpl.coverImage}
                          alt={`${tpl.title} cover illustration`}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [tpl.id]: true }))
                          }
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-neutral-200 dark:from-[#1E293B] to-neutral-100 dark:to-[#161E2E] flex flex-col items-center justify-center p-4 text-center">
                          <BookOpen className="w-6 h-6 text-neutral-500 dark:text-[#94A3B8] mb-2" />
                          <span className="font-editorial text-sm font-semibold text-neutral-700 dark:text-[#CBD5E1]">
                            {tpl.title}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <p className="text-xs text-[#6B7280] dark:text-[#94A3B8]">
                        {tpl.universe} <span aria-hidden="true">·</span> {tpl.tone}
                      </p>
                      <h3 className="font-editorial text-lg font-semibold text-[#111827] dark:text-[#F1F5F9] mt-1">
                        {tpl.title}
                      </h3>
                      <p className="text-sm text-[#4B5563] dark:text-[#CBD5E1] mt-2 leading-relaxed flex-1">
                        {tpl.summary}
                      </p>
                      <div className="mt-5 pt-4 border-t border-neutral-100 dark:border-[#1E293B] flex items-center justify-between text-xs text-[#6B7280] dark:text-[#94A3B8]">
                        <span className="font-mono tabular-nums">
                          {tpl.starterProject.characters.length} characters ·{' '}
                          {tpl.starterProject.crossIndex.length} lore rules
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSelectPreset(tpl)}
                        className="mt-4 w-full py-2 px-4 text-sm font-medium text-white bg-[#1D4ED8] dark:bg-[#2563EB] hover:bg-[#1E40AF] dark:hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap"
                      >
                        Open Story
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <form onSubmit={handleCreateCustom} className="space-y-6">
              {error && (
                <div className="p-3.5 text-sm text-[#991B1B] dark:text-[#FCA5A5] bg-[#FEF2F2] dark:bg-[#450A0A]/45 border border-[#FECACA] dark:border-[#7F1D1D]/70 rounded-lg">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#111827] dark:text-[#F1F5F9] mb-1.5">
                    Fictional Universe or Original World
                  </label>
                  <input
                    type="text"
                    value={universe}
                    onChange={(e) => setUniverse(e.target.value)}
                    placeholder="e.g., Harry Potter, Star Wars, Sherlock Holmes, or Original Steampunk"
                    className="w-full px-3.5 py-2 text-sm border border-neutral-300 dark:border-[#334155] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] dark:focus:ring-[#60A5FA] focus:border-[#1D4ED8] dark:focus:border-[#60A5FA]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111827] dark:text-[#F1F5F9] mb-1.5">
                    Story Title (Optional)
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Leave blank to generate automatically"
                    className="w-full px-3.5 py-2 text-sm border border-neutral-300 dark:border-[#334155] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] dark:focus:ring-[#60A5FA] focus:border-[#1D4ED8] dark:focus:border-[#60A5FA]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111827] dark:text-[#F1F5F9] mb-1.5">
                    Setting &amp; Era
                  </label>
                  <input
                    type="text"
                    value={setting}
                    onChange={(e) => setSetting(e.target.value)}
                    placeholder="e.g., 221B Baker Street, November 1894"
                    className="w-full px-3.5 py-2 text-sm border border-neutral-300 dark:border-[#334155] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] dark:focus:ring-[#60A5FA] focus:border-[#1D4ED8] dark:focus:border-[#60A5FA]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111827] dark:text-[#F1F5F9] mb-1.5">
                    Tone &amp; Genre
                  </label>
                  <input
                    type="text"
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    placeholder="e.g., Political Intrigue, Cozy Mystery, Dark Fantasy"
                    className="w-full px-3.5 py-2 text-sm border border-neutral-300 dark:border-[#334155] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] dark:focus:ring-[#60A5FA] focus:border-[#1D4ED8] dark:focus:border-[#60A5FA]"
                  />
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label className="block text-sm font-medium text-[#111827] dark:text-[#F1F5F9]">
                    Opening Premise
                  </label>
                  <DictaquillButton
                    disabled={isGenerating}
                    contextHint={`${universe}. ${setting}`}
                    onTranscribe={(dictated) =>
                      setPremise((prev) =>
                        prev.trim() ? `${prev.trimEnd()} ${dictated}` : dictated,
                      )
                    }
                  />
                </div>
                <textarea
                  rows={3}
                  maxLength={32000}
                  value={premise}
                  onChange={(e) => setPremise(e.target.value)}
                  placeholder="Describe or dictate the inciting situation or conflict..."
                  className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 dark:border-[#334155] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] dark:focus:ring-[#60A5FA] focus:border-[#1D4ED8] dark:focus:border-[#60A5FA]"
                />
              </div>

              {/* Seed Characters */}
              <div className="pt-2 border-t border-neutral-200 dark:border-[#263042]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9]">
                      Cast Seeds
                    </h3>
                    <p className="text-xs text-[#6B7280] dark:text-[#94A3B8]">
                      Provide names only to deduce canon pros, flaws, and voice automatically—or add custom notes. Leave empty to auto-populate the cast.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddSeed}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#111827] dark:text-[#F1F5F9] border border-neutral-300 dark:border-[#334155] hover:bg-neutral-50 dark:hover:bg-[#1E293B] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Character
                  </button>
                </div>

                <div className="space-y-2.5">
                  {seeds.map((seed) => (
                    <div
                      key={seed.id}
                      className="grid grid-cols-1 sm:grid-cols-[1fr_140px_1.4fr_36px] gap-2.5 items-center"
                    >
                      <input
                        type="text"
                        value={seed.name}
                        onChange={(e) => handleUpdateSeed(seed.id, { name: e.target.value })}
                        placeholder="Character name (e.g., Hermione Granger)"
                        className="px-3 py-2 text-sm border border-neutral-300 dark:border-[#334155] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] dark:focus:ring-[#60A5FA]"
                      />
                      <select
                        value={seed.role}
                        onChange={(e) =>
                          handleUpdateSeed(seed.id, {
                            role: e.target.value as SeedRow['role'],
                          })
                        }
                        className="px-2.5 py-2 text-sm border border-neutral-300 dark:border-[#334155] rounded-lg bg-white dark:bg-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] dark:focus:ring-[#60A5FA]"
                      >
                        <option value="Protagonist">Protagonist</option>
                        <option value="Companion">Companion</option>
                        <option value="Antagonist">Antagonist</option>
                        <option value="NPC">NPC</option>
                      </select>
                      <input
                        type="text"
                        value={seed.notes}
                        onChange={(e) => handleUpdateSeed(seed.id, { notes: e.target.value })}
                        placeholder="Optional custom traits/notes (blank = deduce from canon)"
                        className="px-3 py-2 text-sm border border-neutral-300 dark:border-[#334155] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] dark:focus:ring-[#60A5FA]"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveSeed(seed.id)}
                        aria-label="Remove seed character"
                        className="p-2 text-[#6B7280] dark:text-[#94A3B8] hover:text-[#DC2626] dark:hover:text-[#FCA5A5] rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-200 dark:border-[#263042] space-y-4">
                <label className="flex items-start gap-2.5 p-3 border border-neutral-200 dark:border-[#263042] rounded-lg bg-[#F8FAFC] dark:bg-[#161E2E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={createPrivate}
                    onChange={(e) => setCreatePrivate(e.target.checked)}
                    className="mt-0.5 accent-[#1D4ED8]"
                  />
                  <span className="text-xs text-[#374151] dark:text-[#CBD5E1]">
                    <span className="font-semibold text-[#111827] dark:text-[#F1F5F9] block">
                      Keep this story Private
                    </span>
                    Private manuscripts are strictly excluded from the public Landing Page Story Index. You can change visibility or add AO3 tags anytime.
                  </span>
                </label>

                <div>
                  <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9] mb-3">
                    Model Configuration
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <ModelConfigPanel
                        config={modelConfig}
                        onChange={onChangeModelConfig}
                        compact
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-200 dark:border-[#263042] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isGenerating}
                  className="px-4 py-2 text-sm font-medium text-[#4B5563] dark:text-[#CBD5E1] hover:text-[#111827] dark:hover:text-[#F8FAFC] rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isGenerating}
                  className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-[#1D4ED8] dark:bg-[#2563EB] hover:bg-[#1E40AF] dark:hover:bg-[#1D4ED8] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" />
                  {isGenerating ? 'Building Universe & Cast...' : 'Create Story & Deduce Cast'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
