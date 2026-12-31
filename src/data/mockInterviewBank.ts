export type MockSubject = 'DBMS' | 'OS' | 'System Design' | 'JavaScript';

export interface MockQuestion {
  id: string;
  subject: MockSubject;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const MOCK_INTERVIEW_BANK: MockQuestion[] = [
  // DBMS & SQL (7)
  {
    id: 'mock-dbms-1',
    subject: 'DBMS',
    question: 'Which clause filters grouped rows AFTER `GROUP BY` has been applied?',
    options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'],
    correctIndex: 1,
    explanation: '`WHERE` filters individual rows before grouping, whereas `HAVING` filters groups after `GROUP BY` aggregates them.',
  },
  {
    id: 'mock-dbms-2',
    subject: 'DBMS',
    question: 'In ACID properties, which property guarantees that either ALL operations in a transaction succeed or NONE take effect?',
    options: ['Atomicity', 'Consistency', 'Isolation', 'Durability'],
    correctIndex: 0,
    explanation: 'Atomicity enforces "all-or-nothing" execution using rollback logs if any step fails mid-transaction.',
  },
  {
    id: 'mock-dbms-3',
    subject: 'DBMS',
    question: 'Which Normal Form removes transitive functional dependencies (`A -> B -> C`) for non-key attributes?',
    options: ['1NF', '2NF', '3NF', 'Unnormalized'],
    correctIndex: 2,
    explanation: '3NF requires 2NF plus no transitive dependency of a non-prime attribute on any candidate key.',
  },
  {
    id: 'mock-dbms-4',
    subject: 'DBMS',
    question: 'What is the difference between `RANK()` and `DENSE_RANK()` when two rows tie for 1st place?',
    options: [
      'RANK() gives 1, 1, 3 while DENSE_RANK() gives 1, 1, 2',
      'RANK() removes duplicate rows while DENSE_RANK() keeps them',
      'DENSE_RANK() skips numbers while RANK() never skips',
      'They produce identical output',
    ],
    correctIndex: 0,
    explanation: '`RANK()` leaves gaps after ties (`1, 1, 3`), while `DENSE_RANK()` keeps consecutive ranks (`1, 1, 2`).',
  },
  {
    id: 'mock-dbms-5',
    subject: 'DBMS',
    question: 'Why are B+ Trees preferred over Hash Indexes for range queries (`WHERE age BETWEEN 20 AND 30`)?',
    options: [
      'B+ Tree leaf nodes are sorted and linked sequentially for fast range scans',
      'Hash Indexes cannot store integers',
      'B+ Trees take zero disk space',
      'Hash Indexes are slower for exact equality lookups',
    ],
    correctIndex: 0,
    explanation: 'Hash indexes scatter keys randomly and only support `=`, whereas B+ Tree leaf nodes are sorted and doubly linked for rapid range scans.',
  },
  {
    id: 'mock-dbms-6',
    subject: 'DBMS',
    question: 'If Table A has 5M pre-sorted rows and Table B has 10M pre-sorted rows on the join key, which physical join algorithm is most efficient?',
    options: ['Nested Loop Join', 'Hash Join', 'Sort-Merge Join', 'Cross Join'],
    correctIndex: 2,
    explanation: 'Sort-Merge Join skips sorting on pre-sorted tables and completes in linear O(M + N) sequential scan time with low RAM.',
  },
  {
    id: 'mock-dbms-7',
    subject: 'DBMS',
    question: 'What is the key difference between `UNION` and `UNION ALL`?',
    options: [
      'UNION removes duplicates (extra sort/distinct cost); UNION ALL keeps all rows',
      'UNION ALL removes duplicates and sorts automatically',
      'UNION can combine tables with different column counts',
      'UNION ALL only works on indexed tables',
    ],
    correctIndex: 0,
    explanation: '`UNION` deduplicates combined rows; `UNION ALL` appends results directly without deduplication overhead.',
  },

  // Operating Systems (7)
  {
    id: 'mock-os-1',
    subject: 'OS',
    question: 'Why is a Thread Context Switch much faster than a Process Context Switch?',
    options: [
      'Threads do not have a stack or program counter',
      'Threads share the same memory address space and preserve CPU cache',
      'Threads bypass the OS kernel completely',
      'Processes cannot run on multi-core CPUs',
    ],
    correctIndex: 1,
    explanation: 'Switching threads inside the same process avoids changing page tables / address space and keeps the CPU cache warm.',
  },
  {
    id: 'mock-os-2',
    subject: 'OS',
    question: 'What is a Zombie (Defunct) Process in Unix/Linux?',
    options: [
      'A running child whose parent terminated early',
      'A terminated child whose entry remains in the Process Table until the parent calls `wait()`',
      'A process stuck in an infinite CPU loop',
      'A process swapped out to disk by the Medium-Term Scheduler',
    ],
    correctIndex: 1,
    explanation: 'A Zombie process has already finished executing, but its PCB remains in the Process Table until its parent reaps its exit status via `wait()`.',
  },
  {
    id: 'mock-os-3',
    subject: 'OS',
    question: 'Which CPU scheduling problem is solved by **Aging**?',
    options: ['Convoy Effect in FCFS', 'Starvation of low-priority processes', 'Belady’s Anomaly', 'External Fragmentation'],
    correctIndex: 1,
    explanation: 'Aging gradually boosts the priority of processes waiting for a long time so low-priority jobs eventually execute.',
  },
  {
    id: 'mock-os-4',
    subject: 'OS',
    question: 'What is the fundamental difference between a **Mutex** and a **Binary Semaphore**?',
    options: [
      'Mutex has strict ownership (only the locking thread can unlock); Binary Semaphore has no ownership',
      'Binary Semaphore can hold values up to 100',
      'Mutex cannot be used between threads',
      'There is zero difference in behavior',
    ],
    correctIndex: 0,
    explanation: 'A Mutex enforces strict ownership for mutual exclusion, while a Binary Semaphore has no ownership and is often used for signaling between threads.',
  },
  {
    id: 'mock-os-5',
    subject: 'OS',
    question: 'Which Page Replacement algorithm can suffer from **Belady’s Anomaly** (more RAM frames causing MORE page faults)?',
    options: ['LRU', 'Optimal (OPT)', 'FIFO', 'Working Set'],
    correctIndex: 2,
    explanation: 'FIFO is not a stack algorithm and can paradoxically experience more page faults when given more physical frames.',
  },
  {
    id: 'mock-os-6',
    subject: 'OS',
    question: 'What hardware structure speeds up Paging by caching recent `Page Number -> Frame Number` translations?',
    options: ['PCB', 'TLB (Translation Lookaside Buffer)', 'MBR', 'Dispatcher'],
    correctIndex: 1,
    explanation: 'The TLB is a fast associative hardware cache that avoids performing two RAM lookups (Page Table + Data) on every memory access.',
  },
  {
    id: 'mock-os-7',
    subject: 'OS',
    question: 'Which of the following is NOT one of the 4 necessary Coffman conditions for Deadlock?',
    options: ['Mutual Exclusion', 'Hold and Wait', 'Circular Wait', 'Preemption Allowed'],
    correctIndex: 3,
    explanation: 'Deadlock requires **No Preemption** (along with Mutual Exclusion, Hold & Wait, and Circular Wait). Allowing preemption actually prevents deadlock!',
  },

  // System Design (7)
  {
    id: 'mock-sd-1',
    subject: 'System Design',
    question: 'According to the **CAP Theorem**, during a Network Partition (`P`), a distributed datastore must choose between:',
    options: [
      'Consistency (C) or Availability (A)',
      'Latency or Throughput',
      'SQL or NoSQL',
      'Vertical or Horizontal Scaling',
    ],
    correctIndex: 0,
    explanation: 'Network partitions are unavoidable in distributed systems, forcing a trade-off between strong Consistency (CP) and high Availability (AP).',
  },
  {
    id: 'mock-sd-2',
    subject: 'System Design',
    question: 'Why is **Consistent Hashing** used when sharding a distributed cache like Redis or Memcached?',
    options: [
      'It encrypts all cached values with SHA-256',
      'Adding or removing a node only remaps ~1/N keys instead of invalidating almost the entire cache',
      'It eliminates the need for network calls',
      'It compresses JSON payloads automatically',
    ],
    correctIndex: 1,
    explanation: 'Standard `hash(key) % N` remaps nearly all keys when N changes; Consistent Hashing on a ring moves only the keys adjacent to the added/removed node.',
  },
  {
    id: 'mock-sd-3',
    subject: 'System Design',
    question: 'In a **Cache-Aside (Lazy Loading)** strategy, what happens on a Cache Miss?',
    options: [
      'The app returns HTTP 404 immediately',
      'The app reads from the Database, writes the result into the Cache, and returns it',
      'The database automatically pushes all tables into Redis',
      'The cache deletes all existing keys',
    ],
    correctIndex: 1,
    explanation: 'In Cache-Aside, the application checks Cache first; on a miss it queries the DB, populates the cache (usually with a TTL), and returns the data.',
  },
  {
    id: 'mock-sd-4',
    subject: 'System Design',
    question: 'What is the primary difference between a Layer 4 and a Layer 7 Load Balancer?',
    options: [
      'L4 routes using IP/TCP port; L7 inspects HTTP headers, URL paths, and cookies',
      'L7 only supports UDP traffic',
      'L4 is slower than L7 because it decrypts every HTTPS payload',
      'L7 cannot route microservices',
    ],
    correctIndex: 0,
    explanation: 'Layer 4 operates at the Transport layer (IP/Port, ultra-fast), while Layer 7 operates at the Application layer (routing `/api/orders` vs `/api/users`).',
  },
  {
    id: 'mock-sd-5',
    subject: 'System Design',
    question: 'Why do payment APIs require an **Idempotency Key** on `POST /charge` requests?',
    options: [
      'To compress the request body',
      'So network retries with the same key never charge the customer twice',
      'To bypass HTTPS encryption',
      'To speed up DNS resolution',
    ],
    correctIndex: 1,
    explanation: 'Idempotency guarantees that repeating the same request due to a timeout or retry produces the exact same side effect (one single charge).',
  },
  {
    id: 'mock-sd-6',
    subject: 'System Design',
    question: 'When should you introduce a **Message Queue** (like Kafka or RabbitMQ) between two services?',
    options: [
      'When you need to decouple slow async work (emails, video encoding) and absorb traffic spikes',
      'When you need a synchronous 5ms login password check',
      'To replace primary keys in PostgreSQL',
      'Only when serving static CSS files',
    ],
    correctIndex: 0,
    explanation: 'Message queues buffer traffic spikes (backpressure) and decouple producers from slow asynchronous consumers.',
  },
  {
    id: 'mock-sd-7',
    subject: 'System Design',
    question: 'What is the purpose of a **Circuit Breaker** pattern in microservices?',
    options: [
      'Encrypting traffic between pods',
      'Stopping cascading failures by fast-failing requests to an unhealthy downstream service',
      'Balancing DNS round-robin records',
      'Sharding a database horizontally',
    ],
    correctIndex: 1,
    explanation: 'A Circuit Breaker trips OPEN when downstream error rates spike, returning fast fallbacks instead of exhausting threads waiting on timeouts.',
  },

  // JavaScript (7)
  {
    id: 'mock-js-1',
    subject: 'JavaScript',
    question: 'What happens if you access a `let` or `const` variable before its declaration line in the same scope?',
    options: [
      'It prints `undefined` just like `var`',
      'It throws `ReferenceError` because the variable is in the Temporal Dead Zone (TDZ)',
      'It throws `TypeError`',
      'It automatically creates a global `window` property',
    ],
    correctIndex: 1,
    explanation: '`let` and `const` are hoisted into Script/Block scope but remain uninitialized in the Temporal Dead Zone until their declaration executes.',
  },
  {
    id: 'mock-js-2',
    subject: 'JavaScript',
    question: 'In the JS Event Loop, if a resolved `Promise.then()` and `setTimeout(cb, 0)` are both ready when the Call Stack empties, which runs FIRST?',
    options: [
      '`setTimeout(cb, 0)` because delay is 0ms',
      '`Promise.then()` because the Microtask Queue has higher priority than the Callback Queue',
      'Whichever was written earlier in the file',
      'They run simultaneously on two threads',
    ],
    correctIndex: 1,
    explanation: 'The Event Loop always drains the entire Microtask Queue (`Promise.then`, `MutationObserver`) before taking the next task from the Callback/Macrotask Queue.',
  },
  {
    id: 'mock-js-3',
    subject: 'JavaScript',
    question: 'In a `for (var i = 1; i <= 3; i++) { setTimeout(() => console.log(i), 100); }` loop, what gets printed?',
    options: ['1, 2, 3', '0, 1, 2', '4, 4, 4', 'undefined, undefined, undefined'],
    correctIndex: 2,
    explanation: '`var` is function-scoped, so all 3 timer callbacks close over the same reference `i`, which is already `4` by the time timers fire. Using `let` fixes this!',
  },
  {
    id: 'mock-js-4',
    subject: 'JavaScript',
    question: 'Which Promise API waits for ALL promises to finish and returns their statuses (`fulfilled` or `rejected`) without ever short-circuiting?',
    options: ['Promise.all', 'Promise.race', 'Promise.any', 'Promise.allSettled'],
    correctIndex: 3,
    explanation: '`Promise.allSettled` waits for every promise to settle and returns `{ status, value/reason }` objects — never rejecting on partial failures.',
  },
  {
    id: 'mock-js-5',
    subject: 'JavaScript',
    question: 'How is the `this` value determined inside an **Arrow Function**?',
    options: [
      'It depends on the object to the left of the dot when called',
      'Arrow functions have no own `this` — they lexically inherit `this` from their enclosing scope',
      'It is always `undefined`',
      'It can be overridden with `.call()` or `.bind()`',
    ],
    correctIndex: 1,
    explanation: 'Arrow functions capture `this` lexically from their surrounding enclosing context and ignore `.call()` / `.apply()` / `.bind()`.',
  },
  {
    id: 'mock-js-6',
    subject: 'JavaScript',
    question: 'Why does calling `foo()` before `var foo = () => {}` throw a `TypeError` instead of running?',
    options: [
      'Arrow functions are never stored in memory',
      'During Memory Creation, `var foo` is hoisted as `undefined`, so calling `undefined()` throws `TypeError: foo is not a function`',
      'Arrow functions are syntax errors with `var`',
      'JavaScript does not hoist variables',
    ],
    correctIndex: 1,
    explanation: 'Only `function foo() {}` declarations hoist their full body; function expressions and arrow functions assigned to `var` hoist as `undefined`.',
  },
  {
    id: 'mock-js-7',
    subject: 'JavaScript',
    question: 'In `async/await`, does `await p1` block the JavaScript Call Stack while waiting for a 5-second timer?',
    options: [
      'Yes, the entire browser tab freezes for 5 seconds',
      'No — `async` function execution is suspended and popped from the Call Stack until `p1` settles',
      'Only in strict mode',
      'Yes, unless `setTimeout` is inside a `try/catch`',
    ],
    correctIndex: 1,
    explanation: '`await` suspends only the current `async` function without blocking the Call Stack; other synchronous code and events keep running smoothly.',
  },
];
