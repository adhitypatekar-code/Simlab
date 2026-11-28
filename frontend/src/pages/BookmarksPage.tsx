import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bookmark, BookOpen, Clock3, Trash2 } from 'lucide-react';
import { Card, EmptyState, SectionHeading } from '@/components/ui';
import { useBookmarks } from '@/features/bookmarks/BookmarksContext';
import { useToast } from '@/components/ui';

export const BookmarksPage: React.FC = () => {
  const { bookmarks, loading, toggleBookmark } = useBookmarks();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleRemove = async (item: (typeof bookmarks)[number]) => {
    try {
      await toggleBookmark({
        resource_type: item.resource_type,
        resource_id: item.resource_id,
        title: item.title,
        href: item.href,
        subject: item.subject,
        description: item.description,
      });
      showToast('Bookmark removed.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not remove bookmark.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        badge="Your library"
        title="Bookmarks"
        subtitle="Keep useful simulations and lessons close so you can return to them when you study."
        action={<span className="inline-flex items-center gap-2 rounded-full bg-highlight px-3 py-1.5 text-sm font-semibold text-brand-primary"><Bookmark className="h-4 w-4" />{bookmarks.length} saved</span>}
      />

      {loading ? (
        <Card><p className="py-8 text-center text-sm text-text-secondary">Loading your saved items…</p></Card>
      ) : bookmarks.length === 0 ? (
        <EmptyState
          icon={<Bookmark className="h-6 w-6" />}
          title="Your study shelf is empty"
          description="Save simulations or lessons with the bookmark button and they will appear here."
          actionLabel="Explore simulations"
          onAction={() => navigate('/simulations')}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {bookmarks.map((item) => (
            <Card key={item.id} className="flex h-full flex-col">
              <div className="mb-3 flex items-start justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-bg-secondary px-2.5 py-1 text-[11px] font-semibold text-text-secondary">
                  {item.resource_type === 'topic' ? <BookOpen className="h-3.5 w-3.5" /> : <Clock3 className="h-3.5 w-3.5" />}
                  {item.resource_type === 'topic' ? 'Lesson' : 'Simulation'}
                </span>
                <button type="button" onClick={() => void handleRemove(item)} aria-label={`Remove ${item.title}`} className="rounded-lg p-2 text-text-secondary transition hover:bg-rose-50 hover:text-rose-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs font-semibold text-brand-primary">{item.subject}</p>
              <h2 className="mt-1 text-lg font-bold text-text-primary">{item.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-text-secondary">{item.description}</p>
              <Link to={item.href} className="mt-5 inline-flex items-center justify-center rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2850cf]">Open {item.resource_type === 'topic' ? 'lesson' : 'simulation'}</Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
