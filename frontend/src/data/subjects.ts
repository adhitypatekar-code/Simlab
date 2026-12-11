import type { Simulation, Subject, SubjectId } from '@/types';
import catalogue from '../../../shared/catalogue.json';
import { SIMULATIONS } from './simulations';

const countAvailable = (subjectId: SubjectId, category?: Simulation['category']) =>
  SIMULATIONS.filter(
    (simulation) =>
      simulation.subjectId === subjectId &&
      simulation.status === 'available' &&
      (category === undefined || simulation.category === category),
  ).length;

export const SUBJECTS: Subject[] = catalogue.subjects.map((subject) => {
  const id = subject.id as SubjectId;

  return {
    ...subject,
    id,
    iconName: subject.iconName as Subject['iconName'],
    simulationCount: countAvailable(id),
    topics: subject.topics.map((topic) => ({
      ...topic,
      simulationCount: countAvailable(id, topic.name),
    })),
  };
});
