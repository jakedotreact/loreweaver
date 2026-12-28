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

import { ChaptersView } from '../../src/components/ChaptersView';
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

function makeStoryWithChapterAndUngrouped(): StoryProject {
  const starter = JSON.parse(
    JSON.stringify(UNIVERSE_TEMPLATES[0].starterProject),
  ) as StoryProject;
  starter.id = 'story-del-test';
  starter.title = 'Clockwork Archive';
  starter.turns.push(
    {
      id: 'turn-2',
      turnNumber: 2,
      sceneTitle: 'Sunken Observatory Dispatch',
      location: 'Meridian Dome',
      inStoryTime: 'Dusk',
      activeCharacters: ['Archivist Lin'],
      userAction: 'Decode the brass astrolabe.',
      prose: ['Stardust flickered inside the cracked lens of the astrolabe.'],
      continuityNotes: [],
      continuityWarning: null,
      selectedChoiceId: null,
      timestamp: 1700000000000,
      choices: [],
    },
    {
      id: 'turn-3',
      turnNumber: 3,
      sceneTitle: 'Lanterns Over Low Tide',
      location: 'Harbor Pier',
      inStoryTime: 'Night',
      activeCharacters: ['Archivist Lin'],
      userAction: 'Cross the pier before the bell tolls.',
      prose: ['Salt mist coiled around the iron bollards.'],
      continuityNotes: [],
      continuityWarning: null,
      selectedChoiceId: null,
      timestamp: 1700000001000,
      choices: [],
    },
  );
  starter.chapters = [
    {
      id: 'chap-1',
      chapterNumber: 1,
      title: 'Opening Dispatch',
      summary: 'The first two scenes.',
      turnIds: [starter.turns[0].id, 'turn-2'],
      mergedAt: 1700000000000,
    },
  ];
  return starter;
}

function renderWorkspace(
  story: StoryProject,
  overrides: Partial<React.ComponentProps<typeof StoryWorkspace>> = {},
) {
  return render(
    <StoryWorkspace
      project={story}
      storyCount={2}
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
      {...overrides}
    />,
  );
}

describe('Delete buttons for stories, chapters, and scenes', () => {
  it('confirms story deletion inline in StoryWorkspace and disables when only one story remains', () => {
    const story = makeStoryWithChapterAndUngrouped();
    const onDeleteStory = vi.fn();

    const { rerender } = renderWorkspace(story, {
      storyCount: 2,
      onDeleteStory,
    });

    const deleteStoryBtn = screen.getByRole('button', {
      name: `Delete story ${story.title}`,
    });
    expect(deleteStoryBtn).not.toBeDisabled();

    fireEvent.click(deleteStoryBtn);
    const dialog = screen.getByRole('alertdialog', {
      name: 'Confirm delete story',
    });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(onDeleteStory).not.toHaveBeenCalled();

    fireEvent.click(deleteStoryBtn);
    const dialog2 = screen.getByRole('alertdialog', {
      name: 'Confirm delete story',
    });
    fireEvent.click(
      within(dialog2).getByRole('button', { name: 'Confirm Delete' }),
    );
    expect(onDeleteStory).toHaveBeenCalledWith(story.id);

    rerender(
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
        onDeleteStory={onDeleteStory}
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

    expect(
      screen.getByRole('button', { name: `Delete story ${story.title}` }),
    ).toBeDisabled();
  });

  it('confirms chapter deletion in StoryWorkspace chapters view without deleting scenes', () => {
    const story = makeStoryWithChapterAndUngrouped();
    const onDeleteChapter = vi.fn();
    const onDeleteScene = vi.fn();

    renderWorkspace(story, {
      displayMode: 'chapters',
      onDeleteChapter,
      onDeleteScene,
    });

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Delete chapter Chapter 01 — Opening Dispatch',
      }),
    );
    const dialog = screen.getByRole('alertdialog', {
      name: 'Confirm delete chapter',
    });
    expect(dialog.textContent).toMatch(/preserved as ungrouped scenes/i);

    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Confirm Delete' }),
    );
    expect(onDeleteChapter).toHaveBeenCalledWith('chap-1');
    expect(onDeleteScene).not.toHaveBeenCalled();
  });

  it('confirms scene deletion in StoryWorkspace and respects Cancel and single-scene guard', () => {
    const story = makeStoryWithChapterAndUngrouped();
    const onDeleteScene = vi.fn();

    renderWorkspace(story, { onDeleteScene });

    fireEvent.click(screen.getByRole('button', { name: 'Delete scene 2' }));
    const cancelDialog = screen.getByRole('alertdialog', {
      name: 'Confirm delete scene 2',
    });
    fireEvent.click(within(cancelDialog).getByRole('button', { name: 'Cancel' }));
    expect(onDeleteScene).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Delete scene 2' }));
    const confirmDialog = screen.getByRole('alertdialog', {
      name: 'Confirm delete scene 2',
    });
    fireEvent.click(
      within(confirmDialog).getByRole('button', { name: 'Confirm Delete' }),
    );
    expect(onDeleteScene).toHaveBeenCalledWith('turn-2');
  });

  it('deletes a chapter while keeping scenes intact and separates remove-from-chapter from delete-scene in ChaptersView', () => {
    const story = makeStoryWithChapterAndUngrouped();
    const onUpdateChapters = vi.fn();
    const onDeleteChapter = vi.fn();
    const onDeleteScene = vi.fn();

    render(
      <ChaptersView
        project={story}
        modelConfig={baseModelConfig}
        onUpdateChapters={onUpdateChapters}
        onDeleteChapter={onDeleteChapter}
        onDeleteScene={onDeleteScene}
        onUpdateChapterIllustration={vi.fn()}
        onOpenHtmlExport={vi.fn()}
        speech={mockSpeech}
        onPersistNow={vi.fn(async () => ({
          ok: true,
          location: 'local' as const,
          message: 'Saved',
        }))}
        onShareStory={vi.fn()}
        onShareChapter={vi.fn()}
      />,
    );

    // Delete chapter wrapper (scenes preserved)
    fireEvent.click(
      screen.getByRole('button', { name: 'Delete chapter Opening Dispatch' }),
    );
    const chapDialog = screen.getByRole('alertdialog', {
      name: 'Confirm delete chapter Opening Dispatch',
    });
    expect(chapDialog.textContent).toMatch(/preserved as ungrouped scenes/i);
    fireEvent.click(
      within(chapDialog).getByRole('button', { name: 'Confirm Delete' }),
    );
    expect(onDeleteChapter).toHaveBeenCalledWith('chap-1');
    expect(onDeleteScene).not.toHaveBeenCalled();

    // Unassigned blurb row delete button
    fireEvent.click(screen.getByRole('button', { name: 'Delete scene 3' }));
    const unassignedDialog = screen.getByRole('alertdialog', {
      name: 'Confirm delete scene 3',
    });
    fireEvent.click(
      within(unassignedDialog).getByRole('button', { name: 'Confirm Delete' }),
    );
    expect(onDeleteScene).toHaveBeenCalledWith('turn-3');

    // Switch chapter view to blurbs to check remove-from-chapter vs delete-scene
    fireEvent.click(screen.getByRole('button', { name: /Blurbs & Prompts/i }));
    const removeButtons = screen.getAllByRole('button', {
      name: 'Remove blurb from chapter',
    });
    expect(removeButtons).toHaveLength(2);
    fireEvent.click(removeButtons[0]);
    expect(onUpdateChapters).toHaveBeenCalledTimes(1);
    expect(onUpdateChapters).toHaveBeenCalledWith([
      expect.objectContaining({
        id: 'chap-1',
        turnIds: ['turn-2'],
      }),
    ]);

    onDeleteScene.mockClear();
    fireEvent.click(screen.getByRole('button', { name: 'Delete scene 2' }));
    const inChapterDialog = screen.getByRole('alertdialog', {
      name: 'Confirm delete scene 2',
    });
    fireEvent.click(
      within(inChapterDialog).getByRole('button', { name: 'Confirm Delete' }),
    );
    expect(onDeleteScene).toHaveBeenCalledWith('turn-2');
  });

  it('disables scene deletion when a story has only one remaining scene', () => {
    const singleSceneStory = makeStoryWithChapterAndUngrouped();
    singleSceneStory.turns = [singleSceneStory.turns[0]];
    singleSceneStory.chapters = [];
    const onDeleteScene = vi.fn();

    renderWorkspace(singleSceneStory, { onDeleteScene });
    expect(
      screen.getByRole('button', { name: 'Delete scene 1' }),
    ).toBeDisabled();
  });
});
