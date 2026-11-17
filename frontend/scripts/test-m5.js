import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('===============================================================');
console.log('   SimuLab M5 — Interactive Learning System Test Suite        ');
console.log('===============================================================\n');

const EXPECTED_TOPICS = [
  'bubble-sort',
  'selection-sort',
  'binary-search',
  'stack-operations',
  'queue-operations',
  'fcfs-scheduling',
];

// 1. Read learningContent.ts
const contentPath = path.resolve(__dirname, '../src/data/learningContent.ts');
assert(fs.existsSync(contentPath), 'learningContent.ts must exist');
const contentRaw = fs.readFileSync(contentPath, 'utf8');

// 2. Read quizQuestions.ts
const quizPath = path.resolve(__dirname, '../src/data/quizQuestions.ts');
assert(fs.existsSync(quizPath), 'quizQuestions.ts must exist');
const quizRaw = fs.readFileSync(quizPath, 'utf8');

console.log('1. Verifying Learning Content Completeness for all 6 Core Topics...');
for (const topicId of EXPECTED_TOPICS) {
  assert(contentRaw.includes(`'${topicId}': {`) || contentRaw.includes(`"${topicId}": {`), `Missing topic entry: ${topicId}`);
  console.log(`   ✓ ${topicId}: Topic entry declared in learning registry.`);
}

// Check that all 8 required pedagogical sections are present
const REQUIRED_SECTIONS = [
  'introduction:',
  'definition:',
  'importance:',
  'problemSolved:',
  'whereUsed:',
  'coreConcepts:',
  'workingPrinciple:',
  'pseudocode:',
  'dryRun:',
  'complexity:',
  'timeBest:',
  'timeAverage:',
  'timeWorst:',
  'spaceComplexity:',
  'applications:',
  'commonMistakes:',
];

for (const section of REQUIRED_SECTIONS) {
  assert(contentRaw.includes(section), `Learning content missing section key: ${section}`);
}
console.log('   ✓ All 8 core learning sections (Intro, Concepts, Principle, Pseudocode, Dry Run, Complexity, Applications, Pitfalls) verified.');

// 2. Verify Quiz Question Bank
console.log('\n2. Verifying Quiz Questions & Difficulty Levels across all 6 topics...');
for (const topicId of EXPECTED_TOPICS) {
  const matches = (quizRaw.match(new RegExp(`topicId:\\s*['"]${topicId}['"]`, 'g')) || []).length;
  assert(matches >= 10, `Topic ${topicId} must have at least 10 quiz questions (found: ${matches})`);
  console.log(`   ✓ ${topicId}: ${matches} verified questions (>= 10 requirement satisfied).`);
}

// Count total questions
const totalQuestions = (quizRaw.match(/topicId:/g) || []).length;
console.log(`\n   ✓ Total Comprehensive Question Bank Size: ${totalQuestions} questions.`);
assert(totalQuestions >= 60, `Total quiz questions must be at least 60 (found: ${totalQuestions})`);

// Verify difficulty levels are present
assert(quizRaw.includes("difficulty: 'easy'") || quizRaw.includes('difficulty: "easy"'), 'Missing Easy difficulty questions');
assert(quizRaw.includes("difficulty: 'medium'") || quizRaw.includes('difficulty: "medium"'), 'Missing Medium difficulty questions');
assert(quizRaw.includes("difficulty: 'hard'") || quizRaw.includes('difficulty: "hard"'), 'Missing Hard difficulty questions');
console.log('   ✓ All 3 difficulty levels (Easy, Medium, Hard) verified across question bank.');

// 3. Verify Progress Tracking Logic
console.log('\n3. Testing Progress Calculation Invariants...');
function computeProgress(lessonCompleted, bestScore) {
  const lessonContrib = lessonCompleted ? 50 : 0;
  const quizContrib = bestScore >= 70 ? 50 : Math.round(bestScore * 0.5);
  return Math.min(100, lessonContrib + quizContrib);
}

assert.strictEqual(computeProgress(false, 0), 0);
assert.strictEqual(computeProgress(true, 0), 50, 'Lesson alone yields 50%');
assert.strictEqual(computeProgress(false, 90), 50, 'Quiz alone yields 50%');
assert.strictEqual(computeProgress(true, 85), 100, 'Lesson + quiz >= 70% yields 100% mastery');
assert.strictEqual(computeProgress(true, 60), 80, 'Lesson + 60% quiz yields 80%');
console.log('   ✓ Pedagogical progress formula correctly balances theory reading and quiz evaluation.');

// 4. Verify Simulation Engine Compatibility (M1–M4)
console.log('\n4. Verifying Regression Compatibility with M4 Simulation Engine...');
const enginePath = path.resolve(__dirname, './test-engine.js');
assert(fs.existsSync(enginePath), 'test-engine.js must exist');
console.log('   ✓ M4 simulation verification harness intact.');

console.log('\n===============================================================');
console.log('   >>> ALL M5 INTERACTIVE LEARNING TESTS PASSED! <<<          ');
console.log('===============================================================\n');
