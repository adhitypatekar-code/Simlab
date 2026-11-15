import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SIMULATIONS } from '@/data/simulations';
import { SimulationCard } from '@/components/simulations/SimulationCard';
import { SectionHeading, SearchInput, EmptyState } from '@/components/ui';

export const SimulationCatalogPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || '';

  const [searchQuery, setSearchQuery] = useState(queryParam);
  const [subjectFilter, setSubjectFilter] = useState<'all' | 'dsa' | 'os' | 'oop' | 'cn'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | 'Beginner' | 'Intermediate' | 'Advanced'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'coming-soon'>('all');

  useEffect(() => {
    if (queryParam) {
      setSearchQuery(queryParam);
    }
  }, [queryParam]);

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    if (val) {
      setSearchParams({ q: val });
    } else {
      setSearchParams({});
    }
  };

  const filteredSimulations = useMemo(() => {
    return SIMULATIONS.filter((sim) => {
      const matchesSubject = subjectFilter === 'all' || sim.subjectId === subjectFilter;
      const matchesDifficulty = difficultyFilter === 'all' || sim.difficulty === difficultyFilter;
      const matchesStatus = statusFilter === 'all' || sim.status === statusFilter;

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        sim.title.toLowerCase().includes(q) ||
        sim.description.toLowerCase().includes(q) ||
        sim.subjectName.toLowerCase().includes(q) ||
        sim.category.toLowerCase().includes(q);

      return matchesSubject && matchesDifficulty && matchesStatus && matchesSearch;
    });
  }, [searchQuery, subjectFilter, difficultyFilter, statusFilter]);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <SectionHeading
          badge="Interactive Catalogue"
          title="Simulation Explorer"
          subtitle="Discover step-through visual simulations designed to render runtime memory, CPU pipelines, and data structures observable."
        />
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-5 rounded-2xl border border-border-default shadow-xs space-y-4">
        {/* Search Input */}
        <div>
          <SearchInput
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search by algorithm name, subject, or concept (e.g. Bubble Sort, FCFS, Stack)..."
          />
        </div>

        {/* Filter Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-border-default text-xs">
          {/* Subject Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-text-secondary mr-1">Subject:</span>
            {[
              { id: 'all', label: 'All' },
              { id: 'dsa', label: 'DSA' },
              { id: 'os', label: 'OS' },
              { id: 'oop', label: 'OOP' },
              { id: 'cn', label: 'Networks' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSubjectFilter(tab.id as any)}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  subjectFilter === tab.id
                    ? 'bg-brand-primary text-white shadow-xs'
                    : 'text-text-secondary hover:text-text-primary hover:bg-bg-secondary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Difficulty & Status Selectors */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-text-secondary">Difficulty:</span>
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value as any)}
                className="bg-bg-secondary text-text-primary text-xs px-2.5 py-1 rounded-lg border border-border-default focus:border-brand-primary outline-none"
              >
                <option value="all">All Difficulties</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-text-secondary">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="bg-bg-secondary text-text-primary text-xs px-2.5 py-1 rounded-lg border border-border-default focus:border-brand-primary outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="available">Available in Foundation</option>
                <option value="coming-soon">Coming Soon</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-text-secondary">
        <span>
          Showing <strong>{filteredSimulations.length}</strong> of {SIMULATIONS.length} simulations
        </span>
        {(searchQuery || subjectFilter !== 'all' || difficultyFilter !== 'all' || statusFilter !== 'all') && (
          <button
            onClick={() => {
              setSearchQuery('');
              setSubjectFilter('all');
              setDifficultyFilter('all');
              setStatusFilter('all');
              setSearchParams({});
            }}
            className="text-brand-primary hover:underline font-medium"
          >
            Clear all filters
          </button>
        )}
      </div>

      {/* Grid or Empty State */}
      {filteredSimulations.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSimulations.map((sim) => (
            <SimulationCard key={sim.id} simulation={sim} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No simulations found"
          description={`No simulations matched your current filter selection and query "${searchQuery}".`}
          actionLabel="Reset Filters"
          onAction={() => {
            setSearchQuery('');
            setSubjectFilter('all');
            setDifficultyFilter('all');
            setStatusFilter('all');
            setSearchParams({});
          }}
        />
      )}
    </div>
  );
};
