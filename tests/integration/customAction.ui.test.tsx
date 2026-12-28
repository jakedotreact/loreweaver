import { fireEvent, render, screen } from '@testing-library/react';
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

import { StoryWorkspace } from '../../src/components/StoryWorkspace';
import { UNIVERSE_TEMPLATES } from '../../src/data/presets';
import { NarrativeSpeechControls } from '../../src/hooks/useNarrativeSpeech';
import { ModelConfig, StoryProject } from '../../src/types/story';

const baseModelConfig: ModelConfig = {
  model: 'gemini-4-hydrogen',
  thinkingLevel: 'HIGH',
};

function makeSpeech(): NarrativeSpeechControls {
  return {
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
}

function makeStory(): StoryProject {
  const starter = JSON.parse(
    JSON.stringify(UNIVERSE_TEMPLATES[0].starterProject),
  ) as StoryProject;
  starter.id = 'story-perf-test';
  return starter;
}

describe('CustomActionForm isolation and controls', () => {
  it('does not re-render StoryWorkspace scenes while typing in Custom Action and submits cleanly', () => {
    const story = makeStory();
    const speech = makeSpeech();
    const onAdvanceStory = vi.fn();

    render(
      <StoryWorkspace
        project={story}
        storyCount={1}
        onOpenStoriesLibrary={vi.fn()}
        isAdvancing={false}
        pendingPrompt={null}
        advanceError={null}
        lastFailedAction={null}
        onAdvanceStory={onAdvanceStory}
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
        speech={speech}
        onPersistNow={vi.fn(async () => ({
          ok: true,
          location: 'local' as const,
          message: 'Saved',
        }))}
        onShareStory={vi.fn()}
        onCollaborateStory={vi.fn()}
        onShareScene={vi.fn()}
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

    const textarea = screen.getByLabelText('Custom Action or Dialogue');
    const submitBtn = screen.getByRole('button', { name: 'Continue Story' });
    expect(submitBtn).not.toBeDisabled();

    fireEvent.click(submitBtn);
    expect(onAdvanceStory).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(
      /please enter an action or dialogue/i,
    );

    const readyCallsAfterError = (speech.isItemReady as ReturnType<typeof vi.fn>)
      .mock.calls.length;

    fireEvent.change(textarea, { target: { value: 'H' } });
    fireEvent.change(textarea, { target: { value: 'He' } });
    fireEvent.change(textarea, { target: { value: '   ' } });

    expect(
      (speech.isItemReady as ReturnType<typeof vi.fn>).mock.calls.length,
    ).toBe(readyCallsAfterError);

    fireEvent.click(submitBtn);
    expect(onAdvanceStory).not.toHaveBeenCalled();

    fireEvent.change(textarea, { target: { value: 'Hermione draws her wand.' } });
    expect(
      (speech.isItemReady as ReturnType<typeof vi.fn>).mock.calls.length,
    ).toBe(readyCallsAfterError);

    fireEvent.click(submitBtn);
    expect(onAdvanceStory).toHaveBeenCalledWith(
      'Hermione draws her wand.',
      null,
    );
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect((textarea as HTMLTextAreaElement).value).toBe('');
  });

  it('populates Custom Action from choice Edit button and error Edit in Box button', () => {
    const story = makeStory();
    const speech = makeSpeech();
    const onDismissAdvanceError = vi.fn();

    render(
      <StoryWorkspace
        project={story}
        storyCount={1}
        onOpenStoriesLibrary={vi.fn()}
        isAdvancing={false}
        pendingPrompt={null}
        advanceError="Upstream timeout"
        lastFailedAction={{
          userAction: 'Recover the failed prompt text',
          selectedChoiceId: null,
        }}
        onAdvanceStory={vi.fn()}
        onRetryAdvance={vi.fn()}
        onDismissAdvanceError={onDismissAdvanceError}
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
        speech={speech}
        onPersistNow={vi.fn(async () => ({
          ok: true,
          location: 'local' as const,
          message: 'Saved',
        }))}
        onShareStory={vi.fn()}
        onCollaborateStory={vi.fn()}
        onShareScene={vi.fn()}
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

    const textarea = screen.getByLabelText(
      'Custom Action or Dialogue',
    ) as HTMLTextAreaElement;

    fireEvent.click(screen.getByRole('button', { name: 'Edit in Box' }));
    expect(textarea.value).toBe('Recover the failed prompt text');
    expect(onDismissAdvanceError).toHaveBeenCalledTimes(1);

    const firstChoice = story.turns[0].choices[0];
    fireEvent.click(
      screen.getByRole('button', { name: `Edit option 1: ${firstChoice.label}` }),
    );
    expect(textarea.value).toBe(firstChoice.label);
  });

  it('shows Cancel Generation and inline Cancel buttons while advancing and calls onCancelAdvance', () => {
    const story = makeStory();
    const speech = makeSpeech();
    const onCancelAdvance = vi.fn();

    render(
      <StoryWorkspace
        project={story}
        storyCount={1}
        onOpenStoriesLibrary={vi.fn()}
        isAdvancing
        pendingPrompt="Inspect the hidden ledger."
        advanceError={null}
        lastFailedAction={null}
        onAdvanceStory={vi.fn()}
        onCancelAdvance={onCancelAdvance}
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
        speech={speech}
        onPersistNow={vi.fn(async () => ({
          ok: true,
          location: 'local' as const,
          message: 'Saved',
        }))}
        onShareStory={vi.fn()}
        onCollaborateStory={vi.fn()}
        onShareScene={vi.fn()}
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

    expect(screen.getByRole('button', { name: 'Continue Story' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel Generation' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancelAdvance).toHaveBeenCalledTimes(2);
  });
});
