import React, { useState } from 'react';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { BookmarkInput } from '@/services/api';
import { useBookmarks } from './BookmarksContext';
import { useToast } from '@/components/ui';

export const BookmarkButton: React.FC<{ resource: BookmarkInput; compact?: boolean }> = ({ resource, compact = false }) => {
  const { loading, isBookmarked, toggleBookmark } = useBookmarks();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const saved = isBookmarked(resource.resource_type, resource.resource_id);

  const handleClick = async () => {
    setSaving(true);
    try {
      const added = await toggleBookmark(resource);
      showToast(added ? 'Saved to your bookmarks.' : 'Removed from your bookmarks.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not update your bookmarks.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleClick()}
      disabled={loading || saving}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${resource.title} from bookmarks` : `Bookmark ${resource.title}`}
      title={saved ? 'Remove bookmark' : 'Save bookmark'}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${compact ? 'h-9 w-9 border-border-default text-text-secondary hover:border-brand-primary hover:text-brand-primary' : 'px-3 py-2 text-sm font-semibold'} ${saved ? 'border-brand-primary/30 bg-highlight text-brand-primary' : 'border-border-default bg-white text-text-secondary hover:bg-bg-secondary'}`}
    >
      {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
      {!compact && (saved ? 'Saved' : 'Save')}
    </button>
  );
};
