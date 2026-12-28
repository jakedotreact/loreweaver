import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../../src/contexts/AuthContext', () => ({
  useAuth: () => ({
    firebaseConfigured: false,
    user: null,
    authReady: true,
    isSigningIn: false,
    authError: null,
    userSettings: null,
    settingsLoaded: true,
    syncError: null,
    signInWithGoogle: vi.fn(async () => {}),
    signOutUser: vi.fn(async () => {}),
    updateUserSettings: vi.fn(async () => {}),
    loadCloudStories: vi.fn(async () => []),
    syncStoryToCloud: vi.fn(async () => {}),
    deleteStoryFromCloud: vi.fn(async () => {}),
    clearAuthError: vi.fn(),
    clearSyncError: vi.fn(),
  }),
  formatReadableFirestoreError: (err: unknown) =>
    err instanceof Error ? err.message : String(err),
}));

import { NewStoryModal } from '../../src/components/NewStoryModal';
import { StoryWorkspace } from '../../src/components/StoryWorkspace';
import { UNIVERSE_TEMPLATES } from '../../src/data/presets';
import { NarrativeSpeechControls } from '../../src/hooks/useNarrativeSpeech';
import { ModelConfig, StoryProject } from '../../src/types/story';

const mockSpeech: NarrativeSpeechControls = {
  activeKey: null,
  activeLabel: null,
  activeAudioUrl: null,
  loadingKey: null,
  precomputingKey: null,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  voice: 'Charon',
  autoPlayOnReady: false,
  error: null,
  errorKey: null,
  togglePlay: vi.fn(async () => {}),
  precomputeItems: vi.fn(),
  precomputeAndMaybePlay: vi.fn(async () => {}),
  isItemReady: vi.fn(() => false),
  isItemPrecomputing: vi.fn(() => false),
  stop: vi.fn(),
  seek: vi.fn(),
  changeVoice: vi.fn(async () => {}),
  setPreferredVoice: vi.fn(),
  setAutoPlayOnReady: vi.fn(),
  hydrateAutoPlayOnReady: vi.fn(),
  clearError: vi.fn(),
};

const baseModelConfig: ModelConfig = {
  model: 'gemini-4-hydrogen',
  thinkingLevel: 'HIGH',
};

function makeStory(id = 'story-rename', title = 'Original Title'): StoryProject {
  const starter = JSON.parse(
    JSON.stringify(UNIVERSE_TEMPLATES[0].starterProject),
  ) as StoryProject;
  starter.id = id;
  starter.title = title;
  return starter;
}

describe('Editing story name', () => {
  it('renames a story inline in StoryWorkspace and supports Cancel and Escape', () => {
    const story = makeStory('story-1', 'Ashen Ledger');
    const onRenameStory = vi.fn();

    render(
      <StoryWorkspace
        project={story}
        storyCount={1}
        onOpenStoriesLibrary={vi.fn()}
        isAdvancing={false}
        pendingPrompt={null}
        advanceError={null}
        lastFailedAction={null}
        onAdvanceStory={vi.fn()}
        onRetryAdvance={vi.fn()}
        onDismissAdvanceError={vi.fn()}
        onBranchFromTurn={vi.fn()}
        onCreateSavePoint={vi.fn()}
        onRestoreSavePoint={vi.fn()}
        onNavigateTab={vi.fn()}
        onRunAuditAndOpen={vi.fn()}
        onOpenHtmlExport={vi.fn()}
        onCorrectTurn={vi.fn()}
        onUpdateTurnIllustration={vi.fn()}
        isRewritingScene={false}
        rewriteError={null}
        onRewriteTurn={vi.fn(async () => true)}
        modelConfig={baseModelConfig}
        onChangeModelConfig={vi.fn()}
        speech={mockSpeech}
        onPersistNow={vi.fn(async () => ({
          ok: true,
          location: 'local' as const,
          message: 'Saved',
        }))}
        onShareStory={vi.fn()}
        onCollaborateStory={vi.fn()}
        onShareScene={vi.fn()}
        onRenameStory={onRenameStory}
        displayMode="story"
        onChangeDisplayMode={vi.fn()}
        publicStoryId="pub-1"
        storyComments={[]}
        currentReaderUid="reader-1"
        currentReaderName="Reader"
        onAddComment={vi.fn()}
        onDeleteComment={vi.fn()}
        collections={[]}
        isSubscribed={false}
        onToggleSubscribe={vi.fn()}
        onToggleCollectionStory={vi.fn()}
        onQuickCreateCollection={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Edit story name' }));
    const input = screen.getByLabelText('Story name') as HTMLInputElement;
    expect(input.value).toBe('Ashen Ledger');

    fireEvent.change(input, { target: { value: 'Discarded' } });
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onRenameStory).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Edit story name' }));
    const input2 = screen.getByLabelText('Story name') as HTMLInputElement;
    fireEvent.change(input2, { target: { value: 'Escape Me' } });
    fireEvent.keyDown(input2, { key: 'Escape' });
    expect(onRenameStory).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Edit story name' }));
    const input3 = screen.getByLabelText('Story name') as HTMLInputElement;
    const form3 = input3.closest('form')!;
    fireEvent.change(input3, { target: { value: '   ' } });
    expect(within(form3).getByRole('button', { name: 'Save' })).toBeDisabled();

    fireEvent.change(input3, { target: { value: '  Crimson Chronicle  ' } });
    fireEvent.click(within(form3).getByRole('button', { name: 'Save' }));
    expect(onRenameStory).toHaveBeenCalledWith('Crimson Chronicle');
  });

  it('renames a story inline in the NewStoryModal library tab', () => {
    const story = makeStory('story-lib-1', 'Old Library Name');
    const onRenameStory = vi.fn();

    render(
      <NewStoryModal
        isOpen
        initialMode="library"
        onClose={vi.fn()}
        onLoadProject={vi.fn()}
        stories={[story]}
        activeStoryId={story.id}
        onSelectStory={vi.fn()}
        onDeleteStory={vi.fn()}
        onRenameStory={onRenameStory}
        modelConfig={baseModelConfig}
        onChangeModelConfig={vi.fn()}
      />,
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Rename story Old Library Name' }),
    );
    const input = screen.getByLabelText('New name for Old Library Name');
    fireEvent.change(input, { target: { value: '  Renamed From Library  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(onRenameStory).toHaveBeenCalledWith(
      'story-lib-1',
      'Renamed From Library',
    );
  });
});
