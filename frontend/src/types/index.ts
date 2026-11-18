export interface HealthResponse {
  status: string;
  application: string;
  database?: string;
  environment?: string;
}

export type SubjectId = 'dsa' | 'os' | 'oop' | 'cn';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SimulationStatus = 'available' | 'coming-soon';

export type VisualizationType = 'array' | 'graph' | 'tree' | 'timeline' | 'memory' | 'network';

export interface TopicCategory {
  id: string;
  name: string;
  description: string;
  simulationCount: number;
  items: string[];
}

export interface Subject {
  id: SubjectId;
  name: string;
  shortName: string;
  title: string;
  description: string;
  accentColor: string;
  badgeBg: string;
  iconName: 'Code2' | 'Cpu' | 'Box' | 'Network';
  topicCount: number;
  simulationCount: number;
  topics: TopicCategory[];
  features: string[];
}

export interface SimulationComplexity {
  time: string;
  space: string;
  worstTime?: string;
}

export interface Simulation {
  id: string;
  title: string;
  slug: string;
  subjectId: SubjectId;
  subjectName: string;
  difficulty: DifficultyLevel;
  description: string;
  estimatedTime: string;
  status: SimulationStatus;
  category: string;
  visualizationType: VisualizationType;
  complexity?: SimulationComplexity;
  keyTakeaways: string[];
  pseudocodePreview?: string[];
  instructions?: string[];
}

export interface StudentStats {
  subjectsAvailable: number;
  simulationsCompleted: number;
  totalSimulations: number;
  learningProgressPercentage: number;
  quizScorePercentage: number;
  isDemoData: boolean;
}

export interface RecentModule {
  id: string;
  simulationId: string;
  title: string;
  subjectId: SubjectId;
  subjectName: string;
  lastAccessed: string;
  progress: number;
  status: 'In Progress' | 'Completed';
}
