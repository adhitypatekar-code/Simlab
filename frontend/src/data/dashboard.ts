import { StudentStats, RecentModule } from '@/types';

export const DEMO_STUDENT_STATS: StudentStats = {
  subjectsAvailable: 4,
  simulationsCompleted: 6,
  totalSimulations: 10,
  learningProgressPercentage: 60,
  quizScorePercentage: 88,
  isDemoData: true,
};

export const RECENT_MODULES: RecentModule[] = [
  {
    id: 'recent-1',
    simulationId: 'bubble-sort',
    title: 'Bubble Sort Algorithm',
    subjectId: 'dsa',
    subjectName: 'Data Structures & Algorithms',
    lastAccessed: '2 hours ago',
    progress: 100,
    status: 'Completed',
  },
  {
    id: 'recent-2',
    simulationId: 'binary-search',
    title: 'Binary Search Algorithm',
    subjectId: 'dsa',
    subjectName: 'Data Structures & Algorithms',
    lastAccessed: 'Yesterday',
    progress: 75,
    status: 'In Progress',
  },
  {
    id: 'recent-3',
    simulationId: 'fcfs-scheduling',
    title: 'FCFS CPU Scheduling',
    subjectId: 'os',
    subjectName: 'Operating Systems',
    lastAccessed: '3 days ago',
    progress: 40,
    status: 'In Progress',
  },
];
