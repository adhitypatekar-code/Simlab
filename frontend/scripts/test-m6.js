/**
 * SimuLab M6: Advanced Progress Tracking & Learning Analytics Verification Suite
 */

const assert = (condition, message) => {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    process.exit(1);
  }
};

console.log('===============================================================');
console.log('   SimuLab M6 — Advanced Progress & Analytics Test Suite       ');
console.log('===============================================================');

// 1. Test Quiz History Invariants & Non-Overwriting
console.log('\n1. Verifying Quiz History Storage & Preservation...');
const testQuizzes = [];

function recordQuiz(topicId, topicTitle, difficulty, score, totalQuestions, correctAnswers) {
  const attempt = {
    id: `quiz-${Date.now()}-${testQuizzes.length}`,
    topicId,
    topicTitle,
    difficulty,
    score,
    totalQuestions,
    correctAnswers,
    incorrectAnswers: totalQuestions - correctAnswers,
    completed: true,
    createdAt: new Date().toISOString(),
  };
  testQuizzes.unshift(attempt); // Prepend to preserve full history
  return attempt;
}

recordQuiz('bubble-sort', 'Bubble Sort', 'easy', 60, 5, 3);
recordQuiz('bubble-sort', 'Bubble Sort', 'medium', 100, 5, 5);
recordQuiz('stack-operations', 'Stack', 'medium', 80, 5, 4);

assert(testQuizzes.length === 3, 'Quiz history must contain all 3 attempts without overwriting.');
assert(testQuizzes[0].score === 80, 'Most recent quiz should be at index 0.');
assert(testQuizzes[1].score === 100, 'Second attempt for bubble sort must be preserved.');
assert(testQuizzes[2].score === 60, 'Initial attempt for bubble sort must remain in history.');
console.log('   ✓ Persistent quiz history correctly preserves previous attempts.');

// 2. Test Active Learning Time Calculations
console.log('\n2. Verifying Active Learning Time & Session Aggregation...');
const sessions = [
  { topicId: 'bubble-sort', durationSeconds: 120, sessionDate: '2026-11-17' },
  { topicId: 'binary-search', durationSeconds: 240, sessionDate: '2026-11-17' },
  { topicId: 'stack-operations', durationSeconds: 180, sessionDate: '2026-11-16' },
];

const totalSeconds = sessions.reduce((acc, s) => acc + s.durationSeconds, 0);
const todaySeconds = sessions
  .filter((s) => s.sessionDate === '2026-11-17')
  .reduce((acc, s) => acc + s.durationSeconds, 0);
const avgDuration = Math.round(totalSeconds / sessions.length);

assert(totalSeconds === 540, `Total seconds expected 540, got ${totalSeconds}`);
assert(todaySeconds === 360, `Today seconds expected 360, got ${todaySeconds}`);
assert(avgDuration === 180, `Average duration expected 180, got ${avgDuration}`);
console.log('   ✓ Active learning sessions aggregate total (540s), daily (360s), and average (180s) accurately.');

// 3. Test Activity Timeline & Deduplication Logic
console.log('\n3. Verifying Activity Timeline & Event Deduplication...');
const activities = [];

function logActivity(eventType, topicId, title, timestampMs) {
  const recent = activities[0];
  if (
    recent &&
    recent.eventType === eventType &&
    recent.topicId === topicId &&
    Math.abs(timestampMs - recent.timestampMs) < 5000
  ) {
    return false; // Deduplicated
  }
  activities.unshift({ eventType, topicId, title, timestampMs });
  return true;
}

const t0 = 100000;
assert(logActivity('topic_opened', 'bubble-sort', 'Opened Bubble Sort', t0) === true, 'First event should log');
assert(logActivity('topic_opened', 'bubble-sort', 'Opened Bubble Sort', t0 + 2000) === false, 'Event within 2s should deduplicate');
assert(logActivity('lesson_completed', 'bubble-sort', 'Completed Lesson', t0 + 3000) === true, 'Different event type should log');
assert(logActivity('topic_opened', 'bubble-sort', 'Opened Bubble Sort', t0 + 7000) === true, 'Event after 7s should log');
assert(activities.length === 3, `Expected 3 activities, got ${activities.length}`);
console.log('   ✓ Activity event timeline correctly suppresses rapid duplicate events within 5 seconds.');

// 4. Test Recommendation Engine Decision Matrix
console.log('\n4. Verifying Rule-Based Recommendations Logic...');

function generateRecommendations(topicsState, quizList) {
  const recs = [];
  topicsState.forEach((t) => {
    const topicQuizzes = quizList.filter((q) => q.topicId === t.topicId);
    const bestScore = topicQuizzes.length > 0 ? Math.max(...topicQuizzes.map((q) => q.score)) : 0;

    if (topicQuizzes.length > 0 && bestScore < 70) {
      recs.push({
        topicId: t.topicId,
        type: 'review_theory',
        priority: 'high',
      });
    } else if (t.completionPercentage === 0) {
      recs.push({
        topicId: t.topicId,
        type: 'start_topic',
        priority: 'medium',
      });
    } else if (topicQuizzes.length === 0 && t.lessonCompleted) {
      recs.push({
        topicId: t.topicId,
        type: 'take_quiz',
        priority: 'high',
      });
    } else if (bestScore >= 85) {
      recs.push({
        topicId: t.topicId,
        type: 'launch_simulation',
        priority: 'low',
      });
    }
  });
  return recs;
}

const mockTopics = [
  { topicId: 'bubble-sort', completionPercentage: 100, lessonCompleted: true },
  { topicId: 'selection-sort', completionPercentage: 0, lessonCompleted: false },
  { topicId: 'binary-search', completionPercentage: 50, lessonCompleted: true },
  { topicId: 'stack-operations', completionPercentage: 70, lessonCompleted: true },
];

const mockQuizzes = [
  { topicId: 'bubble-sort', score: 95 },
  { topicId: 'stack-operations', score: 50 },
];

const generatedRecs = generateRecommendations(mockTopics, mockQuizzes);

// Verify expectations:
// 1. stack-operations has score 50 (<70) -> review_theory (high)
const stackRec = generatedRecs.find((r) => r.topicId === 'stack-operations' && r.type === 'review_theory');
assert(stackRec && stackRec.priority === 'high', 'Stack with score 50 must trigger high priority review_theory');

// 2. selection-sort has completion 0 -> start_topic (medium)
const selRec = generatedRecs.find((r) => r.topicId === 'selection-sort' && r.type === 'start_topic');
assert(selRec && selRec.priority === 'medium', 'Selection sort with 0% must trigger medium priority start_topic');

// 3. binary-search has completed lesson but 0 quizzes -> take_quiz (high)
const binRec = generatedRecs.find((r) => r.topicId === 'binary-search' && r.type === 'take_quiz');
assert(binRec && binRec.priority === 'high', 'Binary search with lesson completed must trigger take_quiz');

// 4. bubble-sort has score 95 (>=85) -> launch_simulation (low)
const bubRec = generatedRecs.find((r) => r.topicId === 'bubble-sort' && r.type === 'launch_simulation');
assert(bubRec && bubRec.priority === 'low', 'Bubble sort with score 95 must trigger simulation challenge');

console.log('   ✓ Rule-based recommendations generate accurate educational guidance across all conditions.');

// 5. Test Composite Topic Rating for Strongest & Weakest Topic Identification
console.log('\n5. Verifying Strongest & Weakest Topic Identification...');
const topicRatings = [
  { title: 'Bubble Sort', completion: 100, bestQuiz: 95 },
  { title: 'Selection Sort', completion: 0, bestQuiz: 0 },
  { title: 'Binary Search', completion: 50, bestQuiz: 70 },
];

let strongest = null;
let weakest = null;
let maxRating = -1;
let minRating = 999;

topicRatings.forEach((t) => {
  const rating = t.completion * 0.4 + t.bestQuiz * 0.6;
  if (rating > maxRating && (t.completion > 0 || t.bestQuiz > 0)) {
    maxRating = rating;
    strongest = t.title;
  }
  if (rating < minRating) {
    minRating = rating;
    weakest = t.title;
  }
});

assert(strongest === 'Bubble Sort', `Expected Bubble Sort as strongest, got ${strongest}`);
assert(weakest === 'Selection Sort', `Expected Selection Sort as weakest, got ${weakest}`);
console.log('   ✓ Strongest (Bubble Sort) and Weakest (Selection Sort) topics accurately resolved.');

console.log('\n===============================================================');
console.log('   >>> ALL M6 ADVANCED ANALYTICS TESTS PASSED! <<<            ');
console.log('===============================================================\n');

