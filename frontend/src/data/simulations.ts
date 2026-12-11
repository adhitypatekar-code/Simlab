import type { Simulation, SubjectId } from '@/types';
import catalogue from '../../../shared/catalogue.json';

export const SIMULATIONS: Simulation[] = catalogue.simulations.map((simulation) => ({
  ...simulation,
  subjectId: simulation.subjectId as SubjectId,
  status: simulation.status as Simulation['status'],
  difficulty: simulation.difficulty as Simulation['difficulty'],
  visualizationType: simulation.visualizationType as Simulation['visualizationType'],
}));
