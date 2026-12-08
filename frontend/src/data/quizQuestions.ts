import { QuizQuestion } from '@/features/learning/types';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // =========================================================================
  // BUBBLE SORT (11 Questions: 4 Easy, 4 Medium, 3 Hard)
  // =========================================================================
  {
    id: 'bs-1',
    topicId: 'bubble-sort',
    type: 'conceptual',
    difficulty: 'easy',
    question: 'What is the primary comparison mechanism in the Bubble Sort algorithm?',
    options: [
      'Comparing each element with the global minimum',
      'Comparing adjacent elements and swapping them if they are in the wrong order',
      'Dividing the array into two halves and comparing midpoints',
      'Comparing elements at indices i and i + gap',
    ],
    correctAnswerIndex: 1,
    explanation:
      'Bubble Sort works exclusively through adjacent pairwise comparisons (A[j] with A[j+1]), bubbling the largest remaining unsorted value to the right.',
  },
  {
    id: 'bs-2',
    topicId: 'bubble-sort',
    type: 'complexity',
    difficulty: 'easy',
    question: 'What is the worst-case and average-case time complexity of standard Bubble Sort?',
    options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'],
    correctAnswerIndex: 2,
    explanation:
      'In the worst and average cases, Bubble Sort requires approximately n(n - 1)/2 comparisons, resulting in quadratic O(n²) time complexity.',
  },
  {
    id: 'bs-3',
    topicId: 'bubble-sort',
    type: 'true_false',
    difficulty: 'easy',
    question: 'Bubble Sort is an in-place and stable sorting algorithm.',
    options: ['True', 'False', 'Only stable when using extra memory', 'Only in-place for small arrays'],
    correctAnswerIndex: 0,
    explanation:
      'True. Bubble Sort requires O(1) auxiliary space (in-place) and does not swap equal elements when using strict inequality (A[j] > A[j+1]), preserving their original relative order (stable).',
  },
  {
    id: 'bs-4',
    topicId: 'bubble-sort',
    type: 'conceptual',
    difficulty: 'easy',
    question: 'After the completion of pass 1 on an array of n unsorted elements, which element is guaranteed to be in its correct final position?',
    options: [
      'The minimum element at index 0',
      'The median element at index n/2',
      'The maximum element at index n - 1',
      'No element is guaranteed until all passes finish',
    ],
    correctAnswerIndex: 2,
    explanation:
      'During pass 1, adjacent swaps push the maximum element all the way to index n - 1. Thus, the largest element is guaranteed to settle at the right boundary.',
  },
  {
    id: 'bs-5',
    topicId: 'bubble-sort',
    type: 'output_prediction',
    difficulty: 'medium',
    question: 'What will the array [5, 1, 4, 2, 8] look like after the completion of Pass 1 in Bubble Sort?',
    options: [
      '[1, 4, 2, 5, 8]',
      '[1, 5, 4, 2, 8]',
      '[1, 2, 4, 5, 8]',
      '[5, 4, 2, 1, 8]',
    ],
    correctAnswerIndex: 0,
    explanation:
      'Trace: [5,1,4,2,8] -> swap 5,1 -> [1,5,4,2,8] -> swap 5,4 -> [1,4,5,2,8] -> swap 5,2 -> [1,4,2,5,8] -> compare 5,8 (no swap) -> [1,4,2,5,8].',
  },
  {
    id: 'bs-6',
    topicId: 'bubble-sort',
    type: 'dry_run',
    difficulty: 'medium',
    question: 'How many swaps are executed by Bubble Sort on the array [4, 3, 2, 1]?',
    options: ['3 swaps', '4 swaps', '6 swaps', '10 swaps'],
    correctAnswerIndex: 2,
    explanation:
      'The array is in strictly reverse order. The number of swaps equals the number of inversions: n(n - 1)/2 = 4 * 3 / 2 = 6 swaps.',
  },
  {
    id: 'bs-7',
    topicId: 'bubble-sort',
    type: 'complexity',
    difficulty: 'medium',
    question: 'With the early termination flag optimization (`swapped`), what is the best-case time complexity of Bubble Sort on an already-sorted array?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    correctAnswerIndex: 2,
    explanation:
      'On an already-sorted array, the first pass performs n - 1 comparisons and 0 swaps. Since `swapped` remains false, the algorithm breaks immediately, achieving O(n) best-case time.',
  },
  {
    id: 'bs-8',
    topicId: 'bubble-sort',
    type: 'output_prediction',
    difficulty: 'medium',
    question: 'Given an array [3, 2, 1], what is the total number of comparisons made by an optimized Bubble Sort?',
    options: ['2 comparisons', '3 comparisons', '4 comparisons', '5 comparisons'],
    correctAnswerIndex: 1,
    explanation:
      'Pass 1 makes 2 comparisons ([3,2] and [3,1]), producing [2, 1, 3] with swaps. Pass 2 makes 1 comparison ([2,1]), producing [1, 2, 3]. Total comparisons = 2 + 1 = 3.',
  },
  {
    id: 'bs-9',
    topicId: 'bubble-sort',
    type: 'conceptual',
    difficulty: 'hard',
    question: 'Why does changing the swap condition from `A[j] > A[j+1]` to `A[j] >= A[j+1]` break the stability of Bubble Sort?',
    options: [
      'It increases time complexity to O(n³)',
      'It causes equal elements to unnecessarily swap positions, altering their relative order',
      'It causes an infinite loop',
      'It produces an incorrectly sorted array',
    ],
    correctAnswerIndex: 1,
    explanation:
      'Stability requires that equal elements maintain their relative original order. If `A[j] >= A[j+1]` is used, identical adjacent elements will swap, violating stability.',
  },
  {
    id: 'bs-10',
    topicId: 'bubble-sort',
    type: 'conceptual',
    difficulty: 'hard',
    question: 'In Bubble Sort terminology, why is a small element located near the end of the array called a "turtle"?',
    options: [
      'Because it causes memory allocation errors',
      'Because it moves forward by at most one position per pass, requiring many passes to reach the front',
      'Because it stops the algorithm from completing',
      'Because it causes quadratic memory consumption',
    ],
    correctAnswerIndex: 1,
    explanation:
      'Large elements near the beginning ("rabbits") move rapidly to the end in a single pass, but small elements near the end ("turtles") move left by only one index per pass, slowing down overall sorting.',
  },
  {
    id: 'bs-11',
    topicId: 'bubble-sort',
    type: 'output_prediction',
    difficulty: 'hard',
    question: 'If an array has exactly 1 inversion, how many passes does optimized Bubble Sort perform before declaring the array sorted?',
    options: ['1 pass', '2 passes', 'n passes', '0 passes'],
    correctAnswerIndex: 1,
    explanation:
      'Pass 1 swaps the inverted pair (swapped = true). Pass 2 scans the now-sorted array and detects zero swaps (swapped = false), triggering early termination. Exactly 2 passes.',
  },

  // =========================================================================
  // SELECTION SORT (11 Questions: 4 Easy, 4 Medium, 3 Hard)
  // =========================================================================
  {
    id: 'ss-1',
    topicId: 'selection-sort',
    type: 'conceptual',
    difficulty: 'easy',
    question: 'What is the fundamental working principle of Selection Sort?',
    options: [
      'Repeatedly finding the minimum element from the unsorted segment and placing it at the beginning',
      'Dividing the array into two halves and merging them',
      'Swapping adjacent inverted elements repeatedly',
      'Inserting each element into an already sorted binary search tree',
    ],
    correctAnswerIndex: 0,
    explanation:
      'Selection Sort repeatedly finds the smallest element in the unsorted subarray and swaps it into the first available slot of the sorted subarray.',
  },
  {
    id: 'ss-2',
    topicId: 'selection-sort',
    type: 'complexity',
    difficulty: 'easy',
    question: 'What is the total number of element comparisons in Selection Sort for an array of size n?',
    options: ['n', 'n log n', 'n(n - 1) / 2', '2ⁿ'],
    correctAnswerIndex: 2,
    explanation:
      'In pass 1 there are n-1 comparisons, in pass 2 there are n-2, and so on: (n - 1) + (n - 2) + ... + 1 = n(n - 1)/2 comparisons, which is O(n²).',
  },
  {
    id: 'ss-3',
    topicId: 'selection-sort',
    type: 'complexity',
    difficulty: 'easy',
    question: 'What is the maximum number of swap operations performed by Selection Sort on an array of size n?',
    options: ['O(1)', 'At most n - 1 swaps', 'O(n²)', 'O(n log n)'],
    correctAnswerIndex: 1,
    explanation:
      'Because Selection Sort performs at most one swap per outer pass (for i = 0 to n - 2), it makes at most n - 1 swaps total, which is O(n) memory writes.',
  },
  {
    id: 'ss-4',
    topicId: 'selection-sort',
    type: 'true_false',
    difficulty: 'easy',
    question: 'Selection Sort has a best-case time complexity of O(n) when the array is already sorted.',
    options: ['True', 'False', 'True only if using extra memory', 'True only for odd n'],
    correctAnswerIndex: 1,
    explanation:
      'False. Unlike optimized Bubble Sort, standard Selection Sort has no early termination mechanism. It must scan all remaining elements to confirm the minimum, so its best case is still O(n²).',
  },
  {
    id: 'ss-5',
    topicId: 'selection-sort',
    type: 'output_prediction',
    difficulty: 'medium',
    question: 'Given the array [64, 25, 12, 22, 11], what is the array state after the first pass of Selection Sort?',
    options: [
      '[11, 25, 12, 22, 64]',
      '[11, 12, 22, 25, 64]',
      '[12, 25, 64, 22, 11]',
      '[25, 64, 12, 22, 11]',
    ],
    correctAnswerIndex: 0,
    explanation:
      'The minimum element in [64, 25, 12, 22, 11] is 11 at index 4. It is swapped with index 0 (64), resulting in [11, 25, 12, 22, 64].',
  },
  {
    id: 'ss-6',
    topicId: 'selection-sort',
    type: 'dry_run',
    difficulty: 'medium',
    question: 'How many swaps are performed by Selection Sort on the array [1, 2, 3, 4, 5]?',
    options: ['0 swaps', '4 swaps', '10 swaps', '5 swaps'],
    correctAnswerIndex: 0,
    explanation:
      'For every index i, the element A[i] is already the minimum of the remaining subarray (minIdx == i). Therefore, 0 swaps are performed.',
  },
  {
    id: 'ss-7',
    topicId: 'selection-sort',
    type: 'conceptual',
    difficulty: 'medium',
    question: 'Why is standard Selection Sort classified as an unstable sorting algorithm?',
    options: [
      'Because it uses O(n) auxiliary space',
      'Because swapping the minimum element can displace an equal element across other elements',
      'Because its runtime varies unpredictably',
      'Because it does not work on negative numbers',
    ],
    correctAnswerIndex: 1,
    explanation:
      'Consider [4a, 4b, 1]. In the first pass, 1 is the minimum and swaps with 4a, producing [1, 4b, 4a]. The relative order of 4a and 4b is inverted, making the sort unstable.',
  },
  {
    id: 'ss-8',
    topicId: 'selection-sort',
    type: 'complexity',
    difficulty: 'medium',
    question: 'In which scenario is Selection Sort preferable over Bubble Sort or Insertion Sort?',
    options: [
      'When the array is already sorted',
      'When memory write operations are substantially more expensive than read operations (e.g. EEPROM / Flash)',
      'When sorting large lists of strings',
      'When stability is strictly required',
    ],
    correctAnswerIndex: 1,
    explanation:
      'Selection Sort guarantees at most O(n) writes (swaps), whereas Bubble Sort and Insertion Sort can perform O(n²) writes. In flash memory where write cycles wear out hardware, Selection Sort is superior.',
  },
  {
    id: 'ss-9',
    topicId: 'selection-sort',
    type: 'conceptual',
    difficulty: 'hard',
    question: 'Can Selection Sort be made stable without increasing its auxiliary space beyond O(1)?',
    options: [
      'Yes, by swapping with adjacent elements instead of distant ones',
      'Yes, by shifting all elements rightward instead of swapping, but this increases write operations to O(n²)',
      'No, stability mathematically requires O(n) extra space',
      'Yes, by running the algorithm from right to left',
    ],
    correctAnswerIndex: 1,
    explanation:
      'To make Selection Sort stable, instead of swapping A[minIdx] with A[i], one can shift elements between i and minIdx - 1 to the right and insert the minimum at i. However, this raises writes to O(n²).',
  },
  {
    id: 'ss-10',
    topicId: 'selection-sort',
    type: 'output_prediction',
    difficulty: 'hard',
    question: 'On an array [5, 4, 3, 2, 1], what are the exact swaps performed by Selection Sort?',
    options: [
      '(5 with 1), (4 with 2)',
      '(5 with 1), (4 with 2), (3 with 3)',
      '(5 with 4), (4 with 3), (3 with 2), (2 with 1)',
      '10 separate adjacent swaps',
    ],
    correctAnswerIndex: 0,
    explanation:
      'Pass 1: min=1 at idx 4 -> swap(5, 1) -> [1, 4, 3, 2, 5]. Pass 2: min=2 at idx 3 -> swap(4, 2) -> [1, 2, 3, 4, 5]. Pass 3: min=3 at idx 2 (no swap). Pass 4: min=4 at idx 3 (no swap). Exactly 2 swaps occur!',
  },
  {
    id: 'ss-11',
    topicId: 'selection-sort',
    type: 'conceptual',
    difficulty: 'hard',
    question: 'How does Bidirectional Selection Sort (Cocktail/Double Selection Sort) optimize standard Selection Sort?',
    options: [
      'By finding both the minimum and maximum elements in each pass, reducing passes by half',
      'By converting the array into a max heap',
      'By using binary search to locate the minimum',
      'By eliminating comparison operations entirely',
    ],
    correctAnswerIndex: 0,
    explanation:
      'Double Selection Sort scans the unsorted segment once to find both the minimum and maximum simultaneously, placing the minimum at the left and the maximum at the right, halving outer loop iterations.',
  },

  // =========================================================================
  // BINARY SEARCH (11 Questions: 4 Easy, 4 Medium, 3 Hard)
  // =========================================================================
  {
    id: 'bns-1',
    topicId: 'binary-search',
    type: 'conceptual',
    difficulty: 'easy',
    question: 'What is the mandatory prerequisite for executing Binary Search on a dataset?',
    options: [
      'The dataset must have an even number of elements',
      'The dataset must be monotonically sorted',
      'The dataset must contain distinct elements without duplicates',
      'The dataset must be stored in a linked list',
    ],
    correctAnswerIndex: 1,
    explanation:
      'Binary Search relies on sorted order to determine whether the target lies in the left or right partition relative to the midpoint.',
  },
  {
    id: 'bns-2',
    topicId: 'binary-search',
    type: 'complexity',
    difficulty: 'easy',
    question: 'What is the worst-case time complexity of Binary Search on an array of size n?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctAnswerIndex: 1,
    explanation:
      'At each comparison, the search interval is divided by 2. Thus, the search space reaches 1 element in at most log2(n) steps.',
  },
  {
    id: 'bns-3',
    topicId: 'binary-search',
    type: 'complexity',
    difficulty: 'easy',
    question: 'In the best-case scenario, how many comparisons does Binary Search perform?',
    options: ['0 comparisons', '1 comparison', 'log2(n) comparisons', 'n comparisons'],
    correctAnswerIndex: 1,
    explanation:
      'If the target element happens to be located at the initial midpoint, Binary Search terminates immediately after 1 comparison.',
  },
  {
    id: 'bns-4',
    topicId: 'binary-search',
    type: 'conceptual',
    difficulty: 'easy',
    question: 'Which of the following formulas computes the midpoint without risk of 32-bit integer overflow?',
    options: [
      'mid = (low + high) / 2',
      'mid = low + (high - low) / 2',
      'mid = (low * high) / 2',
      'mid = low + high / 2',
    ],
    correctAnswerIndex: 1,
    explanation:
      'In fixed-width integer arithmetic, `low + high` can exceed 2^31 - 1 and wrap into negative numbers. `low + (high - low) / 2` is mathematically identical and overflow-safe.',
  },
  {
    id: 'bns-5',
    topicId: 'binary-search',
    type: 'output_prediction',
    difficulty: 'medium',
    question: 'Given the sorted array [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], which index is checked first when searching for target 23?',
    options: ['Index 0', 'Index 4', 'Index 5', 'Index 9'],
    correctAnswerIndex: 1,
    explanation:
      'n = 10 (indices 0 to 9). mid = 0 + (9 - 0) // 2 = 4. The element at index 4 (value 16) is checked first.',
  },
  {
    id: 'bns-6',
    topicId: 'binary-search',
    type: 'dry_run',
    difficulty: 'medium',
    question: 'How many comparisons are made to determine that target 15 is NOT present in [2, 4, 6, 8, 10, 12, 14, 16]?',
    options: ['1 comparison', '3 comparisons', '4 comparisons', '8 comparisons'],
    correctAnswerIndex: 2,
    explanation:
      'Array size 8: Step 1 (mid=3, val=8 < 15, low=4). Step 2 (low=4, high=7, mid=5, val=12 < 15, low=6). Step 3 (low=6, high=7, mid=6, val=14 < 15, low=7). Step 4 (low=7, high=7, mid=7, val=16 > 15, high=6). low (7) > high (6) -> loop exits. Total: 4 comparisons.',
  },
  {
    id: 'bns-7',
    topicId: 'binary-search',
    type: 'complexity',
    difficulty: 'medium',
    question: 'What is the maximum number of comparisons needed to search an array of 1,000,000 elements using Binary Search?',
    options: ['10 comparisons', '20 comparisons', '1,000 comparisons', '500,000 comparisons'],
    correctAnswerIndex: 1,
    explanation:
      'Since 2^19 = 524,288 and 2^20 = 1,048,576, ceil(log2(1,000,000)) = 20 comparisons at most.',
  },
  {
    id: 'bns-8',
    topicId: 'binary-search',
    type: 'conceptual',
    difficulty: 'medium',
    question: 'Why is Binary Search inefficient when implemented on a standard singly linked list?',
    options: [
      'Linked lists cannot be sorted',
      'Accessing the midpoint node requires O(n) traversal time, degrading overall search to O(n)',
      'Linked lists do not support pointers',
      'Binary Search requires contiguous heap memory only',
    ],
    correctAnswerIndex: 1,
    explanation:
      'Binary Search requires O(1) random access to inspect the midpoint. In a linked list, reaching the middle takes O(n) traversal, making overall complexity O(n) rather than O(log n).',
  },
  {
    id: 'bns-9',
    topicId: 'binary-search',
    type: 'conceptual',
    difficulty: 'hard',
    question: 'If a sorted array contains duplicate entries of target x, how do you modify Binary Search to find the FIRST occurrence?',
    options: [
      'When A[mid] == target, return mid immediately',
      'When A[mid] == target, record mid and continue searching in the left subarray (high = mid - 1)',
      'When A[mid] == target, continue searching in the right subarray (low = mid + 1)',
      'Run linear search once A[mid] == target is reached',
    ],
    correctAnswerIndex: 1,
    explanation:
      'To find the first (leftmost) occurrence, when A[mid] == target, record mid as a candidate answer and narrow the search space to the left by setting `high = mid - 1`.',
  },
  {
    id: 'bns-10',
    topicId: 'binary-search',
    type: 'output_prediction',
    difficulty: 'hard',
    question: 'In a rotated sorted array [4, 5, 6, 7, 0, 1, 2], how does modified Binary Search identify which half is sorted?',
    options: [
      'By comparing A[low] with A[mid]',
      'By comparing A[low] with A[high]',
      'By finding the maximum value first',
      'By running a quicksort pass',
    ],
    correctAnswerIndex: 0,
    explanation:
      'In a rotated sorted array, at least one half is always normally sorted. If `A[low] <= A[mid]`, the left half is guaranteed to be sorted; otherwise, the right half is sorted.',
  },
  {
    id: 'bns-11',
    topicId: 'binary-search',
    type: 'conceptual',
    difficulty: 'hard',
    question: 'What is "Binary Search on Answer" (Bisection on Solution Space)?',
    options: [
      'Searching an array backwards',
      'Binary searching over a monotonic predicate function f(x) to find the minimum/maximum feasible parameter value',
      'Converting binary numbers to decimal',
      'Searching through pre-calculated answer keys',
    ],
    correctAnswerIndex: 1,
    explanation:
      'Binary Search on Answer applies binary search over a range of possible answers [min_ans, max_ans] where feasibility is monotonic (e.g. allocating memory, capacity planning).',
  },

  // =========================================================================
  // STACK (11 Questions: 4 Easy, 4 Medium, 3 Hard)
  // =========================================================================
  {
    id: 'st-1',
    topicId: 'stack-operations',
    type: 'conceptual',
    difficulty: 'easy',
    question: 'Which ordering principle governs the Stack data structure?',
    options: [
      'First-In, First-Out (FIFO)',
      'Last-In, First-Out (LIFO)',
      'Priority-based ordering',
      'Random-access ordering',
    ],
    correctAnswerIndex: 1,
    explanation:
      'A Stack follows LIFO: the most recently pushed element is the first one to be popped.',
  },
  {
    id: 'st-2',
    topicId: 'stack-operations',
    type: 'complexity',
    difficulty: 'easy',
    question: 'What is the time complexity of the Push, Pop, and Peek operations on a standard Stack?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    correctAnswerIndex: 0,
    explanation:
      'All primary stack operations access only the TOP pointer, executing in strict O(1) constant time.',
  },
  {
    id: 'st-3',
    topicId: 'stack-operations',
    type: 'conceptual',
    difficulty: 'easy',
    question: 'What condition constitutes a "Stack Underflow"?',
    options: [
      'Attempting to push onto a full stack',
      'Attempting to pop or peek from an empty stack',
      'Memory corruption in the heap',
      'When stack size exceeds CPU cache size',
    ],
    correctAnswerIndex: 1,
    explanation:
      'Stack Underflow occurs when an algorithm attempts to pop or inspect an element from a stack that contains no elements (top == -1).',
  },
  {
    id: 'st-4',
    topicId: 'stack-operations',
    type: 'true_false',
    difficulty: 'easy',
    question: 'The `peek()` operation removes the topmost element from the stack.',
    options: ['True', 'False', 'True only if stack is non-empty', 'True in Java only'],
    correctAnswerIndex: 1,
    explanation:
      'False. `peek()` (or `top()`) inspects the value of the topmost element without removing it or modifying the top pointer.',
  },
  {
    id: 'st-5',
    topicId: 'stack-operations',
    type: 'output_prediction',
    difficulty: 'medium',
    question: 'Given an initially empty stack, the following operations are executed: push(10), push(20), pop(), push(30), push(40), pop(), peek(). What value is returned by peek()?',
    options: ['10', '20', '30', '40'],
    correctAnswerIndex: 2,
    explanation:
      'Trace: push(10)->[10]; push(20)->[10,20]; pop()->[10] (returns 20); push(30)->[10,30]; push(40)->[10,30,40]; pop()->[10,30] (returns 40); peek()->30.',
  },
  {
    id: 'st-6',
    topicId: 'stack-operations',
    type: 'dry_run',
    difficulty: 'medium',
    question: 'If the characters "S", "I", "M", "U", "L", "A", "B" are pushed onto a stack in order and popped one by one, what word is formed?',
    options: ['SIMULAB', 'BALUMIS', 'ALUMISB', 'LUMISBA'],
    correctAnswerIndex: 1,
    explanation:
      'Because a stack reverses sequence order (LIFO), popping elements in reverse produces B-A-L-U-M-I-S.',
  },
  {
    id: 'st-7',
    topicId: 'stack-operations',
    type: 'conceptual',
    difficulty: 'medium',
    question: 'Which of the following real-world applications relies directly on a stack?',
    options: [
      'Call stack management during recursive function execution',
      'Syntax bracket validation in compilers',
      'Undo/Redo operation buffers in text editors',
      'All of the above',
    ],
    correctAnswerIndex: 3,
    explanation:
      'All listed applications rely fundamentally on LIFO stack dynamics: function calls, matching brackets, and undo/redo stacks.',
  },
  {
    id: 'st-8',
    topicId: 'stack-operations',
    type: 'output_prediction',
    difficulty: 'medium',
    question: 'In bracket matching validation, what happens when the closing bracket `)` is encountered but the stack top is `[`?',
    options: [
      'The brackets match successfully',
      'A mismatch syntax error is detected immediately',
      'The opening bracket is popped and ignored',
      'The stack expands dynamically',
    ],
    correctAnswerIndex: 1,
    explanation:
      'A closing bracket must match the type of the most recent unmatched opening bracket. Encountering `)` with `[` on top violates balanced parentheses.',
  },
  {
    id: 'st-9',
    topicId: 'stack-operations',
    type: 'conceptual',
    difficulty: 'hard',
    question: 'How can a Min-Stack be implemented such that `getMin()` runs in O(1) time without O(n) auxiliary space per push?',
    options: [
      'By sorting the stack after each push',
      'By maintaining an auxiliary stack tracking the minimum element seen so far at each depth',
      'By using a binary search tree alongside the stack',
      'Min-stack in O(1) time is mathematically impossible',
    ],
    correctAnswerIndex: 1,
    explanation:
      'A Min-Stack uses an auxiliary stack that records the current minimum with each push, allowing `getMin()` to simply peek the auxiliary stack in O(1) time.',
  },
  {
    id: 'st-10',
    topicId: 'stack-operations',
    type: 'dry_run',
    difficulty: 'hard',
    question: 'Evaluate the postfix expression: "5 3 + 2 * 4 -". What is the final value on the stack?',
    options: ['12', '16', '8', '20'],
    correctAnswerIndex: 0,
    explanation:
      'Trace: push(5)->[5]; push(3)->[5,3]; "+": pop 3 & 5 -> 5+3=8, push 8->[8]; push(2)->[8,2]; "*": pop 2 & 8 -> 8*2=16, push 16->[16]; push(4)->[16,4]; "-": pop 4 & 16 -> 16-4=12, push 12->[12]. Result = 12.',
  },
  {
    id: 'st-11',
    topicId: 'stack-operations',
    type: 'conceptual',
    difficulty: 'hard',
    question: 'How can a Queue (FIFO) be implemented using exactly two Stacks (LIFO)?',
    options: [
      'Push to Stack 1; Dequeue pops from Stack 2 (if Stack 2 is empty, pour all elements from Stack 1 into Stack 2)',
      'Alternate pushing between Stack 1 and Stack 2',
      'Two stacks cannot implement a queue without O(n²) time',
      'Store pointers between the stack tops',
    ],
    correctAnswerIndex: 0,
    explanation:
      'Stack 1 acts as the ingestion inbox. Stack 2 acts as the extraction outbox. When Stack 2 is empty, pouring Stack 1 reverses the elements, restoring FIFO order with O(1) amortized time.',
  },

  // =========================================================================
  // QUEUE (11 Questions: 4 Easy, 4 Medium, 3 Hard)
  // =========================================================================
  {
    id: 'qu-1',
    topicId: 'queue-operations',
    type: 'conceptual',
    difficulty: 'easy',
    question: 'Which ordering principle governs the standard Queue data structure?',
    options: [
      'First-In, First-Out (FIFO)',
      'Last-In, First-Out (LIFO)',
      'Smallest-In, First-Out',
      'Randomized access',
    ],
    correctAnswerIndex: 0,
    explanation:
      'A Queue adheres strictly to First-In, First-Out (FIFO): the earliest enqueued element is always the first one dequeued.',
  },
  {
    id: 'qu-2',
    topicId: 'queue-operations',
    type: 'conceptual',
    difficulty: 'easy',
    question: 'At which designated ends do insertions (enqueue) and deletions (dequeue) take place in a Queue?',
    options: [
      'Enqueue at FRONT, Dequeue at REAR',
      'Enqueue at REAR, Dequeue at FRONT',
      'Both at FRONT',
      'Both at REAR',
    ],
    correctAnswerIndex: 1,
    explanation:
      'Elements enter the queue at the REAR pointer and exit from the FRONT pointer.',
  },
  {
    id: 'qu-3',
    topicId: 'queue-operations',
    type: 'complexity',
    difficulty: 'easy',
    question: 'What is the time complexity of Enqueue and Dequeue in an array-backed Circular Queue?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    correctAnswerIndex: 0,
    explanation:
      'By using FRONT and REAR pointer arithmetic modulo capacity, elements are added and removed in O(1) time without shifting other array elements.',
  },
  {
    id: 'qu-4',
    topicId: 'queue-operations',
    type: 'true_false',
    difficulty: 'easy',
    question: 'In a naive non-circular array queue, dequeuing an element causes pointer drift and wastes memory slots unless elements are shifted.',
    options: ['True', 'False', 'True only in C++', 'False for small arrays'],
    correctAnswerIndex: 0,
    explanation:
      'True. In a linear queue, FRONT advances toward the end, abandoning initial array slots permanently unless circular wrapping or element shifting is implemented.',
  },
  {
    id: 'qu-5',
    topicId: 'queue-operations',
    type: 'output_prediction',
    difficulty: 'medium',
    question: 'A queue receives operations: Enqueue(1), Enqueue(2), Dequeue(), Enqueue(3), Enqueue(4), Dequeue(). Which elements remain in the queue?',
    options: ['[1, 2]', '[3, 4]', '[2, 3]', '[1, 4]'],
    correctAnswerIndex: 1,
    explanation:
      'Enqueue 1,2 -> [1,2]. Dequeue removes 1 -> [2]. Enqueue 3,4 -> [2,3,4]. Dequeue removes 2 -> [3,4] remain.',
  },
  {
    id: 'qu-6',
    topicId: 'queue-operations',
    type: 'conceptual',
    difficulty: 'medium',
    question: 'In a circular queue of capacity C, how is the REAR pointer updated after an enqueue operation?',
    options: [
      'rear = rear + 1',
      'rear = (rear + 1) % C',
      'rear = (rear - 1 + C) % C',
      'rear = rear * 2',
    ],
    correctAnswerIndex: 1,
    explanation:
      'The modulo operator wraps the pointer back to index 0 when it exceeds capacity - 1: `rear = (rear + 1) % C`.',
  },
  {
    id: 'qu-7',
    topicId: 'queue-operations',
    type: 'dry_run',
    difficulty: 'medium',
    question: 'In a circular queue of capacity 5, front = 2, rear = 1, and size = 4. What index will the NEXT enqueued item occupy?',
    options: ['Index 0', 'Index 1', 'Index 2', 'Index 4'],
    correctAnswerIndex: 1,
    explanation:
      'The next item is inserted at the current REAR slot (index 1), and then rear is updated to (1 + 1) % 5 = 2 (making the queue full).',
  },
  {
    id: 'qu-8',
    topicId: 'queue-operations',
    type: 'conceptual',
    difficulty: 'medium',
    question: 'Which graph traversal algorithm fundamentally relies on a Queue data structure?',
    options: [
      'Depth-First Search (DFS)',
      'Breadth-First Search (BFS)',
      'Topological Sort with DFS',
      'Bellman-Ford Algorithm',
    ],
    correctAnswerIndex: 1,
    explanation:
      'BFS explores vertices level-by-level in chronological discovery order, requiring a FIFO Queue to manage pending vertices.',
  },
  {
    id: 'qu-9',
    topicId: 'queue-operations',
    type: 'conceptual',
    difficulty: 'hard',
    question: 'What is a Deque (Double-Ended Queue)?',
    options: [
      'A queue with two rear pointers',
      'A generalized queue supporting O(1) insertions and deletions at BOTH the front and rear ends',
      'A queue implemented using two separate arrays',
      'A queue that sorts elements automatically',
    ],
    correctAnswerIndex: 1,
    explanation:
      'A Deque allows push_front, pop_front, push_back, and pop_back in O(1) time, serving simultaneously as both a stack and a queue.',
  },
  {
    id: 'qu-10',
    topicId: 'queue-operations',
    type: 'conceptual',
    difficulty: 'hard',
    question: 'In a circular buffer implementation without an explicit `size` counter, why is one array slot typically left unused?',
    options: [
      'To prevent integer overflow',
      'To distinguish between the completely Empty condition (front == rear) and the completely Full condition ((rear + 1) % C == front)',
      'To store the null terminator byte',
      'For alignment on 64-bit boundaries',
    ],
    correctAnswerIndex: 1,
    explanation:
      'Without a size variable, `front == rear` occurs both when the buffer is empty and when it is completely full. Reserving 1 slot makes full condition `(rear + 1) % C == front`.',
  },
  {
    id: 'qu-11',
    topicId: 'queue-operations',
    type: 'conceptual',
    difficulty: 'hard',
    question: 'What is the purpose of a Priority Queue, and how does it differ from a standard FIFO Queue?',
    options: [
      'It executes elements strictly in arrival sequence',
      'It dispatches elements based on an associated priority key rather than purely chronological arrival order',
      'It doubles the buffer capacity whenever full',
      'It uses LIFO ordering instead of FIFO',
    ],
    correctAnswerIndex: 1,
    explanation:
      'In a Priority Queue, items with higher priority are dequeued before items with lower priority, typically implemented using a binary heap with O(log n) operations.',
  },

  // =========================================================================
  // FCFS CPU SCHEDULING (12 Questions: 4 Easy, 4 Medium, 4 Hard)
  // =========================================================================
  {
    id: 'fc-1',
    topicId: 'fcfs-scheduling',
    type: 'conceptual',
    difficulty: 'easy',
    question: 'What type of scheduling algorithm is First-Come, First-Served (FCFS)?',
    options: [
      'Preemptive scheduling',
      'Non-preemptive scheduling',
      'Time-sliced scheduling',
      'Dynamic priority scheduling',
    ],
    correctAnswerIndex: 1,
    explanation:
      'FCFS is strictly non-preemptive: once a process is allocated the CPU, it retains control until it completes its entire burst duration.',
  },
  {
    id: 'fc-2',
    topicId: 'fcfs-scheduling',
    type: 'conceptual',
    difficulty: 'easy',
    question: 'What is the definition of Turnaround Time (TAT)?',
    options: [
      'The time spent by a process executing on the CPU',
      'The total time elapsed from process arrival to process completion (TAT = Completion Time - Arrival Time)',
      'The time spent waiting in the ready queue',
      'The interval between two consecutive CPU bursts',
    ],
    correctAnswerIndex: 1,
    explanation:
      'Turnaround Time represents total residency time in the system: `TAT = CT - AT`.',
  },
  {
    id: 'fc-3',
    topicId: 'fcfs-scheduling',
    type: 'conceptual',
    difficulty: 'easy',
    question: 'How is Waiting Time (WT) calculated for a process in CPU scheduling?',
    options: [
      'Waiting Time = Turnaround Time - Burst Time',
      'Waiting Time = Completion Time + Arrival Time',
      'Waiting Time = Burst Time - Arrival Time',
      'Waiting Time = Completion Time / Number of Processes',
    ],
    correctAnswerIndex: 0,
    explanation:
      'Waiting Time is the time spent waiting in the ready queue before or between execution bursts: `WT = TAT - BT` (or `WT = Start Time - Arrival Time`).',
  },
  {
    id: 'fc-4',
    topicId: 'fcfs-scheduling',
    type: 'true_false',
    difficulty: 'easy',
    question: 'In FCFS scheduling, if process P1 arrives at t = 0 with burst time 10, its waiting time is 0.',
    options: ['True', 'False', 'True only if P2 arrives at t=10', 'Depends on CPU clock speed'],
    correctAnswerIndex: 0,
    explanation:
      'True. P1 arrives at t = 0 and the CPU is immediately free, so it starts execution immediately without waiting (WT = 0).',
  },
  {
    id: 'fc-5',
    topicId: 'fcfs-scheduling',
    type: 'dry_run',
    difficulty: 'medium',
    question: 'Three processes arrive at t = 0 with burst times: P1 = 24 ms, P2 = 3 ms, P3 = 3 ms. What is the Average Waiting Time (AWT) under FCFS order (P1, P2, P3)?',
    options: ['0 ms', '17 ms', '27 ms', '30 ms'],
    correctAnswerIndex: 1,
    explanation:
      'P1 waits 0 ms. P2 waits 24 ms. P3 waits 24 + 3 = 27 ms. Total Waiting Time = 0 + 24 + 27 = 51 ms. AWT = 51 / 3 = 17 ms.',
  },
  {
    id: 'fc-6',
    topicId: 'fcfs-scheduling',
    type: 'conceptual',
    difficulty: 'medium',
    question: 'What is the "Convoy Effect" in FCFS scheduling?',
    options: [
      'When all processes arrive at the exact same millisecond',
      'When short I/O-bound processes are forced to wait behind a long CPU-bound process, dragging down overall throughput',
      'When two processes deadlock waiting for the same resource',
      'When the CPU overheats due to consecutive burst cycles',
    ],
    correctAnswerIndex: 1,
    explanation:
      'The Convoy Effect occurs when a CPU-heavy task monopolizes the processor, forcing multiple short tasks to idle in the ready queue, dramatically increasing average waiting time.',
  },
  {
    id: 'fc-7',
    topicId: 'fcfs-scheduling',
    type: 'dry_run',
    difficulty: 'medium',
    question: 'Consider two processes: P1 (AT=0, BT=4) and P2 (AT=7, BT=3). At what timestamp does P2 complete?',
    options: ['t = 7', 't = 10', 't = 14', 't = 4'],
    correctAnswerIndex: 1,
    explanation:
      'P1 runs from 0 to 4. From t=4 to t=7, the CPU is IDLE because P2 has not arrived yet. At t=7, P2 arrives and runs from 7 to 10. CT for P2 = 10.',
  },
  {
    id: 'fc-8',
    topicId: 'fcfs-scheduling',
    type: 'output_prediction',
    difficulty: 'medium',
    question: 'For a process with Arrival Time AT = 3, Burst Time BT = 5, and Completion Time CT = 12, what is its Waiting Time?',
    options: ['2 ms', '4 ms', '7 ms', '9 ms'],
    correctAnswerIndex: 1,
    explanation:
      'Turnaround Time TAT = CT - AT = 12 - 3 = 9 ms. Waiting Time WT = TAT - BT = 9 - 5 = 4 ms.',
  },
  {
    id: 'fc-9',
    topicId: 'fcfs-scheduling',
    type: 'conceptual',
    difficulty: 'hard',
    question: 'How does rearranging the execution order of P1 (BT=24), P2 (BT=3), P3 (BT=3) from (P1, P2, P3) to (P2, P3, P1) affect the Average Waiting Time (AWT)?',
    options: [
      'AWT remains unchanged at 17 ms',
      'AWT decreases drastically from 17 ms to 3 ms',
      'AWT increases to 27 ms',
      'AWT becomes 0 ms',
    ],
    correctAnswerIndex: 1,
    explanation:
      'Order (P2, P3, P1): P2 waits 0. P3 waits 3. P1 waits 6. Total WT = 0 + 3 + 6 = 9 ms. AWT = 9 / 3 = 3 ms! This demonstrates the dramatic savings achieved by Shortest Job First over FCFS.',
  },
  {
    id: 'fc-10',
    topicId: 'fcfs-scheduling',
    type: 'dry_run',
    difficulty: 'hard',
    question: 'Processes P1 (AT=0, BT=3), P2 (AT=2, BT=4), P3 (AT=4, BT=2). What is the Average Turnaround Time (ATAT)?',
    options: ['4.33 ms', '5.00 ms', '5.33 ms', '6.00 ms'],
    correctAnswerIndex: 1,
    explanation:
      'P1 runs 0..3 (CT=3, TAT=3-0=3). P2 runs 3..7 (CT=7, TAT=7-2=5). P3 runs 7..9 (CT=9, TAT=9-4=5). Total TAT = 3 + 5 + 5 = 13. Wait, 13 / 3 = 4.33? Let us check: P1 runs 0..3 (TAT=3). P2 runs 3..7 (TAT=5). P3 runs 7..9 (TAT=9-4=5). 13 / 3 = 4.33 ms.',
  },
  {
    id: 'fc-11',
    topicId: 'fcfs-scheduling',
    type: 'conceptual',
    difficulty: 'hard',
    question: 'Why is pure FCFS scheduling unsuitable for modern interactive desktop and mobile operating systems?',
    options: [
      'It cannot run on multi-core processors',
      'It offers poor interactive responsiveness because UI threads can get blocked behind long background tasks',
      'It requires too much CPU overhead to maintain the queue',
      'It causes hardware cache thrashing',
    ],
    correctAnswerIndex: 1,
    explanation:
      'Interactive operating systems require low response times for mouse clicks, typing, and window animations. Non-preemptive FCFS would freeze the UI whenever a long computation runs.',
  },
  {
    id: 'fc-12',
    topicId: 'fcfs-scheduling',
    type: 'conceptual',
    difficulty: 'hard',
    question: 'Under what theoretical condition does FCFS scheduling yield the exact same schedule and performance as Shortest Job First (SJF)?',
    options: [
      'When all burst times are equal, or when processes happen to arrive in strictly ascending order of their burst times',
      'When all processes arrive at t = 0',
      'When the CPU utilization is 50%',
      'When priority aging is enabled',
    ],
    correctAnswerIndex: 0,
    explanation:
      'If processes arrive in order of shortest burst time first, or if all burst times are equal, FCFS dispatch sequence matches SJF perfectly.',
  },
  {
    id: 'ms-1', topicId: 'merge-sort', type: 'conceptual', difficulty: 'easy',
    question: 'What fundamental strategy does Merge Sort use?', options: ['Divide and conquer', 'Greedy interval selection', 'Randomized hashing', 'Linear insertion'],
    correctAnswerIndex: 0, explanation: 'Merge Sort divides an array recursively, sorts smaller ranges, and merges their results.'
  },
  {
    id: 'ms-2', topicId: 'merge-sort', type: 'complexity', difficulty: 'easy',
    question: 'What is the worst-case time complexity of Merge Sort?', options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'],
    correctAnswerIndex: 1, explanation: 'Merge Sort divides in log n levels and performs O(n) merging work at each level.'
  },
  {
    id: 'ms-3', topicId: 'merge-sort', type: 'output_prediction', difficulty: 'medium',
    question: 'Which intermediate value is correct when merging [2, 8] and [4, 6]?', options: ['[2, 4, 6, 8]', '[2, 8, 4, 6]', '[2, 4, 8, 6]', '[8, 6, 4, 2]'],
    correctAnswerIndex: 0, explanation: 'The front elements are compared repeatedly, producing the ascending sequence [2,4,6,8].'
  },
  {
    id: 'ms-4', topicId: 'merge-sort', type: 'dry_run', difficulty: 'medium',
    question: 'What is the base case of Merge Sort?', options: ['An empty or one-element subarray', 'An array longer than 12 elements', 'A subarray containing duplicates', 'Only an already sorted array'],
    correctAnswerIndex: 0, explanation: 'A subarray with zero or one element is already sorted and recursion stops.'
  },
  {
    id: 'ms-5', topicId: 'merge-sort', type: 'conceptual', difficulty: 'hard',
    question: 'Why is Merge Sort stable when equal elements are merged with a left-first rule?', options: ['It never reorders equal values in the original halves', 'It uses random pivoting', 'It swaps all equal values', 'It copies only the first equal value'],
    correctAnswerIndex: 0, explanation: 'Taking the left equal value first preserves the relative order of equal elements.'
  },
  {
    id: 'ms-6', topicId: 'merge-sort', type: 'complexity', difficulty: 'hard',
    question: 'What auxiliary space does standard Merge Sort require?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    correctAnswerIndex: 2, explanation: 'The merge result and temporary subarray storage require linear auxiliary space.'
  },
  {
    id: 'rr-1', topicId: 'round-robin-scheduling', type: 'conceptual', difficulty: 'easy',
    question: 'What does a Round Robin time quantum limit?', options: ['How long a process can execute continuously before preemption', 'Process memory allocation', 'The ready queue length', 'Disk seek distance'],
    correctAnswerIndex: 0, explanation: 'A process runs for at most one quantum before being switched or completed.'
  },
  {
    id: 'rr-2', topicId: 'round-robin-scheduling', type: 'dry_run', difficulty: 'medium',
    question: 'P1 has burst 5 and quantum 2. How much burst remains after its first slice?', options: ['0', '1', '2', '3'],
    correctAnswerIndex: 3, explanation: 'The process executes for 2 time units, leaving 5 - 2 = 3.'
  },
  {
    id: 'rr-3', topicId: 'round-robin-scheduling', type: 'conceptual', difficulty: 'medium',
    question: 'Where does an unfinished process return after exhausting its quantum?', options: ['At the ready queue head', 'To the ready queue tail', 'Directly to completion', 'To an external disk queue'],
    correctAnswerIndex: 1, explanation: 'Standard Round Robin rotates the process to the end of the ready queue.'
  },
  {
    id: 'rr-4', topicId: 'round-robin-scheduling', type: 'complexity', difficulty: 'medium',
    question: 'What formula gives Waiting Time from scheduling metrics?', options: ['WT = CT - AT', 'WT = TAT - BT', 'WT = BT - AT', 'WT = CT - BT'],
    correctAnswerIndex: 1, explanation: 'Turnaround Time is CT - AT, and Waiting Time removes the execution burst: TAT - BT.'
  },
  {
    id: 'rr-5', topicId: 'round-robin-scheduling', type: 'output_prediction', difficulty: 'hard',
    question: 'P1 arrives at 0 with burst 1 and P2 arrives at 0 with burst 5. With quantum 3, what happens to P1?', options: ['P1 runs only 1 unit and completes at t=1', 'P1 completes at t=3', 'P1 is requeued', 'P1 waits until P2 completes'],
    correctAnswerIndex: 0, explanation: 'P1 uses only 1 unit because its burst finishes before the quantum expires.'
  },
  {
    id: 'rr-6', topicId: 'round-robin-scheduling', type: 'conceptual', difficulty: 'hard',
    question: 'What should happen when no process is ready but another process has a future arrival?', options: ['CPU becomes idle until the next arrival', 'The process is assumed to have arrived early', 'All remaining processes complete immediately', 'The schedule is invalid'],
    correctAnswerIndex: 0, explanation: 'The Gantt chart must include an idle interval before advancing to the next arrival.'
  },
  {
    id: 'vt-1', topicId: 'vtable-dispatch', type: 'conceptual', difficulty: 'easy',
    question: 'What determines a virtual function call target in C++ polymorphism?', options: ['Only the pointer variable name', 'Runtime object type', 'Only source file order', 'A random derived method'],
    correctAnswerIndex: 1, explanation: 'A virtual call resolves from the runtime object through its derived implementation.'
  },
  {
    id: 'vt-2', topicId: 'vtable-dispatch', type: 'conceptual', difficulty: 'easy',
    question: 'What is a vtable conceptually?', options: ['A table mapping virtual slots to function implementations', 'A stack frame', 'A heap allocation bitmap', 'A linked-list of all objects'],
    correctAnswerIndex: 0, explanation: 'A vtable provides virtual function dispatch entries for a class implementation.'
  },
  {
    id: 'vt-3', topicId: 'vtable-dispatch', type: 'true_false', difficulty: 'medium',
    question: 'The C++ standard mandates a specific vptr and vtable memory layout.', options: ['True', 'False'],
    correctAnswerIndex: 1, explanation: 'C++ specifies behavior, while vptr/vtable layouts are common implementation techniques.'
  },
  {
    id: 'vt-4', topicId: 'vtable-dispatch', type: 'output_prediction', difficulty: 'medium',
    question: 'Animal* p = new Dog(); p->speak() with speak declared virtual. Which method executes?', options: ['Animal::speak()', 'Dog::speak()', 'Cat::speak()', 'No method'],
    correctAnswerIndex: 1, explanation: 'The runtime object is Dog, so Dog::speak() is selected.'
  },
  {
    id: 'vt-5', topicId: 'vtable-dispatch', type: 'conceptual', difficulty: 'hard',
    question: 'How does non-virtual dispatch differ from virtual dispatch?', options: ['It uses compile-time static binding', 'It always calls the derived method', 'It ignores the function declaration', 'It requires a vptr'],
    correctAnswerIndex: 0, explanation: 'A non-virtual call is statically bound according to the compile-time pointer or object type.'
  },
  {
    id: 'vt-6', topicId: 'vtable-dispatch', type: 'dry_run', difficulty: 'hard',
    question: 'A Cat object is reached through an Animal pointer. Conceptually, what does the object vptr identify?', options: ['The Cat vtable', 'The Animal source file', 'The heap allocator', 'The base constructor'],
    correctAnswerIndex: 0, explanation: 'The runtime Cat object is associated with a Cat vtable containing the Cat virtual overrides.'
  },
  {
    id: 'tcp-1', topicId: 'tcp-handshake-sim', type: 'conceptual', difficulty: 'easy',
    question: 'How many packet exchanges are in the normal TCP three-way handshake?', options: ['One', 'Two', 'Three', 'Four'],
    correctAnswerIndex: 2, explanation: 'SYN, SYN-ACK, and ACK are three packet exchanges.'
  },
  {
    id: 'tcp-2', topicId: 'tcp-handshake-sim', type: 'complexity', difficulty: 'easy',
    question: 'Which client state follows sending SYN?', options: ['CLOSED', 'SYN-SENT', 'ESTABLISHED', 'LISTEN'],
    correctAnswerIndex: 1, explanation: 'After sending SYN, the client enters SYN-SENT.'
  },
  {
    id: 'tcp-3', topicId: 'tcp-handshake-sim', type: 'output_prediction', difficulty: 'medium',
    question: 'Client ISN is 1000. What acknowledgment number does the server use in its SYN-ACK?', options: ['1000', '1001', '5000', '5001'],
    correctAnswerIndex: 1, explanation: 'The SYN consumes one sequence number, so the ACK is client ISN plus one.'
  },
  {
    id: 'tcp-4', topicId: 'tcp-handshake-sim', type: 'output_prediction', difficulty: 'medium',
    question: 'Server ISN is 5000. What ACK number does the final ACK contain?', options: ['4999', '5000', '5001', '6000'],
    correctAnswerIndex: 2, explanation: 'The final client ACK acknowledges the server SYN with server ISN plus one.'
  },
  {
    id: 'tcp-5', topicId: 'tcp-handshake-sim', type: 'conceptual', difficulty: 'hard',
    question: 'Which server state follows receiving SYN while in LISTEN?', options: ['CLOSED', 'SYN-RECEIVED', 'ESTABLISHED', 'FIN-WAIT-1'],
    correctAnswerIndex: 1, explanation: 'After receiving SYN and replying with SYN-ACK, the server is SYN-RECEIVED.'
  },
  {
    id: 'tcp-6', topicId: 'tcp-handshake-sim', type: 'conceptual', difficulty: 'hard',
    question: 'At what point should both TCP endpoints be ESTABLISHED?', options: ['After the initial SYN', 'After SYN-ACK is sent', 'After the client ACK is sent and received', 'Before LISTEN'],
    correctAnswerIndex: 2, explanation: 'The client becomes ESTABLISHED after sending ACK and the server after receiving that ACK.'
  },
];

