import React, { useState, useMemo } from 'react';
import { SUBJECTS } from '@/data/subjects';
import { SubjectCard } from '@/components/subjects/SubjectCard';
import { SectionHeading, SearchInput, EmptyState } from '@/components/ui';

export const SubjectsPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'dsa' | 'os' | 'oop' | 'cn'>('all');

  const filteredSubjects = useMemo(() => {
    return SUBJECTS.filter((subj) => {
      const matchesFilter = selectedFilter === 'all' || subj.id === selectedFilter;
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        subj.name.toLowerCase().includes(query) ||
        subj.shortName.toLowerCase().includes(query) ||
        subj.description.toLowerCase().includes(query) ||
        subj.topics.some((t) =>
          t.name.toLowerCase().includes(query) ||
          t.items.some((item) => item.toLowerCase().includes(query)),
        );

      return matchesFilter && matchesSearch;
    });
  }, [searchQuery, selectedFilter]);

  return (
    <div className="space-y-8">
      {/* Page Title & Breadcrumb header */}
      <div>
        <SectionHeading
          badge="Curriculum Directory"
          title="Computer Science Subject Explorer"
          subtitle="Explore comprehensive conceptual tracks covering Data Structures, Operating Systems, OOP Architecture, and Network Protocols."
        />
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-border-default shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {[
            { id: 'all', label: 'All Subjects' },
            { id: 'dsa', label: 'DSA' },
            { id: 'os', label: 'OS' },
            { id: 'oop', label: 'OOP' },
            { id: 'cn', label: 'Networks' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedFilter(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedFilter === tab.id
                  ? 'bg-brand-primary text-white shadow-xs'
                  : 'text-text-secondary hover:text-text-primary hover:bg-bg-secondary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="w-full md:w-80">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search subjects or topics..."
          />
        </div>
      </div>

      {/* Results Count */}
      <div className="text-xs text-text-secondary flex items-center justify-between">
        <span>
          Showing <strong>{filteredSubjects.length}</strong> of {SUBJECTS.length} subjects
        </span>
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="text-brand-primary hover:underline"
          >
            Clear search
          </button>
        )}
      </div>

      {/* Subject Grid or Empty State */}
      {filteredSubjects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {filteredSubjects.map((subject) => (
            <SubjectCard key={subject.id} subject={subject} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No matching subjects found"
          description={`We couldn't find any subjects or topics matching "${searchQuery}".`}
          actionLabel="Reset Search & Filters"
          onAction={() => {
            setSearchQuery('');
            setSelectedFilter('all');
          }}
        />
      )}
    </div>
  );
};
