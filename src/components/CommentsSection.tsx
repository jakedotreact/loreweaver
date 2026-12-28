import React, { useMemo, useState } from 'react';
import { CornerDownRight, MessageSquare, Send, Trash2 } from 'lucide-react';
import {
  CommentTargetType,
  StoryChapter,
  StoryComment,
  StoryTurn,
} from '../types/story';
import {
  buildCommentTree,
  CommentThreadNode,
  formatTargetBadgeLabel,
  getScopedComments,
} from '../utils/commentsTree';

export interface CommentAddPayload {
  body: string;
  authorName?: string;
  targetType: CommentTargetType;
  targetId: string;
  targetLabel?: string;
  chapterOrSceneLabel?: string;
  parentCommentId?: string;
}

interface CommentsSectionProps {
  storyId: string;
  comments: StoryComment[];
  chapters: StoryChapter[];
  turns: StoryTurn[];
  scope: CommentTargetType;
  targetId: string;
  targetLabel?: string;
  currentReaderUid: string;
  currentReaderName: string;
  isOwner: boolean;
  onAddComment: (storyId: string, payload: CommentAddPayload) => Promise<void> | void;
  onDeleteComment: (storyId: string, commentId: string) => Promise<void> | void;
  compact?: boolean;
}

export const CommentsSection: React.FC<CommentsSectionProps> = ({
  storyId,
  comments,
  chapters,
  turns,
  scope,
  targetId,
  targetLabel,
  currentReaderUid,
  currentReaderName,
  isOwner,
  onAddComment,
  onDeleteComment,
  compact = false,
}) => {
  const [selectedTarget, setSelectedTarget] = useState<string>('');
  const [commentBody, setCommentBody] = useState('');
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const scopedComments = useMemo(
    () =>
      getScopedComments({
        comments,
        scope,
        targetId,
        chapters,
        turns,
      }),
    [comments, scope, targetId, chapters, turns],
  );

  const commentTree = useMemo(
    () => buildCommentTree(scopedComments),
    [scopedComments],
  );

  // Determine default anchor target & label based on current view scope
  const resolveAnchorForPost = (): {
    targetType: CommentTargetType;
    targetId: string;
    targetLabel?: string;
  } => {
    if (selectedTarget.startsWith('scene:')) {
      const id = selectedTarget.slice(6);
      const t = turns.find((item) => item.id === id);
      if (t) {
        return {
          targetType: 'scene',
          targetId: t.id,
          targetLabel: `Scene ${String(t.turnNumber).padStart(2, '0')} — ${t.sceneTitle}`,
        };
      }
    }
    if (selectedTarget.startsWith('chapter:')) {
      const id = selectedTarget.slice(8);
      const ch = chapters.find((item) => item.id === id);
      if (ch) {
        return {
          targetType: 'chapter',
          targetId: ch.id,
          targetLabel: `Chapter ${String(ch.chapterNumber).padStart(2, '0')} — ${ch.title}`,
        };
      }
    }
    return {
      targetType: scope,
      targetId: targetId || storyId,
      targetLabel: targetLabel,
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = commentBody.trim();
    if (!cleaned || submitting) return;
    setCommentError(null);
    setSubmitting(true);
    try {
      const anchor = resolveAnchorForPost();
      await onAddComment(storyId, {
        body: cleaned,
        authorName: currentReaderName || 'Reader',
        targetType: anchor.targetType,
        targetId: anchor.targetId,
        targetLabel: anchor.targetLabel,
        chapterOrSceneLabel: anchor.targetLabel,
      });
      setCommentBody('');
      setSelectedTarget('');
    } catch (err) {
      setCommentError(
        err instanceof Error ? err.message : 'Unable to post comment.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitReply = async (e: React.FormEvent, parent: StoryComment) => {
    e.preventDefault();
    const cleaned = replyBody.trim();
    if (!cleaned || submitting) return;
    setCommentError(null);
    setSubmitting(true);
    try {
      await onAddComment(storyId, {
        body: cleaned,
        authorName: currentReaderName || 'Reader',
        targetType: parent.targetType || scope,
        targetId: parent.targetId || targetId || storyId,
        targetLabel: parent.targetLabel || parent.chapterOrSceneLabel || targetLabel,
        chapterOrSceneLabel:
          parent.chapterOrSceneLabel || parent.targetLabel || targetLabel,
        parentCommentId: parent.id,
      });
      setReplyBody('');
      setReplyingToId(null);
    } catch (err) {
      setCommentError(err instanceof Error ? err.message : 'Unable to post reply.');
    } finally {
      setSubmitting(false);
    }
  };

  const scopeHint =
    scope === 'story'
      ? 'Full Story · includes story, chapter & scene comments'
      : scope === 'chapter'
        ? 'Chapter · includes chapter & nested scene comments'
        : 'Current Scene · scoped to this scene';

  const renderNode = (node: CommentThreadNode, depth: number) => {
    const { comment, replies } = node;
    const canDelete = isOwner || comment.authorUid === currentReaderUid;
    const badgeLabel = formatTargetBadgeLabel(comment, chapters, turns);

    return (
      <div
        key={comment.id}
        className={
          depth === 0
            ? 'py-4 space-y-2.5'
            : 'pl-4 border-l-2 border-neutral-200 dark:border-[#263042] space-y-2 pt-2'
        }
      >
        <div className="space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              {depth > 0 && (
                <CornerDownRight className="w-3.5 h-3.5 text-[#6B7280] dark:text-[#94A3B8] shrink-0" />
              )}
              <span className="font-semibold text-[#111827] dark:text-[#F1F5F9]">
                {comment.authorName}
              </span>
              {badgeLabel && (
                <>
                  <span className="text-[#9CA3AF] dark:text-[#64748B]">·</span>
                  <span className="text-[#4B5563] dark:text-[#CBD5E1]">on {badgeLabel}</span>
                </>
              )}
            </div>
            <span className="font-mono text-[11px] text-[#6B7280] dark:text-[#94A3B8]">
              {new Date(comment.createdAtMs).toLocaleString()}
            </span>
          </div>

          <p className="text-sm text-[#1F2937] dark:text-[#E2E8F0] leading-relaxed whitespace-pre-wrap">
            {comment.body}
          </p>

          <div className="flex items-center gap-4 pt-0.5 text-xs">
            <button
              type="button"
              onClick={() => {
                setReplyingToId((prev) =>
                  prev === comment.id ? null : comment.id,
                );
                setReplyBody('');
              }}
              className="font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:underline cursor-pointer"
            >
              {replyingToId === comment.id ? 'Cancel Reply' : 'Reply'}
            </button>

            {canDelete && (
              <button
                type="button"
                onClick={() => void onDeleteComment(storyId, comment.id)}
                className="inline-flex items-center gap-1 text-[#6B7280] dark:text-[#94A3B8] hover:text-[#DC2626] dark:hover:text-[#FCA5A5] cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                Delete
              </button>
            )}
          </div>
        </div>

        {replyingToId === comment.id && (
          <form
            onSubmit={(e) => void handleSubmitReply(e, comment)}
            className="pl-4 border-l-2 border-[#BFDBFE] dark:border-[#1E40AF]/70 space-y-2 pt-1"
          >
            <textarea
              rows={2}
              value={replyBody}
              onChange={(e) => setReplyBody(e.target.value)}
              placeholder={`Reply to ${comment.authorName}...`}
              className="w-full px-3 py-2 text-xs text-[#111827] dark:text-[#F1F5F9] bg-white dark:bg-[#111827] border border-neutral-300 dark:border-[#334155] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] dark:focus:ring-[#60A5FA]"
            />
            <button
              type="submit"
              disabled={!replyBody.trim() || submitting}
              className="px-3 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] dark:bg-[#2563EB] hover:bg-[#1E40AF] dark:hover:bg-[#1D4ED8] rounded-lg disabled:opacity-40 cursor-pointer"
            >
              Post Reply
            </button>
          </form>
        )}

        {replies.length > 0 && (
          <div className="space-y-2">
            {replies.map((child) => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <section
      aria-labelledby="story-comments-heading"
      className={`bg-white dark:bg-[#111827] border border-neutral-200 dark:border-[#263042] rounded-xl ${
        compact ? 'p-5 space-y-5' : 'p-6 sm:p-8 space-y-6'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 dark:border-[#263042] pb-3">
        <div>
          <h2
            id="story-comments-heading"
            className="font-editorial text-xl font-semibold text-[#111827] dark:text-[#F1F5F9] flex items-center gap-2"
          >
            <MessageSquare className="w-5 h-5 text-[#1D4ED8] dark:text-[#60A5FA]" />
            Comments ({scopedComments.length})
          </h2>
          <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-0.5">{scopeHint}</p>
        </div>
        <p className="text-xs text-[#4B5563] dark:text-[#CBD5E1]">
          Posting as <span className="font-semibold text-[#111827] dark:text-[#F1F5F9]">{currentReaderName}</span>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {scope !== 'scene' && (chapters.length > 0 || turns.length > 0) && (
          <div>
            <label
              htmlFor={`comment-anchor-${scope}`}
              className="block text-xs font-medium text-[#4B5563] dark:text-[#CBD5E1] mb-1"
            >
              Comment Anchor (Optional)
            </label>
            <select
              id={`comment-anchor-${scope}`}
              value={selectedTarget}
              onChange={(e) => setSelectedTarget(e.target.value)}
              className="w-full px-3 py-2 text-xs text-[#111827] dark:text-[#F1F5F9] bg-white dark:bg-[#111827] border border-neutral-300 dark:border-[#334155] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] dark:focus:ring-[#60A5FA]"
            >
              <option value="">
                {targetLabel ? `Current View (${targetLabel})` : 'Full Story'}
              </option>
              {scope === 'story' &&
                chapters.map((ch) => (
                  <option key={ch.id} value={`chapter:${ch.id}`}>
                    Chapter {String(ch.chapterNumber).padStart(2, '0')} — {ch.title}
                  </option>
                ))}
              {turns
                .filter((t) => {
                  if (scope !== 'chapter') return true;
                  const ch = chapters.find((c) => c.id === targetId);
                  return ch ? ch.turnIds.includes(t.id) : true;
                })
                .map((t) => (
                  <option key={t.id} value={`scene:${t.id}`}>
                    Scene {String(t.turnNumber).padStart(2, '0')} — {t.sceneTitle}
                  </option>
                ))}
            </select>
          </div>
        )}

        <div>
          <label
            htmlFor={`comment-body-${scope}`}
            className="block text-xs font-medium text-[#4B5563] dark:text-[#CBD5E1] mb-1"
          >
            Leave a Comment
          </label>
          <textarea
            id={`comment-body-${scope}`}
            rows={compact ? 2 : 3}
            value={commentBody}
            onChange={(e) => setCommentBody(e.target.value)}
            placeholder="Share thoughts, feedback, or continuity notes..."
            maxLength={4000}
            className="w-full px-3 py-2.5 text-sm text-[#111827] dark:text-[#F1F5F9] bg-white dark:bg-[#111827] border border-neutral-300 dark:border-[#334155] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] dark:focus:ring-[#60A5FA]"
          />
        </div>

        {commentError && (
          <p className="text-xs text-[#B91C1C] dark:text-[#FCA5A5]" role="alert">
            {commentError}
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!commentBody.trim() || submitting}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1D4ED8] dark:bg-[#2563EB] hover:bg-[#1E40AF] dark:hover:bg-[#1D4ED8] rounded-lg disabled:opacity-40 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            Post Comment
          </button>
        </div>
      </form>

      {commentTree.length === 0 ? (
        <p className="text-sm text-[#6B7280] dark:text-[#94A3B8] py-4 text-center border-t border-neutral-200 dark:border-[#263042]">
          No comments in this view yet. Be the first to leave a note.
        </p>
      ) : (
        <div className="divide-y divide-neutral-200 dark:divide-[#263042] border-t border-neutral-200 dark:border-[#263042]">
          {commentTree.map((node) => renderNode(node, 0))}
        </div>
      )}
    </section>
  );
};
