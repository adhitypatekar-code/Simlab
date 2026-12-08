import { describe, expect, it } from 'vitest';
import { simulationRegistry } from '@/features/simulations/engine/registry/simulationRegistry';
import { LEARNING_CONTENT } from './learningContent';
import { QUIZ_QUESTIONS } from './quizQuestions';
import { SIMULATIONS } from './simulations';
import { SUBJECTS } from './subjects';

const newlyAddedSimulationIds = [
  'merge-sort',
  'round-robin-scheduling',
  'vtable-dispatch',
  'tcp-handshake-sim',
];

describe('simulation catalog integration', () => {
  it('registers all ten available simulations and includes learning and quiz content for additions', () => {
    const availableSimulations = SIMULATIONS.filter((simulation) => simulation.status === 'available');
    const registeredIds = new Set(simulationRegistry.getAll().map((simulation) => simulation.id));

    expect(availableSimulations).toHaveLength(10);
    expect(availableSimulations.every((simulation) => registeredIds.has(simulation.id))).toBe(true);

    newlyAddedSimulationIds.forEach((id) => {
      expect(LEARNING_CONTENT[id]).toBeDefined();
      expect(QUIZ_QUESTIONS.filter((question) => question.topicId === id)).toHaveLength(6);
    });
  });

  it('derives subject and topic counts from available simulation metadata', () => {
    SUBJECTS.forEach((subject) => {
      const availableForSubject = SIMULATIONS.filter(
        (simulation) => simulation.subjectId === subject.id && simulation.status === 'available',
      );
      expect(subject.simulationCount).toBe(availableForSubject.length);

      subject.topics.forEach((topic) => {
        expect(topic.simulationCount).toBe(
          availableForSubject.filter((simulation) => simulation.category === topic.name).length,
        );
      });
    });
  });
});
