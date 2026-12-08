import { TopicLearningContent } from '@/features/learning/types';

export const LEARNING_CONTENT: Record<string, TopicLearningContent> = {
  'bubble-sort': {
    id: 'bubble-sort',
    slug: 'bubble-sort',
    title: 'Bubble Sort Algorithm',
    subjectId: 'dsa',
    subjectName: 'Data Structures & Algorithms',
    category: 'Comparison Sorting',
    estimatedReadTime: '8 min read',

    introduction: {
      definition:
        'Bubble Sort is an elementary comparison-based sorting algorithm that repeatedly steps through a list, compares adjacent elements, and swaps them if they are in the wrong relative order.',
      importance:
        'While not optimal for massive datasets, Bubble Sort is foundational for algorithmic thinking. It introduces the concepts of adjacent inversion elimination, pass-based bounds reduction, and early termination flags.',
      problemSolved:
        'It solves the problem of transforming an unordered sequence of sortable elements into monotonically increasing (or decreasing) order using O(1) auxiliary memory.',
      whereUsed:
        'Used in educational curricula, graphics pipelines verifying partially sorted coordinate buffers, embedded systems with severe memory constraints (where code size matters more than O(n²) speed), and small input scenarios (n ≤ 10).',
    },

    coreConcepts: {
      summary:
        'Bubble Sort relies on adjacent pairwise comparisons, pushing the largest unsorted element toward its final position at the end of the array on each complete pass.',
      bulletPoints: [
        'Adjacent Pairwise Comparison: Only adjacent items (A[j] and A[j+1]) are compared.',
        'Bubble Invariant: After pass i, the i-th largest element is guaranteed to be in its final sorted position at the right boundary.',
        'Stability: Equal elements are never swapped, preserving their initial relative order (stable sort).',
        'Early Termination Optimization: A boolean `swapped` flag detects if an entire pass made zero swaps, terminating the algorithm in O(n) best-case time.',
      ],
    },

    workingPrinciple: {
      overview:
        'Bubble Sort iterates through the array n - 1 times. In each iteration, an inner loop traverses unsorted elements, comparing adjacent pairs and swapping whenever an inversion (A[j] > A[j+1]) is detected.',
      steps: [
        {
          stepNumber: 1,
          title: 'Initialize Outer Pass',
          description:
            'Start outer loop with index i from 0 to n - 2. Initialize a flag `swapped = false`. The unsorted boundary spans from index 0 to n - 1 - i.',
        },
        {
          stepNumber: 2,
          title: 'Compare Adjacent Pairs',
          description:
            'Inner loop pointer j runs from 0 to n - 2 - i. Compare A[j] with A[j + 1].',
        },
        {
          stepNumber: 3,
          title: 'Conditional Swap',
          description:
            'If A[j] > A[j + 1], exchange their values and mark `swapped = true`. If in order, advance j without swapping.',
        },
        {
          stepNumber: 4,
          title: 'Settle Maximum Element',
          description:
            'At the end of inner loop, the maximum element in the unsorted subsegment settles at index n - 1 - i.',
        },
        {
          stepNumber: 5,
          title: 'Check Early Termination',
          description:
            'If `swapped` remains false after a full pass, the array is already sorted. Break immediately to prevent redundant passes.',
        },
      ],
    },

    pseudocode: {
      language: 'pseudocode',
      code: `procedure bubbleSort(A : list of sortable items)
    n := length(A)
    for i := 0 to n - 2 do
        swapped := false
        for j := 0 to n - i - 2 do
            if A[j] > A[j + 1] then
                swap(A[j], A[j + 1])
                swapped := true
            end if
        end for
        if not swapped then
            break  // Array is fully sorted early
        end if
    end for
    return A
end procedure`,
      annotations: [
        { line: 3, comment: 'Outer loop executes at most n - 1 passes' },
        { line: 5, comment: 'Inner loop bounds shrink by 1 after each pass' },
        { line: 6, comment: 'Strict inequality (>): ensures sorting stability' },
        { line: 10, comment: 'O(n) best-case exit when already sorted' },
      ],
    },

    dryRun: {
      inputDataset: '[5, 1, 4, 2, 8]',
      objective: 'Sort array in ascending order',
      steps: [
        {
          step: 1,
          description: 'Pass 1, j=0: Compare A[0]=5 with A[1]=1. 5 > 1, so swap.',
          stateRepresentation: '[1, 5, 4, 2, 8]',
          highlightedIndices: [0, 1],
          variables: { i: 0, j: 0, swapped: 'true' },
          explanation: '5 was greater than 1; swapped to eliminate adjacent inversion.',
        },
        {
          step: 2,
          description: 'Pass 1, j=1: Compare A[1]=5 with A[2]=4. 5 > 4, so swap.',
          stateRepresentation: '[1, 4, 5, 2, 8]',
          highlightedIndices: [1, 2],
          variables: { i: 0, j: 1, swapped: 'true' },
          explanation: '5 moves rightward as it is greater than 4.',
        },
        {
          step: 3,
          description: 'Pass 1, j=2: Compare A[2]=5 with A[3]=2. 5 > 2, so swap.',
          stateRepresentation: '[1, 4, 2, 5, 8]',
          highlightedIndices: [2, 3],
          variables: { i: 0, j: 2, swapped: 'true' },
          explanation: '5 swaps with 2.',
        },
        {
          step: 4,
          description: 'Pass 1, j=3: Compare A[3]=5 with A[4]=8. 5 < 8, no swap.',
          stateRepresentation: '[1, 4, 2, 5, 8]',
          highlightedIndices: [3, 4],
          variables: { i: 0, j: 3, swapped: 'true' },
          explanation: '8 is already greater than 5; maximum item 8 settles at index 4.',
        },
        {
          step: 5,
          description: 'Pass 2, j=0: Compare A[0]=1 with A[1]=4. 1 < 4, no swap.',
          stateRepresentation: '[1, 4, 2, 5, 8]',
          highlightedIndices: [0, 1],
          variables: { i: 1, j: 0, swapped: 'false' },
          explanation: 'Pair is in sorted order.',
        },
        {
          step: 6,
          description: 'Pass 2, j=1: Compare A[1]=4 with A[2]=2. 4 > 2, so swap.',
          stateRepresentation: '[1, 2, 4, 5, 8]',
          highlightedIndices: [1, 2],
          variables: { i: 1, j: 1, swapped: 'true' },
          explanation: '4 swaps with 2. 5 and 8 are already settled.',
        },
      ],
      finalOutcome: 'Resulting sorted array: [1, 2, 4, 5, 8]. Total passes: 3.',
    },

    complexity: {
      timeBest: 'O(n)',
      timeAverage: 'O(n²)',
      timeWorst: 'O(n²)',
      spaceComplexity: 'O(1) auxiliary',
      analysis:
        'Best Case occurs when input is already sorted: only 1 pass of n - 1 comparisons occurs with 0 swaps, triggering the early break. Worst Case occurs on a reversely sorted array: requires n(n - 1)/2 comparisons and swaps. Auxiliary space is strictly O(1) as only temporary swap storage is used.',
    },

    applications: [
      {
        title: 'Hardware & Microcontroller Registers',
        domain: 'Embedded Systems',
        description: 'Used on 8-bit PIC and AVR microcontrollers where code memory (flash) is minimal and the simplicity of code outweighs asymptotic complexity.',
        example: 'Sorting 6 temperature sensor calibration readings on an IoT sensor node.',
      },
      {
        title: 'Nearly-Sorted Data Verification',
        domain: 'Data Processing Pipelines',
        description: 'Verifies whether a transaction batch is already in monotonic chronological order in O(n) time.',
        example: 'Detecting if financial tick records from an exchange dropped a timestamp out of order.',
      },
      {
        title: 'Polygonal Depth Sorting',
        domain: 'Computer Graphics',
        description: 'Sorting small collections of transparent polygons along the camera depth Z-axis between frames where polygon order changes minimally.',
        example: 'Depth sorting particle billboard clusters in real-time shaders.',
      },
    ],

    commonMistakes: [
      {
        mistake: 'Running inner loop up to n - 1 on every pass without subtracting i',
        whyWrong: 'After each pass i, the last i elements are already sorted. Re-comparing them wastes operations and introduces index-out-of-bounds errors on A[j+1].',
        correction: 'Always bound the inner loop with `j < n - 1 - i`.',
      },
      {
        mistake: 'Using `>=` instead of `>` when checking for swaps',
        whyWrong: 'Swapping equal elements destroys algorithm stability and creates redundant memory writes.',
        correction: 'Use strict inequality `A[j] > A[j + 1]` to maintain stability.',
      },
      {
        mistake: 'Omitting the `swapped` boolean flag',
        whyWrong: 'Without the swap flag, an already-sorted array still incurs full quadratic O(n²) comparisons.',
        correction: 'Initialize `swapped = false` at the start of each outer pass and break when it remains false.',
      },
    ],
  },

  'selection-sort': {
    id: 'selection-sort',
    slug: 'selection-sort',
    title: 'Selection Sort Algorithm',
    subjectId: 'dsa',
    subjectName: 'Data Structures & Algorithms',
    category: 'Comparison Sorting',
    estimatedReadTime: '8 min read',

    introduction: {
      definition:
        'Selection Sort is an in-place comparison sort that divides the array into a sorted sublist at the left and an unsorted sublist at the right, repeatedly selecting the smallest element from the unsorted sublist and moving it to the boundary.',
      importance:
        'Selection Sort is unique because it makes at most O(n) write operations (swaps) throughout its entire execution. This makes it valuable when memory writes are significantly more expensive than memory reads.',
      problemSolved:
        'Minimizes costly memory write cycles when rearranging data stored in non-volatile flash or EEPROM storage.',
      whereUsed:
        'Flash memory devices, EEPROM programming, small list sorting where write bandwidth is limited or wear-leveling is critical.',
    },

    coreConcepts: {
      summary:
        'Selection Sort continually scans the remaining unsorted subarray to find the global minimum and places it into the current target index via a single swap per pass.',
      bulletPoints: [
        'Partitioning: The array is logically split into Sorted [0..i-1] and Unsorted [i..n-1].',
        'Minimum Tracking: A pointer `minIdx` tracks the index of the minimum element found in the unsorted segment.',
        'At Most n Swaps: Unlike Bubble Sort which may swap frequently, Selection Sort makes at most 1 swap per outer pass.',
        'Instability: Standard Selection Sort is unstable because a distant swap can displace equal elements past one another.',
      ],
    },

    workingPrinciple: {
      overview:
        'For each slot i from 0 to n - 2, Selection Sort sets minIdx = i, scans all j from i + 1 to n - 1 to find the true minimum, and then swaps A[i] with A[minIdx].',
      steps: [
        {
          stepNumber: 1,
          title: 'Establish Candidate Minimum',
          description: 'Set index i as the start of the unsorted segment. Assume `minIdx = i`.',
        },
        {
          stepNumber: 2,
          title: 'Scan Unsorted Partition',
          description: 'Loop pointer j from i + 1 to n - 1. If A[j] < A[minIdx], update `minIdx = j`.',
        },
        {
          stepNumber: 3,
          title: 'Single Swap',
          description: 'After checking all elements in the unsorted range, if minIdx != i, swap A[i] and A[minIdx].',
        },
        {
          stepNumber: 4,
          title: 'Advance Sorted Boundary',
          description: 'Element at index i is now permanently in its sorted position. Increment i and repeat.',
        },
      ],
    },

    pseudocode: {
      language: 'pseudocode',
      code: `procedure selectionSort(A : list of sortable items)
    n := length(A)
    for i := 0 to n - 2 do
        minIdx := i
        for j := i + 1 to n - 1 do
            if A[j] < A[minIdx] then
                minIdx := j
            end if
        end for
        if minIdx != i then
            swap(A[i], A[minIdx])
        end if
    end for
    return A
end procedure`,
      annotations: [
        { line: 4, comment: 'Assume first unsorted element is the minimum' },
        { line: 6, comment: 'Update minimum index whenever a smaller element is observed' },
        { line: 9, comment: 'Execute at most one swap per outer pass' },
      ],
    },

    dryRun: {
      inputDataset: '[29, 10, 14, 37, 13]',
      objective: 'Sort array in ascending order',
      steps: [
        {
          step: 1,
          description: 'Pass 1 (i=0): Initial minIdx=0 (val 29). Scan j=1..4. Smallest found is 10 at j=1. Swap A[0] and A[1].',
          stateRepresentation: '[10, 29, 14, 37, 13]',
          highlightedIndices: [0, 1],
          variables: { i: 0, minIdx: 1, swaps: 1 },
          explanation: '10 is placed at index 0. Sorted segment: [10].',
        },
        {
          step: 2,
          description: 'Pass 2 (i=1): Initial minIdx=1 (val 29). Scan j=2..4. Smallest found is 13 at j=4. Swap A[1] and A[4].',
          stateRepresentation: '[10, 13, 14, 37, 29]',
          highlightedIndices: [1, 4],
          variables: { i: 1, minIdx: 4, swaps: 2 },
          explanation: '13 is placed at index 1. Sorted segment: [10, 13].',
        },
        {
          step: 3,
          description: 'Pass 3 (i=2): Initial minIdx=2 (val 14). Scan j=3..4. No smaller element found. minIdx == i; no swap.',
          stateRepresentation: '[10, 13, 14, 37, 29]',
          highlightedIndices: [2],
          variables: { i: 2, minIdx: 2, swaps: 2 },
          explanation: '14 is already in position. Sorted segment: [10, 13, 14].',
        },
        {
          step: 4,
          description: 'Pass 4 (i=3): Initial minIdx=3 (val 37). Scan j=4. Smallest is 29 at j=4. Swap A[3] and A[4].',
          stateRepresentation: '[10, 13, 14, 29, 37]',
          highlightedIndices: [3, 4],
          variables: { i: 3, minIdx: 4, swaps: 3 },
          explanation: '29 is placed at index 3; 37 settles at index 4 by elimination.',
        },
      ],
      finalOutcome: 'Resulting sorted array: [10, 13, 14, 29, 37]. Completed in exactly 3 swaps.',
    },

    complexity: {
      timeBest: 'O(n²)',
      timeAverage: 'O(n²)',
      timeWorst: 'O(n²)',
      spaceComplexity: 'O(1) auxiliary',
      analysis:
        'Selection Sort performs exactly n(n - 1)/2 comparisons regardless of whether the array is reverse sorted, random, or already sorted. However, its memory writes are bounded at O(n) swaps, making it asymptotically superior in write operations compared to Bubble Sort (O(n²)) and Insertion Sort (O(n²)).',
    },

    applications: [
      {
        title: 'Flash Memory and EEPROM Wear Reduction',
        domain: 'Embedded Firmware',
        description: 'Flash memory wears out after repeated write cycles (10k-100k writes). Selection Sort guarantees at most n write operations, preserving chip lifespan.',
        example: 'Rearranging device configuration blocks on an industrial PLC microcontroller.',
      },
      {
        title: 'Write-Limited Cloud Storage Blobs',
        domain: 'Cloud Infrastructure',
        description: 'When updating external cloud storage where write API calls are billed per operation but in-memory reads are free.',
        example: 'Rearranging metadata pointers in S3/GCS bucket manifests.',
      },
      {
        title: 'Auxiliary Memory-Constrained Hardware',
        domain: 'Computer Architecture',
        description: 'Ideal when additional stack or heap allocation is strictly prohibited (O(1) space).',
        example: 'Sorting interrupt priority vectors in bootstrap code.',
      },
    ],

    commonMistakes: [
      {
        mistake: 'Assuming Selection Sort is O(n) on already sorted arrays',
        whyWrong: 'Selection Sort has no early break mechanism. It must scan the entire unsorted partition to ensure no smaller value exists.',
        correction: 'Remember that Selection Sort is always O(n²) comparisons even when input is sorted.',
      },
      {
        mistake: 'Swapping inside the inner loop whenever a smaller item is found',
        whyWrong: 'This turns the algorithm into a variant of exchange sort, causing unnecessary swaps and destroying the O(n) swap guarantee.',
        correction: 'Only update `minIdx` inside the inner loop. Perform the single swap only after the inner loop finishes.',
      },
      {
        mistake: 'Believing standard Selection Sort is stable',
        whyWrong: 'Long-range swapping can move an element past an identical element. E.g., [4a, 4b, 1] swaps 4a with 1, producing [1, 4b, 4a].',
        correction: 'Use Insertion Sort or Merge Sort when stability is required, or record original indices.',
      },
    ],
  },

  'binary-search': {
    id: 'binary-search',
    slug: 'binary-search',
    title: 'Binary Search Algorithm',
    subjectId: 'dsa',
    subjectName: 'Data Structures & Algorithms',
    category: 'Searching Algorithms',
    estimatedReadTime: '9 min read',

    introduction: {
      definition:
        'Binary Search is an efficient divide-and-conquer search algorithm that finds the position of a target value within a monotonically sorted array by repeatedly dividing the search interval in half.',
      importance:
        'Binary search reduces search time from linear O(n) to logarithmic O(log n). For an array of 1,000,000,000 items, linear search requires up to 1 billion checks, while binary search finds the item in at most 30 comparisons.',
      problemSolved:
        'Fast information retrieval in massive datasets without needing expensive hash tables or high auxiliary memory.',
      whereUsed:
        'Database indexing (B-Trees / binary lookup), compiler symbol tables, git bisect (hunting regression bugs), standard libraries (C++ std::lower_bound, Python bisect, Java Arrays.binarySearch).',
    },

    coreConcepts: {
      summary:
        'Binary Search relies on two boundary pointers (low and high) and a calculated midpoint (mid). By comparing the midpoint value with the target, exactly half of remaining elements are discarded in every iteration.',
      bulletPoints: [
        'Prerequisite: The underlying collection must be strictly sorted.',
        'Divide and Conquer: Cuts the search space from n → n/2 → n/4 → ... → 1.',
        'Integer Overflow Prevention: Computing mid as `low + (high - low) / 2` avoids 32-bit integer overflow caused by `(low + high) / 2`.',
        'Termination Condition: The loop continues while `low <= high`. If low exceeds high, the target does not exist in the array.',
      ],
    },

    workingPrinciple: {
      overview:
        'Initialize low = 0 and high = n - 1. While low <= high, compute mid. If A[mid] equals target, return mid. If A[mid] < target, target must lie to the right (low = mid + 1). If A[mid] > target, target lies to the left (high = mid - 1).',
      steps: [
        {
          stepNumber: 1,
          title: 'Establish Search Boundaries',
          description: 'Set `low = 0` and `high = n - 1`.',
        },
        {
          stepNumber: 2,
          title: 'Compute Midpoint',
          description: 'Calculate `mid = low + Math.floor((high - low) / 2)`.',
        },
        {
          stepNumber: 3,
          title: 'Evaluate Match',
          description: 'Compare A[mid] with target. If A[mid] == target, return index mid immediately.',
        },
        {
          stepNumber: 4,
          title: 'Halve Left or Right Search Space',
          description: 'If A[mid] < target, update `low = mid + 1`. If A[mid] > target, update `high = mid - 1`.',
        },
        {
          stepNumber: 5,
          title: 'Terminal Check',
          description: 'If low > high, all possible positions have been exhausted. Return -1 (not found).',
        },
      ],
    },

    pseudocode: {
      language: 'pseudocode',
      code: `function binarySearch(A : sorted list, target : item) -> integer
    low := 0
    high := length(A) - 1
    
    while low <= high do
        mid := low + (high - low) // 2
        
        if A[mid] == target then
            return mid  // Target found at index mid
        else if A[mid] < target then
            low := mid + 1  // Discard left half
        else
            high := mid - 1  // Discard right half
        end if
    end while
    
    return -1  // Target not present
end function`,
      annotations: [
        { line: 5, comment: 'Loop invariant: if target exists, it is within A[low..high]' },
        { line: 6, comment: 'Safe calculation preventing 32-bit integer overflow' },
        { line: 11, comment: 'Target is strictly larger, discard mid and everything to its left' },
        { line: 13, comment: 'Target is strictly smaller, discard mid and everything to its right' },
      ],
    },

    dryRun: {
      inputDataset: 'A = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], Target = 23',
      objective: 'Find index of target value 23',
      steps: [
        {
          step: 1,
          description: 'low = 0, high = 9. Compute mid = 0 + (9 - 0) / 2 = 4. A[4] = 16.',
          stateRepresentation: '[2, 5, 8, 12, (16), 23, 38, 56, 72, 91]',
          highlightedIndices: [4],
          variables: { low: 0, high: 9, mid: 4, 'A[mid]': 16 },
          explanation: '16 < 23 (target is larger). Update low = mid + 1 = 5. Discard left subsegment [0..4].',
        },
        {
          step: 2,
          description: 'low = 5, high = 9. Compute mid = 5 + (9 - 5) / 2 = 7. A[7] = 56.',
          stateRepresentation: '[x, x, x, x, x, 23, 38, (56), 72, 91]',
          highlightedIndices: [7],
          variables: { low: 5, high: 9, mid: 7, 'A[mid]': 56 },
          explanation: '56 > 23 (target is smaller). Update high = mid - 1 = 6. Discard right subsegment [7..9].',
        },
        {
          step: 3,
          description: 'low = 5, high = 6. Compute mid = 5 + (6 - 5) / 2 = 5. A[5] = 23.',
          stateRepresentation: '[x, x, x, x, x, (23), 38, x, x, x]',
          highlightedIndices: [5],
          variables: { low: 5, high: 6, mid: 5, 'A[mid]': 23 },
          explanation: 'A[5] == 23 matches target! Return index 5.',
        },
      ],
      finalOutcome: 'Target 23 successfully located at index 5 in only 3 comparisons.',
    },

    complexity: {
      timeBest: 'O(1)',
      timeAverage: 'O(log n)',
      timeWorst: 'O(log n)',
      spaceComplexity: 'O(1) auxiliary (iterative)',
      analysis:
        'Best Case occurs if target is located exactly at the initial midpoint: O(1). Worst and Average Cases discard half the elements each step: n / 2^k = 1 => k = log2(n). Space complexity is O(1) for iterative binary search and O(log n) for recursive binary search due to call stack frames.',
    },

    applications: [
      {
        title: 'Git Bisect Regression Debugging',
        domain: 'DevOps & Version Control',
        description: 'Git uses binary search across a project commit history to isolate the exact commit that introduced a software bug.',
        example: 'Pinpointing a broken test across 1,000 commits in ~10 builds using `git bisect`.',
      },
      {
        title: 'Database B-Tree Page Lookups',
        domain: 'Database Engines',
        description: 'PostgreSQL, MySQL, and SQLite use binary search on sorted index pages to locate key records in microsecond intervals.',
        example: 'Scanning an in-memory 4KB B-tree leaf node storing 128 sorted primary keys.',
      },
      {
        title: 'Numerical Optimization & Root Finding',
        domain: 'Scientific Computing',
        description: 'Bisection method finds roots of continuous mathematical functions f(x) = 0 where analytical solutions are intractable.',
        example: 'Calculating internal rate of return (IRR) or black-scholes options volatility.',
      },
    ],

    commonMistakes: [
      {
        mistake: 'Using `(low + high) / 2` to compute midpoint',
        whyWrong: 'In languages with fixed-width integers (C, C++, Java), if `low + high` exceeds 2^31 - 1, it overflows into negative numbers, causing array index out-of-bounds.',
        correction: 'Always calculate mid as `low + (high - low) / 2`.',
      },
      {
        mistake: 'Writing loop condition as `low < high` instead of `low <= high`',
        whyWrong: 'If target is located at a single remaining element where low == high, the loop terminates prematurely and fails to find the element.',
        correction: 'Use `while (low <= high)` to evaluate single-element windows.',
      },
      {
        mistake: 'Updating bounds as `low = mid` or `high = mid`',
        whyWrong: 'If mid is not excluded, the search window can stop shrinking, creating an infinite loop.',
        correction: 'Always exclude mid: use `low = mid + 1` and `high = mid - 1`.',
      },
    ],
  },

  'stack-operations': {
    id: 'stack-operations',
    slug: 'stack-operations',
    title: 'Stack Data Structure (LIFO)',
    subjectId: 'dsa',
    subjectName: 'Data Structures & Algorithms',
    category: 'Linear Data Structures',
    estimatedReadTime: '8 min read',

    introduction: {
      definition:
        'A Stack is a linear data structure that follows the Last-In, First-Out (LIFO) principle, where insertions and deletions take place at a single designated end termed the TOP.',
      importance:
        'Stacks model nested and reversible state in computer science. Without stacks, modern software would not have function recursion, expression evaluation, back-button history, or undo/redo engines.',
      problemSolved:
        'Manages execution flow, nested scopes, and backtracking where the most recently initiated task must be resolved before prior tasks can resume.',
      whereUsed:
        'CPU call stacks (activation records), compiler syntax parsing (bracket matching), browser navigation history, undo/redo mechanisms in text editors, DFS graph traversal.',
    },

    coreConcepts: {
      summary:
        'A stack supports O(1) Push, Pop, and Peek operations. It maintains a top pointer index indicating the topmost populated element.',
      bulletPoints: [
        'LIFO Principle: The newest element inserted is always the first one removed.',
        'TOP Pointer: Points to the current top element; initialized to -1 when the stack is empty.',
        'Stack Overflow: Occurs when attempting to push onto a stack that has reached its fixed capacity.',
        'Stack Underflow: Occurs when attempting to pop or peek from a stack that contains zero elements.',
      ],
    },

    workingPrinciple: {
      overview:
        'Elements are pushed onto the stack by incrementing TOP and placing the value at A[TOP]. Elements are popped by retrieving A[TOP] and decrementing TOP.',
      steps: [
        {
          stepNumber: 1,
          title: 'Push Operation',
          description: 'Check if TOP == capacity - 1. If full, trigger Stack Overflow. Otherwise, increment TOP by 1 and set A[TOP] = value.',
        },
        {
          stepNumber: 2,
          title: 'Pop Operation',
          description: 'Check if TOP == -1. If empty, trigger Stack Underflow. Otherwise, retrieve val = A[TOP], decrement TOP by 1, and return val.',
        },
        {
          stepNumber: 3,
          title: 'Peek / Top Operation',
          description: 'Return A[TOP] without modifying TOP or removing the element.',
        },
        {
          stepNumber: 4,
          title: 'IsEmpty / IsFull Checks',
          description: 'IsEmpty returns true if TOP == -1; IsFull returns true if TOP == capacity - 1.',
        },
      ],
    },

    pseudocode: {
      language: 'pseudocode',
      code: `class Stack:
    constructor(capacity):
        this.capacity := capacity
        this.elements := new Array(capacity)
        this.top := -1

    function push(value):
        if isFull() then
            raise StackOverflowError("Stack capacity exceeded")
        end if
        this.top := this.top + 1
        this.elements[this.top] := value

    function pop() -> item:
        if isEmpty() then
            raise StackUnderflowError("Cannot pop from empty stack")
        end if
        val := this.elements[this.top]
        this.top := this.top - 1
        return val

    function peek() -> item:
        if isEmpty() then raise StackUnderflowError("Stack empty")
        return this.elements[this.top]

    function isEmpty() -> boolean:
        return this.top == -1

    function isFull() -> boolean:
        return this.top == this.capacity - 1`,
      annotations: [
        { line: 5, comment: 'top = -1 represents an empty stack' },
        { line: 7, comment: 'Guard against stack overflow before writing' },
        { line: 13, comment: 'Guard against stack underflow before reading' },
        { line: 17, comment: 'O(1) time complexity across all core operations' },
      ],
    },

    dryRun: {
      inputDataset: 'Capacity = 3, Operations: Push(10), Push(20), Peek(), Pop(), Push(30), Push(40), Push(50)',
      objective: 'Trace stack state, pointer movements, and boundary triggers',
      steps: [
        {
          step: 1,
          description: 'Push(10): top increments from -1 to 0. A[0] = 10.',
          stateRepresentation: '[ 10 ]  <- TOP (idx 0)',
          highlightedIndices: [0],
          variables: { top: 0, size: 1 },
          explanation: 'Stack now holds 1 element. top = 0.',
        },
        {
          step: 2,
          description: 'Push(20): top increments from 0 to 1. A[1] = 20.',
          stateRepresentation: '[ 10, 20 ]  <- TOP (idx 1)',
          highlightedIndices: [1],
          variables: { top: 1, size: 2 },
          explanation: '20 is placed on top of 10. top = 1.',
        },
        {
          step: 3,
          description: 'Peek(): Returns A[top] = 20. Stack remains unchanged.',
          stateRepresentation: '[ 10, 20 ]  <- TOP (idx 1)',
          highlightedIndices: [1],
          variables: { top: 1, peekVal: 20 },
          explanation: 'Inspected topmost value without removing it.',
        },
        {
          step: 4,
          description: 'Pop(): Returns 20. top decrements from 1 to 0.',
          stateRepresentation: '[ 10 ]  <- TOP (idx 0)',
          highlightedIndices: [0],
          variables: { top: 0, popped: 20 },
          explanation: '20 is removed. New top is 10 at index 0.',
        },
        {
          step: 5,
          description: 'Push(30), Push(40): Stack fills to capacity 3.',
          stateRepresentation: '[ 10, 30, 40 ]  <- TOP (idx 2, FULL)',
          highlightedIndices: [2],
          variables: { top: 2, size: 3 },
          explanation: 'Stack capacity is fully utilized (top == 2).',
        },
        {
          step: 6,
          description: 'Push(50): Attempting to push on full stack triggers Stack Overflow!',
          stateRepresentation: '[ 10, 30, 40 ]  <- STACK OVERFLOW',
          variables: { top: 2, error: 'StackOverflow' },
          explanation: 'Push operation rejected; state preserved safely.',
        },
      ],
      finalOutcome: 'Final stack: [10, 30, 40] with TOP=40 at index 2.',
    },

    complexity: {
      timeBest: 'O(1)',
      timeAverage: 'O(1)',
      timeWorst: 'O(1)',
      spaceComplexity: 'O(n) bounded storage',
      analysis:
        'All primary operations (Push, Pop, Peek, IsEmpty, IsFull) execute in strict O(1) time because they only read or write to the index indicated by TOP. Space complexity is O(n) where n is maximum capacity.',
    },

    applications: [
      {
        title: 'CPU Call Stack & Function Recursion',
        domain: 'Computer Architecture & Compilers',
        description: 'Hardware stack pointers (ESP/RSP on x86) push return addresses, base pointers, and local variables whenever a function is called, popping them on return.',
        example: 'Executing recursive Fibonacci or QuickSort calls in C/Rust.',
      },
      {
        title: 'Expression Evaluation & Parsing',
        domain: 'Compilers & Calculators',
        description: 'Dijkstras Shunting-yard algorithm uses an operator stack to convert infix mathematical expressions (3 + 4 * 2) into postfix Reverse Polish Notation (RPN).',
        example: 'Evaluating spreadsheet math formulas in Excel or Google Sheets.',
      },
      {
        title: 'Browser Navigation History',
        domain: 'Web Browsers',
        description: 'Web browsers maintain two stacks (Back Stack and Forward Stack) to allow back-and-forth page navigation.',
        example: 'Pressing the Alt + Left Arrow browser back shortcut.',
      },
    ],

    commonMistakes: [
      {
        mistake: 'Forgetting to check for Stack Underflow before popping',
        whyWrong: 'Popping an empty stack decrements top to -2 and attempts to read invalid memory, causing crashes or undefined behavior.',
        correction: 'Always check `if (isEmpty()) throw Underflow` before reading `A[top]`.',
      },
      {
        mistake: 'Confusing TOP index with stack size',
        whyWrong: 'Because arrays are 0-indexed, when the stack contains 1 element, top = 0. Size is always `top + 1`.',
        correction: 'Remember `size = top + 1`, and empty condition is `top == -1`.',
      },
      {
        mistake: 'Assuming Pop deletes the memory slot in array implementation',
        whyWrong: 'Decrementing TOP simply abandons the value logically. The old value remains in memory until overwritten by subsequent pushes.',
        correction: 'In languages with garbage collection (Java, JS), set `elements[top] = null` to prevent memory leaks.',
      },
    ],
  },

  'queue-operations': {
    id: 'queue-operations',
    slug: 'queue-operations',
    title: 'Queue Data Structure (FIFO)',
    subjectId: 'dsa',
    subjectName: 'Data Structures & Algorithms',
    category: 'Linear Data Structures',
    estimatedReadTime: '8 min read',

    introduction: {
      definition:
        'A Queue is a linear data structure that follows the First-In, First-Out (FIFO) principle, where elements are inserted at the REAR end and removed from the FRONT end.',
      importance:
        'Queues are the standard mechanism for asynchronous communication, buffering, rate limiting, and fair request dispatching across computing systems.',
      problemSolved:
        'Safely buffers data between producers and consumers operating at different speeds, guaranteeing fair first-come, first-served processing.',
      whereUsed:
        'Operating system process ready queues, printer spoolers, network socket packet buffers, Kafka/RabbitMQ message brokers, BFS graph traversal.',
    },

    coreConcepts: {
      summary:
        'A circular queue uses modulo arithmetic to wrap front and rear indices, preventing pointer drift and wasted array space.',
      bulletPoints: [
        'FIFO Principle: The first element enqueued is guaranteed to be the first element dequeued.',
        'FRONT & REAR Pointers: Dequeue increments FRONT; Enqueue increments REAR.',
        'Circular Buffer: Using `(rear + 1) % capacity` wraps pointers around the fixed array boundary.',
        'Boundary Conditions: Queue is empty when size == 0; full when size == capacity.',
      ],
    },

    workingPrinciple: {
      overview:
        'Enqueue adds an element at REAR and increments REAR modulo capacity. Dequeue removes the element at FRONT and increments FRONT modulo capacity. Both operations maintain O(1) efficiency.',
      steps: [
        {
          stepNumber: 1,
          title: 'Enqueue (Insertion)',
          description: 'Check if size == capacity. If full, reject with Queue Overflow. Otherwise, set A[rear] = value, update rear = (rear + 1) % capacity, and increment size by 1.',
        },
        {
          stepNumber: 2,
          title: 'Dequeue (Deletion)',
          description: 'Check if size == 0. If empty, reject with Queue Underflow. Otherwise, retrieve val = A[front], update front = (front + 1) % capacity, and decrement size by 1.',
        },
        {
          stepNumber: 3,
          title: 'Peek Operations',
          description: 'Peek Front inspects A[front]; Peek Rear inspects the last inserted element at index (rear - 1 + capacity) % capacity.',
        },
        {
          stepNumber: 4,
          title: 'Circular Index Wrapping',
          description: 'When rear reaches capacity - 1, the next enqueue wraps back to index 0 if slots have been freed by prior dequeues.',
        },
      ],
    },

    pseudocode: {
      language: 'pseudocode',
      code: `class CircularQueue:
    constructor(capacity):
        this.capacity := capacity
        this.items := new Array(capacity)
        this.front := 0
        this.rear := 0
        this.size := 0

    function enqueue(value):
        if isFull() then
            raise QueueFullError("Queue capacity exceeded")
        end if
        this.items[this.rear] := value
        this.rear := (this.rear + 1) % this.capacity
        this.size := this.size + 1

    function dequeue() -> item:
        if isEmpty() then
            raise QueueEmptyError("Cannot dequeue from empty queue")
        end if
        val := this.items[this.front]
        this.items[this.front] := null
        this.front := (this.front + 1) % this.capacity
        this.size := this.size - 1
        return val

    function isFull() -> boolean:
        return this.size == this.capacity

    function isEmpty() -> boolean:
        return this.size == 0`,
      annotations: [
        { line: 5, comment: 'Tracking size explicitly simplifies boundary condition checks' },
        { line: 12, comment: 'Modulo arithmetic wraps REAR to 0 when reaching end' },
        { line: 20, comment: 'Modulo arithmetic wraps FRONT to 0 when reaching end' },
        { line: 24, comment: 'Strict O(1) runtime for both Enqueue and Dequeue' },
      ],
    },

    dryRun: {
      inputDataset: 'Capacity = 4, Operations: Enqueue(10), Enqueue(20), Enqueue(30), Dequeue(), Enqueue(40), Enqueue(50)',
      objective: 'Trace FIFO ordering, slot recycling, and circular pointer wrapping',
      steps: [
        {
          step: 1,
          description: 'Enqueue(10): items[0]=10. rear becomes (0+1)%4 = 1. size=1.',
          stateRepresentation: '[ 10, _, _, _ ] (front=0, rear=1)',
          highlightedIndices: [0],
          variables: { front: 0, rear: 1, size: 1 },
          explanation: '10 inserted at index 0.',
        },
        {
          step: 2,
          description: 'Enqueue(20), Enqueue(30): items[1]=20, items[2]=30. rear becomes 3. size=3.',
          stateRepresentation: '[ 10, 20, 30, _ ] (front=0, rear=3)',
          highlightedIndices: [1, 2],
          variables: { front: 0, rear: 3, size: 3 },
          explanation: 'Queue holds 3 elements.',
        },
        {
          step: 3,
          description: 'Dequeue(): Removes items[0]=10. front becomes (0+1)%4 = 1. size=2.',
          stateRepresentation: '[ _, 20, 30, _ ] (front=1, rear=3)',
          highlightedIndices: [0],
          variables: { front: 1, rear: 3, size: 2, dequeued: 10 },
          explanation: '10 removed in FIFO sequence. Slot 0 is now freed for reuse.',
        },
        {
          step: 4,
          description: 'Enqueue(40): items[3]=40. rear becomes (3+1)%4 = 0 (wrapped!). size=3.',
          stateRepresentation: '[ _, 20, 30, 40 ] (front=1, rear=0)',
          highlightedIndices: [3],
          variables: { front: 1, rear: 0, size: 3 },
          explanation: 'Circular wrap occurred: rear wrapped back to index 0.',
        },
        {
          step: 5,
          description: 'Enqueue(50): items[0]=50. rear becomes (0+1)%4 = 1. size=4 (Full!).',
          stateRepresentation: '[ 50, 20, 30, 40 ] (front=1, rear=1, FULL)',
          highlightedIndices: [0],
          variables: { front: 1, rear: 1, size: 4 },
          explanation: '50 placed in recycled slot 0. Queue is completely full.',
        },
      ],
      finalOutcome: 'Queue contains [50, 20, 30, 40]. Next dequeue will yield 20 (FRONT at index 1).',
    },

    complexity: {
      timeBest: 'O(1)',
      timeAverage: 'O(1)',
      timeWorst: 'O(1)',
      spaceComplexity: 'O(n) bounded storage',
      analysis:
        'All circular queue operations (Enqueue, Dequeue, Peek, IsEmpty, IsFull) operate in O(1) time without element shifting. This is vastly superior to naive array queue implementations that shift all remaining elements on dequeue (which takes O(n) time).',
    },

    applications: [
      {
        title: 'CPU Task Ready Queue',
        domain: 'Operating Systems',
        description: 'OS kernels maintain ready queues to schedule threads and processes onto available CPU cores in fair order.',
        example: 'Linux CFS (Completely Fair Scheduler) and Round-Robin scheduler runqueues.',
      },
      {
        title: 'Asynchronous Web Request Queues',
        domain: 'Backend Engineering',
        description: 'Web servers use connection queues to accept incoming TCP connections during sudden traffic spikes.',
        example: 'Nginx `listen backlog` queue holding pending HTTP client handshakes.',
      },
      {
        title: 'Graph Breadth-First Search (BFS)',
        domain: 'Algorithm Engineering',
        description: 'BFS explores graph nodes level-by-level using a FIFO queue to guarantee discovery of the shortest path in unweighted graphs.',
        example: 'Finding the shortest route between two stations on a subway transit network.',
      },
    ],

    commonMistakes: [
      {
        mistake: 'Using a linear array without circular wrapping (pointer drift)',
        whyWrong: 'In a linear queue without modulo arithmetic, rear hits the end of the array even if previous slots were dequeued, falsely claiming the queue is full.',
        correction: 'Always wrap pointers using modulo arithmetic: `rear = (rear + 1) % capacity`.',
      },
      {
        mistake: 'Shifting all elements left on dequeue',
        whyWrong: 'Implementing dequeue by shifting elements at index 0 costs O(n) time, making high-throughput queueing prohibitively slow.',
        correction: 'Advance the FRONT pointer instead of shifting array elements.',
      },
      {
        mistake: 'Confusing empty condition with full condition when front == rear',
        whyWrong: 'In circular buffers without a separate `size` counter, `front == rear` occurs both when the queue is empty AND when it is full.',
        correction: 'Maintain an explicit `size` variable, or leave 1 slot unused to distinguish empty vs full.',
      },
    ],
  },

  'fcfs-scheduling': {
    id: 'fcfs-scheduling',
    slug: 'fcfs-scheduling',
    title: 'FCFS CPU Scheduling',
    subjectId: 'os',
    subjectName: 'Operating Systems',
    category: 'CPU Scheduling Algorithms',
    estimatedReadTime: '10 min read',

    introduction: {
      definition:
        'First-Come, First-Served (FCFS) is the simplest non-preemptive CPU scheduling algorithm, where the process that requests the CPU first (earliest arrival time) is allocated the CPU first.',
      importance:
        'FCFS forms the conceptual foundation of operating system scheduling. Understanding its calculations and performance bottlenecks (such as the Convoy Effect) is essential for designing modern multiprogrammed OS kernels.',
      problemSolved:
        'Determines an unambiguous, strictly fair execution order for incoming tasks based purely on chronological arrival time.',
      whereUsed:
        'Batch processing systems, print job queues, embedded real-time systems with predictable task streams, non-preemptive background worker pools.',
    },

    coreConcepts: {
      summary:
        'FCFS schedules processes strictly by Arrival Time (AT). Once a process gains the CPU, it runs uninterrupted until completion (non-preemptive).',
      bulletPoints: [
        'Non-Preemptive: The running process cannot be interrupted or preempted until its burst time is completed.',
        'Arrival Time (AT): The timestamp at which a process enters the Ready Queue.',
        'Burst Time (BT): The total CPU execution time required by the process.',
        'Completion Time (CT): The timestamp at which the process finishes executing on the CPU.',
        'Turnaround Time (TAT): Total time from arrival to completion: TAT = CT - AT.',
        'Waiting Time (WT): Total time spent waiting in the ready queue: WT = TAT - BT.',
        'Convoy Effect: When short CPU tasks are stuck waiting behind a massive CPU-bound process.',
      ],
    },

    workingPrinciple: {
      overview:
        'Processes are sorted by arrival time. Current time t tracks CPU progress. If t < AT, CPU is IDLE until AT. Process runs from t to t + BT. Completion time is recorded, and turnaround and waiting times are calculated.',
      steps: [
        {
          stepNumber: 1,
          title: 'Sort by Arrival Time',
          description: 'Sort all processes by arrival time in ascending order. If two processes arrive simultaneously, break ties using process ID.',
        },
        {
          stepNumber: 2,
          title: 'Handle CPU Idle Gap',
          description: 'If `currentTime < p.arrivalTime`, the CPU remains IDLE from `currentTime` to `p.arrivalTime`. Set `currentTime = p.arrivalTime`.',
        },
        {
          stepNumber: 3,
          title: 'Dispatch and Execute',
          description: 'Set `startTime = currentTime`. Compute `waitingTime = startTime - p.arrivalTime`. Set `currentTime = startTime + p.burstTime`.',
        },
        {
          stepNumber: 4,
          title: 'Calculate Completion & Turnaround',
          description: 'Record `p.completionTime = currentTime`. Compute `p.turnaroundTime = p.completionTime - p.arrivalTime`.',
        },
        {
          stepNumber: 5,
          title: 'Compute System Averages',
          description: 'Average Waiting Time (AWT) = sum(WT) / n. Average Turnaround Time (ATAT) = sum(TAT) / n.',
        },
      ],
    },

    pseudocode: {
      language: 'pseudocode',
      code: `procedure scheduleFCFS(processes : list of Process)
    sort processes by arrivalTime ascending
    currentTime := 0
    totalWT := 0
    totalTAT := 0
    
    for p in processes do
        if currentTime < p.arrivalTime then
            // CPU is idle waiting for process arrival
            currentTime := p.arrivalTime
        end if
        
        p.startTime := currentTime
        p.waitingTime := p.startTime - p.arrivalTime
        currentTime := currentTime + p.burstTime
        p.completionTime := currentTime
        p.turnaroundTime := p.completionTime - p.arrivalTime
        
        totalWT := totalWT + p.waitingTime
        totalTAT := totalTAT + p.turnaroundTime
    end for
    
    awt := totalWT / length(processes)
    atat := totalTAT / length(processes)
    return { processes, awt, atat }
end procedure`,
      annotations: [
        { line: 2, comment: 'FCFS queue discipline orders tasks chronologically' },
        { line: 8, comment: 'Detects and accounts for CPU idle gap when no task is ready' },
        { line: 13, comment: 'WT = startTime - arrivalTime (equivalently TAT - burstTime)' },
        { line: 15, comment: 'TAT = completionTime - arrivalTime' },
      ],
    },

    dryRun: {
      inputDataset: 'Processes: P1 (AT=0, BT=4), P2 (AT=1, BT=3), P3 (AT=2, BT=1), P4 (AT=3, BT=2)',
      objective: 'Calculate CT, TAT, WT, AWT, and ATAT',
      steps: [
        {
          step: 1,
          description: 't = 0: P1 arrives and starts immediately. Runs 0 to 4. CT = 4. TAT = 4 - 0 = 4 ms. WT = 4 - 4 = 0 ms.',
          stateRepresentation: '|-- P1 (0..4) --|',
          variables: { 'P1_CT': 4, 'P1_TAT': 4, 'P1_WT': 0 },
          explanation: 'P1 waited 0 ms because CPU was immediately free upon arrival.',
        },
        {
          step: 2,
          description: 't = 4: P2 dispatched. Arrived at t=1. Runs 4 to 7. CT = 7. TAT = 7 - 1 = 6 ms. WT = 6 - 3 = 3 ms.',
          stateRepresentation: '|-- P1 (0..4) --|-- P2 (4..7) --|',
          variables: { 'P2_CT': 7, 'P2_TAT': 6, 'P2_WT': 3 },
          explanation: 'P2 waited from t=1 to t=4 (3 ms).',
        },
        {
          step: 3,
          description: 't = 7: P3 dispatched. Arrived at t=2. Runs 7 to 8. CT = 8. TAT = 8 - 2 = 6 ms. WT = 6 - 1 = 5 ms.',
          stateRepresentation: '|-- P1 --|-- P2 --|-- P3 (7..8) --|',
          variables: { 'P3_CT': 8, 'P3_TAT': 6, 'P3_WT': 5 },
          explanation: 'P3 waited from t=2 to t=7 (5 ms).',
        },
        {
          step: 4,
          description: 't = 8: P4 dispatched. Arrived at t=3. Runs 8 to 10. CT = 10. TAT = 10 - 3 = 7 ms. WT = 7 - 2 = 5 ms.',
          stateRepresentation: '|-- P1 (0..4) --|-- P2 (4..7) --|-- P3 (7..8) --|-- P4 (8..10) --|',
          variables: { 'P4_CT': 10, 'P4_TAT': 7, 'P4_WT': 5 },
          explanation: 'P4 completes at t=10. Total WT = 0 + 3 + 5 + 5 = 13. Total TAT = 4 + 6 + 6 + 7 = 23.',
        },
      ],
      finalOutcome: 'AWT = 13 / 4 = 3.25 ms. ATAT = 23 / 4 = 5.75 ms. CPU Utilization = 100%.',
    },

    complexity: {
      timeBest: 'O(n log n)',
      timeAverage: 'O(n log n)',
      timeWorst: 'O(n log n)',
      spaceComplexity: 'O(n) process tracking table',
      analysis:
        'Time complexity is dominated by sorting the processes by arrival time (O(n log n)). The linear scheduling pass over n processes takes O(n) time. Space complexity is O(n) to store process state records and Gantt timeline blocks.',
    },

    applications: [
      {
        title: 'Batch Job Scheduling Systems',
        domain: 'Enterprise Mainframes & High-Performance Computing',
        description: 'Supercomputers running batch scientific simulations often schedule non-preemptive jobs using FCFS with backfilling.',
        example: 'Slurm Workload Manager queuing protein folding jobs.',
      },
      {
        title: 'FIFO Print Spooling',
        domain: 'Peripheral Management',
        description: 'Network printers buffer print jobs in arrival order. A 200-page document precedes a 1-page memo.',
        example: 'CUPS (Common Unix Printing System) daemon on Linux.',
      },
      {
        title: 'FIFO Message Processing Workers',
        domain: 'Microservices & Distributed Systems',
        description: 'Background Celery / SQS worker pools processing financial settlement orders sequentially to preserve transaction integrity.',
        example: 'Sequential ledger entry posting in banking databases.',
      },
    ],

    commonMistakes: [
      {
        mistake: 'Confusing Waiting Time (WT) with Turnaround Time (TAT)',
        whyWrong: 'Turnaround Time includes the execution duration (BT), whereas Waiting Time measures only the inactive time spent waiting in the ready queue.',
        correction: 'Remember the formulas: `TAT = CT - AT` and `WT = TAT - BT`.',
      },
      {
        mistake: 'Assuming the CPU starts at t=0 when the first process arrives later',
        whyWrong: 'If process P1 arrives at t=3, the CPU cannot execute P1 at t=0. An IDLE block from 0 to 3 must be recorded.',
        correction: 'Always check if `currentTime < p.arrivalTime` and account for CPU idle gaps.',
      },
      {
        mistake: 'Believing FCFS yields optimal average waiting times',
        whyWrong: 'FCFS suffers severely from the Convoy Effect. If a 100 ms burst task arrives ahead of three 1 ms tasks, the average waiting time skyrockets.',
        correction: 'SJF (Shortest Job First) or Round Robin provide much lower average waiting times for interactive workloads.',
      },
    ],
  },
  'merge-sort': {
    id: 'merge-sort',
    slug: 'merge-sort',
    title: 'Merge Sort Algorithm',
    subjectId: 'dsa',
    subjectName: 'Data Structures & Algorithms',
    category: 'Divide and Conquer',
    estimatedReadTime: '10 min read',
    introduction: {
      definition: 'Merge Sort is a stable divide-and-conquer sorting algorithm that recursively splits an array, sorts its halves, and merges them into a sorted sequence.',
      importance: 'It demonstrates recursive problem decomposition and guarantees predictable O(n log n) performance.',
      problemSolved: 'Sorts an array while preserving the relative order of equal elements.',
      whereUsed: 'External sorting, sorting linked structures, database systems, and language runtime library implementations.',
    },
    coreConcepts: {
      summary: 'A merge sort run repeatedly divides the input and merges two sorted subarrays.',
      bulletPoints: ['Divide: split the current range at its midpoint.', 'Conquer: recursively sort the left and right ranges.', 'Base case: a range with one element is already sorted.', 'Merge: compare front elements and append the smaller value.', 'Stable: equal values retain their left-to-right original order.'],
    },
    workingPrinciple: {
      overview: 'Recursion creates increasingly small subarrays. Each merge combines sorted subarrays by repeatedly comparing their first unplaced elements.',
      steps: [
        { stepNumber: 1, title: 'Divide', description: 'If the range contains more than one element, calculate its midpoint and split it.' },
        { stepNumber: 2, title: 'Sort both halves', description: 'Recursively apply merge sort to the left and right ranges.' },
        { stepNumber: 3, title: 'Compare fronts', description: 'Compare the next elements of both sorted halves.' },
        { stepNumber: 4, title: 'Merge', description: 'Append the smaller element and advance that half.' },
        { stepNumber: 5, title: 'Append remainder', description: 'Copy any remaining elements, then replace the original range.' },
      ],
    },
    pseudocode: {
      language: 'pseudocode',
      code: `mergeSort(A, lo, hi):
    if lo == hi: return
    mid = lo + (hi - lo) / 2
    mergeSort(A, lo, mid)
    mergeSort(A, mid + 1, hi)
    merge(A, lo, mid, hi)`,
      annotations: [
        { line: 2, comment: 'Base case: one-element subarrays require no sorting.' },
        { line: 6, comment: 'Merge compares the two sorted halves linearly.' },
      ],
    },
    dryRun: {
      inputDataset: '[38, 12, 27, 43]',
      objective: 'Trace recursive splits and sorted merges.',
      steps: [
        { step: 1, description: 'Divide [38,12,27,43] into [38,12] and [27,43].', stateRepresentation: '[38,12] | [27,43]', variables: { mid: 1 }, explanation: 'The problem is divided into two smaller subproblems.' },
        { step: 2, description: 'Divide [38,12] into [38] and [12].', stateRepresentation: '[38] | [12]', variables: { lo: 0, hi: 1 }, explanation: 'Each one-element subarray is a base case.' },
        { step: 3, description: 'Merge [38] and [12] to produce [12,38].', stateRepresentation: '[12,38]', highlightedIndices: [0, 1], explanation: '12 is smaller than 38, so it is placed first.' },
        { step: 4, description: 'Merge [12,38] with [27,43].', stateRepresentation: '[12,27,38,43]', explanation: 'The sorted halves are combined in ascending order.' },
      ],
      finalOutcome: 'The complete array becomes [12,27,38,43].',
    },
    complexity: {
      timeBest: 'O(n log n)',
      timeAverage: 'O(n log n)',
      timeWorst: 'O(n log n)',
      spaceComplexity: 'O(n) auxiliary',
      analysis: 'There are log n levels of splitting and O(n) work is performed at each level during merging.',
    },
    applications: [
      { title: 'Database Sorting', domain: 'Storage systems', description: 'Supports large sorted runs that exceed available memory.', example: 'External merge joins.' },
      { title: 'Stable Library Sort', domain: 'Programming languages', description: 'Provides stable ordering for records sharing the same key.', example: 'Stable sort implementations.' },
    ],
    commonMistakes: [
      { mistake: 'Returning no result from the merge step', whyWrong: 'The sorted halves must be copied back into the original range.', correction: 'Write each merged element into A[lo..hi].' },
      { mistake: 'Forgetting the base case', whyWrong: 'An infinite recursive split will occur.', correction: 'Stop when lo equals hi.' },
    ],
  },
  'round-robin-scheduling': {
    id: 'round-robin-scheduling',
    slug: 'round-robin-scheduling',
    title: 'Round Robin CPU Scheduling',
    subjectId: 'os',
    subjectName: 'Operating Systems',
    category: 'CPU Scheduling Algorithms',
    estimatedReadTime: '11 min read',
    introduction: {
      definition: 'Round Robin is a preemptive CPU scheduling policy that gives every ready process a fixed time quantum.',
      importance: 'It provides fairness and bounded waiting among interactive processes.',
      problemSolved: 'It cycles processes through a ready queue and prevents a process from holding the CPU indefinitely.',
      whereUsed: 'Interactive operating systems, time-sharing systems, network schedulers, and worker pools.',
    },
    coreConcepts: {
      summary: 'Each process runs for at most one quantum before either completing or returning to the ready queue tail.',
      bulletPoints: ['Arrival Time is the time a process enters the system.', 'Burst Time is the CPU work still required.', 'The ready queue contains processes waiting for CPU execution.', 'Turnaround Time is CT minus AT.', 'Waiting Time is TAT minus burst time.'],
    },
    workingPrinciple: {
      overview: 'Add arrivals to the queue, dispatch the queue head, run for a quantum or until completion, then complete or requeue.',
      steps: [
        { stepNumber: 1, title: 'Add arrivals', description: 'Move processes whose arrival time is at or before current time into the ready queue.' },
        { stepNumber: 2, title: 'Dispatch', description: 'Remove the first process from the ready queue and execute it.' },
        { stepNumber: 3, title: 'Apply quantum', description: 'Run for min(remaining burst, quantum) time units.' },
        { stepNumber: 4, title: 'Complete or requeue', description: 'Remove completed processes; append unfinished processes to the queue tail.' },
        { stepNumber: 5, title: 'Handle idle time', description: 'If the queue is empty, advance to the next arrival.' },
      ],
    },
    pseudocode: {
      language: 'pseudocode',
      code: `while unfinished processes remain:
    add arrivals to readyQueue
    if readyQueue is empty:
        advance time to next arrival
    p = remove first from readyQueue
    duration = min(p.remaining, quantum)
    execute(p, duration)
    if p.remaining == 0:
        p.completionTime = currentTime
    else:
        append p to readyQueue`,
      annotations: [{ line: 6, comment: 'Newly arriving processes join the queue before requeuing decisions.' }],
    },
    dryRun: {
      inputDataset: 'P1: AT=0 BT=5, P2: AT=1 BT=4, P3: AT=2 BT=2; quantum=2',
      objective: 'Trace queue reordering and completion.',
      steps: [
        { step: 1, description: 'At t=0, P1 runs 0–2. P1 remaining=3 and returns to the tail.', stateRepresentation: 'P1(0-2), queue P2,P3,P1', variables: { time: 2, P1_remaining: 3 }, explanation: 'P2 and P3 arrive during subsequent cycles.' },
        { step: 2, description: 'P2 runs 2–4, then remaining=2.', stateRepresentation: 'P2(2-4), queue P3,P1,P2', variables: { time: 4 }, explanation: 'P2 re-enters after the existing processes.' },
        { step: 3, description: 'P3 runs 4–6 and completes.', stateRepresentation: 'P3(4-6), queue P1,P2', variables: { P3_CT: 6 }, explanation: 'P3 burst is exactly 2, so it finishes at its quantum.' },
      ],
      finalOutcome: 'The cycle continues until P1 and P2 complete.',
    },
    complexity: {
      timeBest: 'O(n)',
      timeAverage: 'O(n × rounds)',
      timeWorst: 'O(n × bursts/quantum)',
      spaceComplexity: 'O(n)',
      analysis: 'The quantum changes context switches and scheduling overhead but process records and queue state require O(n) space.',
    },
    applications: [
      { title: 'Interactive Time Sharing', domain: 'Operating systems', description: 'Gives terminal and desktop tasks repeated CPU opportunities.', example: 'Shell, editor, and browser scheduling.' },
      { title: 'Fair Worker Dispatch', domain: 'Application systems', description: 'Rotates bounded work slices across jobs.', example: 'Web request worker round robin.' },
    ],
    commonMistakes: [
      { mistake: 'Placing requeued processes before new arrivals', whyWrong: 'A new arrival and a requeued process must follow the actual queue insertion policy consistently.', correction: 'Add arrivals as they occur, then append an unfinished process to the tail.' },
      { mistake: 'Using the whole quantum after process completion', whyWrong: 'Execution must stop exactly at the burst completion time.', correction: 'Run duration equals min(remaining burst, quantum).' },
    ],
  },
  'vtable-dispatch': {
    id: 'vtable-dispatch',
    slug: 'vtable-dispatch',
    title: 'Virtual Method Table Dispatch',
    subjectId: 'oop',
    subjectName: 'Object-Oriented Programming',
    category: 'Polymorphism',
    estimatedReadTime: '10 min read',
    introduction: {
      definition: 'Virtual dispatch selects an overridden method using the runtime object type rather than only the compile-time pointer or reference type.',
      importance: 'It enables polymorphism without requiring client code to know every derived type.',
      problemSolved: 'A base-type pointer can invoke the correct derived implementation at runtime.',
      whereUsed: 'C++ polymorphic class hierarchies, object frameworks, and runtime dispatch systems.',
    },
    coreConcepts: {
      summary: 'Virtual functions use conceptual vptr and vtable mechanisms in common implementations.',
      bulletPoints: ['Compile-time type is the declared pointer or reference type.', 'Runtime type is the actual derived object.', 'A virtual function may be overridden by a derived class.', 'A vtable maps virtual slots to function implementations.', 'An object vptr identifies the appropriate vtable conceptually.'],
    },
    workingPrinciple: {
      overview: 'The call expression is resolved through the runtime object’s virtual method table rather than only by the base declaration.',
      steps: [
        { stepNumber: 1, title: 'Declare a base pointer', description: 'Compile-time type is Animal*.' },
        { stepNumber: 2, title: 'Bind a runtime object', description: 'Animal* can reference a Dog or Cat object.' },
        { stepNumber: 3, title: 'Follow the vptr', description: 'Conceptually locate the runtime class vtable.' },
        { stepNumber: 4, title: 'Select the entry', description: 'Use the speak slot to locate Dog::speak or Cat::speak.' },
        { stepNumber: 5, title: 'Call the method', description: 'Execute the selected overridden implementation.' },
      ],
    },
    pseudocode: {
      language: 'C++',
      code: `class Animal {
public:
    virtual void speak();
};
Animal* animal = new Dog();
animal->speak(); // dispatches Dog::speak`,
      annotations: [{ line: 5, comment: 'Virtual dispatch uses runtime type; non-virtual calls use static binding.' }],
    },
    dryRun: {
      inputDataset: 'Animal* animal = new Cat(); animal->speak();',
      objective: 'Follow the runtime dispatch path.',
      steps: [
        { step: 1, description: 'Compile-time type is Animal*.', stateRepresentation: 'Animal*', variables: { compileType: 'Animal' }, explanation: 'The declaration does not select a derived function.' },
        { step: 2, description: 'The pointer references a Cat object.', stateRepresentation: 'Animal* -> Cat object', variables: { runtimeType: 'Cat' }, explanation: 'Runtime type determines the dynamic dispatch target.' },
        { step: 3, description: 'The Cat vptr identifies the Cat vtable.', stateRepresentation: 'Cat vptr -> Cat vtable', explanation: 'This is a conceptual implementation representation.' },
        { step: 4, description: 'The speak slot selects Cat::speak().', stateRepresentation: 'Cat vtable[speak] -> Cat::speak()', explanation: 'The correct override is selected.' },
      ],
      finalOutcome: 'Cat::speak() executes and prints "Meow!".',
    },
    complexity: {
      timeBest: 'O(1) conceptual lookup',
      timeAverage: 'O(1) conceptual lookup',
      timeWorst: 'O(1) conceptual lookup',
      spaceComplexity: 'O(number of virtual function slots)',
      analysis: 'Virtual calls perform an indirect lookup; actual machine and compiler representations vary.',
    },
    applications: [
      { title: 'Polymorphic Plugin Systems', domain: 'Object-oriented design', description: 'Call derived implementations through stable base interfaces.', example: 'Rendering engines and strategy objects.' },
      { title: 'GUI Framework Controls', domain: 'Software engineering', description: 'Base event handlers invoke derived button or menu behavior.', example: 'Polymorphic event dispatch.' },
    ],
    commonMistakes: [
      { mistake: 'Calling a virtual function through a base pointer and assuming static binding', whyWrong: 'The runtime object determines the virtual override.', correction: 'Remember that virtual dispatch uses runtime type.' },
      { mistake: 'Presenting vptr/vtable layout as a C++ standard guarantee', whyWrong: 'C++ specifies behavior, not compiler memory layout.', correction: 'Describe vptr/vtable as a common implementation technique.' },
    ],
  },
  'tcp-handshake-sim': {
    id: 'tcp-handshake-sim',
    slug: 'tcp-handshake-sim',
    title: 'TCP 3-Way Handshake',
    subjectId: 'cn',
    subjectName: 'Computer Networks',
    category: 'Transport Protocol',
    estimatedReadTime: '9 min read',
    introduction: {
      definition: 'The TCP three-way handshake synchronizes sequence numbers and state before reliable connection data transfer.',
      importance: 'It establishes a bidirectional connection and validates that both endpoints are ready.',
      problemSolved: 'It creates the initial sequence-number agreement and state for a TCP connection.',
      whereUsed: 'TCP sockets used by web traffic, email, remote shells, APIs, and file transfer.',
    },
    coreConcepts: {
      summary: 'The client sends SYN, the server responds SYN-ACK, and the client sends a final ACK.',
      bulletPoints: ['SYN requests a connection and carries an initial sequence number.', 'ACK acknowledges received sequence data.', 'The server ACK number equals client ISN plus one.', 'The client ACK number equals server ISN plus one.', 'Listening and established states mark the endpoint lifecycle.'],
    },
    workingPrinciple: {
      overview: 'Each side contributes an initial sequence number and acknowledges the peer sequence number.',
      steps: [
        { stepNumber: 1, title: 'CLOSED to SYN-SENT', description: 'The client sends SYN with sequence x and enters SYN-SENT.' },
        { stepNumber: 2, title: 'LISTEN to SYN-RECEIVED', description: 'The server receives SYN and enters SYN-RECEIVED.' },
        { stepNumber: 3, title: 'Server SYN-ACK', description: 'The server sends seq=y and ack=x+1.' },
        { stepNumber: 4, title: 'Final ACK', description: 'The client sends seq=x+1 and ack=y+1, entering ESTABLISHED.' },
        { stepNumber: 5, title: 'Server established', description: 'The server receives the ACK and enters ESTABLISHED.' },
      ],
    },
    pseudocode: {
      language: 'TCP state transition',
      code: `Server: LISTEN
Client -> Server: SYN(seq=x)
Server -> Client: SYN-ACK(seq=y, ack=x+1)
Client -> Server: ACK(seq=x+1, ack=y+1)
Both endpoints: ESTABLISHED`,
      annotations: [{ line: 3, comment: 'The ACK number acknowledges the SYN octet and equals x+1.' }],
    },
    dryRun: {
      inputDataset: 'Client ISN=1000, Server ISN=5000',
      objective: 'Verify sequence and acknowledgement values.',
      steps: [
        { step: 1, description: 'Client sends SYN with SEQ=1000. Client state becomes SYN-SENT.', stateRepresentation: 'Client SYN 1000 -> Server', variables: { clientState: 'SYN-SENT', seq: 1000 }, explanation: 'The client proposes sequence number 1000.' },
        { step: 2, description: 'Server enters SYN-RECEIVED and sends SYN-ACK with SEQ=5000, ACK=1001.', stateRepresentation: 'Server SYN-ACK 5000/1001 -> Client', variables: { serverState: 'SYN-RECEIVED', ack: 1001 }, explanation: 'ACK=1001 acknowledges client ISN 1000.' },
        { step: 3, description: 'Client sends ACK with SEQ=1001, ACK=5001.', stateRepresentation: 'Client ACK 1001/5001 -> Server', variables: { seq: 1001, ack: 5001 }, explanation: 'ACK=5001 acknowledges server ISN 5000.' },
        { step: 4, description: 'Both endpoints enter ESTABLISHED.', stateRepresentation: 'ESTABLISHED', variables: { clientState: 'ESTABLISHED', serverState: 'ESTABLISHED' }, explanation: 'Bidirectional TCP data transfer can begin.' },
      ],
      finalOutcome: 'Both endpoints reach ESTABLISHED.',
    },
    complexity: {
      timeBest: '1.5 RTT',
      timeAverage: '1.5 RTT plus network delay',
      timeWorst: 'Retransmission-dependent',
      spaceComplexity: 'O(1) per connection state',
      analysis: 'The normal handshake exchanges three packets and requires endpoint state and sequence counters.',
    },
    applications: [
      { title: 'HTTPS Connections', domain: 'Web networking', description: 'A TCP handshake precedes TLS session establishment.', example: 'Browser-to-web-server connections.' },
      { title: 'SSH and Remote Services', domain: 'Network administration', description: 'Reliable transport begins after a successful handshake.', example: 'SSH login sessions.' },
    ],
    commonMistakes: [
      { mistake: 'Using the ISN again as an ACK number', whyWrong: 'ACK acknowledges the next expected sequence number.', correction: 'Use peer ISN + 1 in the ACK field.' },
      { mistake: 'Assuming both endpoints become ESTABLISHED after SYN', whyWrong: 'ESTABLISHED requires successful completion of SYN, SYN-ACK, and ACK.', correction: 'Trace each state transition separately.' },
    ],
  },
};

