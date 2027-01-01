import type { SdLesson } from './systemDesign';

/**
 * Gaurav Sen System Design Playlist & Notes Additions
 * Complements the existing 62-lesson curriculum without altering any existing lesson IDs.
 */

export const gauravCh2Lessons: SdLesson[] = [
  {
    id: 'sd-gs-rate-limiter',
    title: 'Design a Distributed Rate Limiter (Token Bucket, Leaky Bucket & Sliding Window)',
    difficulty: 'Intermediate',
    estimatedMinutes: 45,
    category: 'Architecture',
    description: `### Why Do Systems Need a Rate Limiter?
A **Rate Limiter** sits in front of your backend services (usually inside the API Gateway or Reverse Proxy) and caps how many requests a user, IP address, or API key can make within a time window.

- **Prevents DDoS & Scraping**: Stops bots from flooding login or checkout endpoints.
- **Protects Downstream Databases**: Prevents one noisy tenant from starving every other customer.
- **Controls Cloud Costs**: Stops accidental infinite client retry loops from burning third-party API quotas.

\`\`\`sd-rate-limiter
\`\`\`

---

### The 5 Classic Rate Limiting Algorithms

| Algorithm | How It Works | Pros | Cons |
|---|---|---|---|
| **Token Bucket** | Bucket holds up to \`B\` tokens and refills at \`R\` tokens/sec. Each request consumes 1 token. | Allows short traffic bursts; low memory (2 numbers/user). | Tuning bucket size & refill rate takes care. |
| **Leaky Bucket** | Requests enter a FIFO queue and leak out at a fixed constant rate. | Perfectly smooth output rate for fragile backends. | Bursts sit in queue and experience latency spikes or drops. |
| **Fixed Window Counter** | Increment a counter per window (e.g. \`12:00–12:01\`). Reject if count exceeds limit. | Trivial to build with Redis \`INCR\` + \`EXPIRE\`. | **Boundary burst bug**: 2× limit can slip through across the edge of two windows (e.g., at \`12:00:59\` and \`12:01:01\`). |
| **Sliding Window Log** | Store exact timestamps of every request in a sorted set; evict old ones. | 100% accurate — zero boundary spikes. | High memory usage if a user sends thousands of requests/min. |
| **Sliding Window Counter** | Weighted average of the previous window count + current window count. | Nearly exact accuracy with O(1) memory. | Slight approximation (acceptable for 99% of APIs). |

---

### Distributed Rate Limiting with Redis
When you run 50 stateless API Gateway servers, storing counters in local RAM breaks because a user could hit each server and multiply their quota by 50.

- **Shared Store**: Put counters in a fast in-memory **Redis Cluster**.
- **Race Condition Fix**: A naive \`GET → check → SET\` has a read-modify-write race condition under concurrency. Always use a **Redis Lua Script** or atomic \`INCR\` / sorted-set transaction so the check-and-increment executes atomically on a single Redis thread.
- **Helpful HTTP Headers**: Return \`429 Too Many Requests\` along with:
  - \`X-RateLimit-Limit\`: Max allowed in window
  - \`X-RateLimit-Remaining\`: Tokens left
  - \`Retry-After\`: Seconds to wait before retrying`,
    takeaways: [
      'Token Bucket is the industry favorite (used by Amazon & Stripe) because it handles short bursts cleanly with tiny memory.',
      'Fixed Window counters suffer from the 2× boundary spike problem; Sliding Window Counter fixes it with O(1) memory.',
      'In a multi-server setup, store rate-limit state in Redis and use Lua scripts for atomic read-check-increment.'
    ],
    selfCheck: [
      'Why does a Fixed Window limit of 100 req/min allow 200 requests in a 2-second span across minute boundaries?',
      'What happens if Redis goes down — should your Rate Limiter fail-open (allow traffic) or fail-closed (block traffic)?'
    ]
  }
];

export const gauravCh3Lessons: SdLesson[] = [
  {
    id: 'sd-gs-db-antipatterns',
    title: 'Why Databases Fail: Anti-Patterns (Using a DB as a Queue & Polling)',
    difficulty: 'Intermediate',
    estimatedMinutes: 35,
    category: 'Concept',
    description: `### The Classic Trap: Using a Database as a Message Queue
When teams first need asynchronous background jobs (like sending emails or processing orders), they often create a \`jobs\` table in PostgreSQL or MySQL with a \`status = 'PENDING'\` column and let worker servers poll it in a loop.

Gaurav Sen highlights why this **DB-as-a-Queue** pattern quickly collapses at scale:

---

### 4 Reasons a Database Fails as a Queue

1. **The Polling Interval Dilemma**
   - **Poll too frequently (every 50 ms)**: Workers hammer the database with empty \`SELECT\` queries even when there is zero work — wasting CPU and connection pool slots.
   - **Poll too slowly (every 10 s)**: Users wait up to 10 seconds for a simple background action, ruining user experience.
2. **Row-Lock Contention**
   - When 20 workers run \`SELECT ... WHERE status = 'PENDING' LIMIT 1 FOR UPDATE\`, they fight over locks on the exact same top rows. Even with \`SKIP LOCKED\`, lock management overhead destroys throughput under heavy concurrency.
3. **Manual Cleanup & Table Bloat**
   - Completed jobs pile up unless you run periodic \`DELETE\` cron jobs. In MVCC databases like PostgreSQL, massive \`UPDATE\` + \`DELETE\` churn causes dead tuples, index bloat, and expensive \`VACUUM\` pauses.
4. **Poor Horizontal Scalability for High-Throughput Streams**
   - A relational database is optimized for ACID transactions and random lookups, not for streaming millions of transient events/sec across independent consumer groups.

---

### When to Switch to a Dedicated Message Queue
| Signal | Database Table | Message Queue (Kafka / RabbitMQ / SQS) |
|---|---|---|
| Throughput | Dozens of jobs/sec | 100k–1M+ messages/sec |
| Delivery model | Workers **poll** constantly | Broker **pushes** or streams efficiently |
| Retries & DLQ | Custom columns & cron scripts | Built-in visibility timeout, backoff & DLQ |
| Cleanup | Manual \`DELETE\` + Vacuum bloat | Automatic TTL / log segment retention |

> **Rule of Thumb**: A database is your **source of truth for durable state**. A message queue is your **high-speed conveyor belt for transient work**. Never mix the two under heavy load.`,
    takeaways: [
      'Polling a SQL table forces a lose-lose trade-off between high DB CPU waste (short interval) and high latency (long interval).',
      'Concurrent workers updating and deleting queue rows cause lock contention, index fragmentation, and MVCC vacuum bloat.',
      'Use Kafka, RabbitMQ, or SQS for asynchronous job processing — reserve the database for durable business state.'
    ],
    selfCheck: [
      'Why does high-frequency polling hurt database latency even when the jobs table is completely empty?',
      'If you must guarantee a DB write AND a queue publish happen together, how does the Transactional Outbox pattern help?'
    ]
  },
  {
    id: 'sd-gs-lsm-bloom',
    title: 'Storage Engines at Scale: LSM-Trees, SSTables, Compaction & Bloom Filters',
    difficulty: 'Advanced',
    estimatedMinutes: 50,
    category: 'Architecture',
    description: `### How Do Write-Heavy Databases Handle Millions of Writes/Sec?
Traditional relational databases (PostgreSQL, MySQL InnoDB) use **B+ Trees**. Updating a row in a B+ Tree requires finding the exact page on disk (\`O(log N)\`) and performing **random disk I/O** to modify it in place. Random disk writes hit a wall fast.

Modern write-heavy engines like **Apache Cassandra, RocksDB, HBase, and LevelDB** use the **Power of the Append-Only Log** via **LSM-Trees (Log-Structured Merge-Trees)**.

\`\`\`sd-lsm-bloom
\`\`\`

---

### Step-by-Step: How an LSM-Tree Works
1. **Append to the Write-Ahead Log (WAL)**: Every write is appended sequentially to an append-only log on disk in **\`O(1)\`** time (sequential disk I/O is orders of magnitude faster than random I/O). This guarantees crash durability.
2. **Insert into the MemTable (RAM)**: Simultaneously, the key-value pair is placed in an in-memory sorted structure (Red-Black Tree or SkipList) called the **MemTable**.
3. **Flush to Immutable SSTables (Sorted String Tables)**: When the MemTable fills up (e.g., 64 MB), it is flushed sequentially to disk as a read-only, sorted file called an **SSTable**.
4. **Deletes Use Tombstones**: Because SSTables are immutable, deleting a key does NOT erase it from old files — it appends a special **\`Tombstone\`** marker saying *"this key was deleted at timestamp T"*.
5. **Background Compaction**: Over time, many SSTables accumulate. A background process performs a **merge-sort (\`O(N)\`)** across SSTables — keeping only the latest value for each key and permanently discarding old overwrites and tombstones.

---

### Making Reads Fast: Bloom Filters (The Alphabet Book Analogy)
Without help, reading a key that does NOT exist would force the database to search *every* SSTable on disk!

Think of a **Bloom Filter** like the alphabet tabs \`A–Z\` on a dictionary:
- Before opening an SSTable on disk, the DB checks a tiny **in-memory bit array** (the Bloom Filter) using \`k\` hash functions.
- **If any bit is \`0\`**: The key is **100% definitely NOT** in that SSTable → skip the disk read completely (**Zero False Negatives**!).
- **If all \`k\` bits are \`1\`**: The key **might** be in that SSTable (small tunable **False Positive** rate) → search that SSTable's sparse index.

| Engine | Core Data Structure | Best Workload | Examples |
|---|---|---|---|
| **B+ Tree** | In-place mutable disk pages | Read-heavy, point lookups, range scans, ACID | PostgreSQL, MySQL |
| **LSM-Tree** | WAL + MemTable + Immutable SSTables + Compaction | Write-heavy, append logs, time-series, IoT | Cassandra, RocksDB, ScyllaDB |`,
    takeaways: [
      'LSM-Trees turn slow random disk updates into blazing-fast O(1) sequential appends via WAL + MemTable + immutable SSTables.',
      'Deletes in SSTables write a Tombstone marker; background Compaction merges sorted files and reclaims space.',
      'Bloom Filters guarantee 0% False Negatives so databases skip unnecessary disk reads for non-existent keys.'
    ],
    selfCheck: [
      'Why is deleting a row in Cassandra implemented as writing a Tombstone rather than modifying the existing SSTable?',
      'A Bloom Filter says a key "exists" — why must the database still verify the SSTable on disk before returning a result?'
    ]
  }
];

export const gauravCh4Lessons: SdLesson[] = [
  {
    id: 'sd-gs-distributed-primer',
    title: 'Distributed Systems Primer (Pizza Parlour Analogy) & 5 Interview Mistakes',
    difficulty: 'Beginner',
    estimatedMinutes: 35,
    category: 'Concept',
    description: `### The Famous Pizza Parlour Analogy (How Distributed Systems Evolve)
Gaurav Sen introduces distributed systems using a simple, unforgettable story — growing a tiny **Pizza Parlour** from 1 customer to a city-wide chain:

1. **Single Server (1 Chef)**: You take orders, bake pizzas, and handle billing yourself. Simple — until a crowd arrives and everyone waits in a huge line.
2. **Vertical Scaling (Faster Chef / Bigger Oven)**: You buy a hotter oven and train faster. Works at first, but one human has a physical limit — and if you get sick, the entire shop shuts down (**Single Point of Failure**).
3. **Horizontal Scaling (Hire More Chefs)**: You add 4 chefs working in parallel. Now you need a **Load Balancer** (a front-desk manager) to assign incoming orders evenly across chefs.
4. **Decoupling & Microservices**: Split responsibilities — one team bakes pizzas, another handles delivery, another runs billing. If the delivery scooter breaks down, the kitchen keeps baking!
5. **Asynchronous Message Queue**: Hand customers a receipt number immediately instead of making them stand at the counter staring at the oven. Orders sit in a persistent queue until a chef picks them up.
6. **Metrics, Logging & Extensibility**: Track average bake time, failed orders, and peak dinner hours so you know *when* to hire more chefs before chaos hits.

---

### 5 Common System Design Interview Mistakes to Avoid
1. **Jumping Straight to Architecture Without Requirements**: Never draw Kafka and Kubernetes in minute 1. Clarify functional scope (what users do) and non-functional targets (scale, latency, consistency) first.
2. **Designing for Google Scale When It's Not Needed**: Over-engineering a 1,000-user internal tool with multi-region Cassandra shards signals poor engineering judgment. Start simple, then scale bottlenecks.
3. **Speaking in Monologues Instead of a Two-Way Conversation**: Treat the interviewer as a senior teammate. Check in at each step (*"Should we prioritize strong consistency or low latency for this feed?"*).
4. **Ignoring Bottlenecks & Single Points of Failure**: Every box you draw has a limit. Proactively point out where your own design could break (DB hot shard, cache stampede, single LB) and how you'd mitigate it.
5. **Forgetting Trade-Offs**: There is no "perfect" architecture. Every choice (SQL vs NoSQL, Push vs Pull, Sync vs Async) trades one benefit for another — always state what you gained and what you gave up.`,
    takeaways: [
      'Distributed systems grow naturally: Single Node → Vertical Scale → Horizontal Fleet + Load Balancer → Decoupled Services + Queues + Observability.',
      'Always clarify functional and non-functional requirements before drawing a single box.',
      'Senior engineers earn top marks by articulating trade-offs and spotting their own design bottlenecks.'
    ],
    selfCheck: [
      'In the Pizza Parlour analogy, what real-world backend component plays the role of the order-ticket rack between the cashier and the chefs?',
      'Why is starting with a clean monolith or simple architecture and scaling it step-by-step better than jumping straight to 15 microservices?'
    ]
  },
  {
    id: 'sd-gs-capacity-math',
    title: 'Back-of-the-Envelope Estimation Deep Dive (Cache RAM, CPU Cores & Fermi Math)',
    difficulty: 'Intermediate',
    estimatedMinutes: 40,
    category: 'Interview',
    description: `### Why Interviewers Love Capacity Estimation
Capacity estimation isn't about memorizing exact hardware specs — it's about proving whether your design needs **1 server or 1,000 servers**, **10 GB of RAM or 10 TB**, and whether an idea fits in memory!

---

### Worked Example 1: Sizing YouTube Video Metadata Cache
Suppose you want to cache hot video metadata (title, channel, view count, thumbnail URL) in Redis:
- **Total videos**: \`1 Billion\` videos (\`10⁹\`).
- **80/20 Rule (Pareto Principle)**: Top \`20%\` of videos serve \`80%\` of daily traffic → \`200 Million\` hot videos.
- **Metadata size per video**: ~\`1 KB\` (title + IDs + stats + URLs).
- **Required Cache RAM**:
  \`\`\`
  200,000,000 videos × 1 KB = 200,000,000 KB ≈ 200 GB RAM
  \`\`\`
- **Servers Needed**: With 64 GB RAM Redis nodes (using ~50 GB usable per node), you need **4–5 Redis shards** (+ replicas for HA) — completely practical!

---

### Worked Example 2: Estimating How Many CPU Cores You Need
Suppose your service handles **10,000 Requests/sec**, and each request takes:
- **Disk / DB Read**: \`5 ms\` (I/O wait — thread can yield if async)
- **CPU Processing (JSON parse, business logic, serialization)**: \`10 ms\` of pure CPU time

How many CPU cores are required just for the CPU work?
\`\`\`
1 CPU core = 1,000 ms of CPU time per second
At 10 ms CPU/request → 1 core handles 1,000 / 10 = 100 req/sec

For 10,000 req/sec → 10,000 / 100 = 100 CPU cores
With 50% safety headroom for traffic spikes → ~200 CPU cores
  → e.g., 25 servers with 8 vCPUs each (or 13 servers with 16 vCPUs)
\`\`\`

---

### Worked Example 3: Fermi Estimation Mindset (Petrol Pumps in Mumbai)
Gaurav Sen uses Fermi estimation (*"How many petrol pumps are in Mumbai?"*) to teach breaking unknowns into sanity-checkable bounds:
1. Population of Mumbai ≈ \`20 Million\` → ~\`2–3 Million\` vehicles.
2. Average vehicle refuels once every \`10 days\` → ~\`250,000\` refuels/day.
3. Each pump station has ~\`6\` nozzles × \`12\` cars/hour × \`14\` busy hours ≈ \`1,000\` cars/day.
4. \`250,000 / 1,000\` ≈ **250–300 petrol stations** (remarkably close to reality!).

### Must-Know Latency Numbers Every Engineer Should Know
| Operation | Typical Latency |
|---|---|
| L1 Cache Reference | ~1 ns |
| RAM Read | ~100 ns |
| Redis Read (same datacenter) | ~0.5 – 1 ms |
| SSD Random Read | ~0.1 – 1 ms |
| HDD Disk Seek | ~10 ms |
| Cross-Continent Network Round-Trip | ~100 – 150 ms |`,
    takeaways: [
      'Apply the 80/20 rule when sizing caches: caching the hottest 20% of objects typically absorbs ~80% of read load.',
      'Calculate CPU servers from (Total QPS × CPU ms per request) / 1000 ms, then double it for peak traffic safety margin.',
      'Always round cleanly to powers of 10 (1 day ≈ 100,000 seconds; 1 KB = 10³ B; 1 MB = 10⁶ B; 1 GB = 10⁹ B).'
    ],
    selfCheck: [
      'If your API receives 5,000 QPS and each request uses 4 ms of pure CPU time, how many 8-core servers do you need at 50% target utilization?',
      'Why does 1 day ≈ 86,400 seconds usually get rounded to 100,000 seconds during an interview?'
    ]
  }
];

export const gauravCh5Lessons: SdLesson[] = [
  {
    id: 'sd-gs-spof-chaos',
    title: 'Eliminating Single Points of Failure (SPOF), Multi-LB DNS & Chaos Engineering',
    difficulty: 'Intermediate',
    estimatedMinutes: 35,
    category: 'Architecture',
    description: `### What Is a Single Point of Failure (SPOF)?
A **Single Point of Failure (SPOF)** is any single component in your architecture whose crash brings down the entire system — even if every other tier is scaled to 100 servers!

Common hidden SPOFs beginners accidentally leave in their diagrams:
- A **single Load Balancer** sitting in front of 20 healthy app servers.
- A **single Primary Database** with no standby replica or automatic failover.
- A **single Availability Zone (AZ) / Datacenter** (one power cut or fiber cut knocks everything offline).
- A **single Coordinator / Message Broker** with no cluster quorum.

---

### How to Eliminate Every SPOF Layer by Layer

| Layer | SPOF Vulnerability | High-Availability Fix |
|---|---|---|
| **Load Balancer** | One NGINX/HAProxy box dies → 100% outage | **Active-Passive** (Floating Virtual IP via Keepalived) or **Active-Active** behind **DNS Round-Robin / Anycast IP** (multiple A records). |
| **Application Tier** | Stateful in-memory sessions lost on crash | Keep servers **stateless**; store sessions in Redis; run across ≥ 2–3 Availability Zones. |
| **Database** | Primary node hardware dies | **Leader-Follower Replication** with automated failover (Patroni / RDS Multi-AZ) + off-site backups. |
| **Cache / Queue** | Single Redis or Kafka broker fails | **Clustered mode** (Redis Sentinel/Cluster, Kafka Replication Factor ≥ 3 across racks/AZs). |
| **Region** | Entire cloud region goes dark | **Multi-Region Active-Active** or Warm Standby with Geo-DNS failover. |

---

### Proving Resilience: Netflix Chaos Engineering (Chaos Monkey)
Redundancy only works if failover actually succeeds when disaster strikes!
- **Chaos Monkey** (created by Netflix) deliberately terminates random production server instances during business hours.
- **Why?** It forces engineers to build genuinely stateless, self-healing services and continuously verifies that automated failover, circuit breakers, and health checks work *before* a real 3 AM outage occurs.
- **Simian Army**: Expanded into **Latency Monkey** (injects artificial delays) and **Chaos Kong** (simulates an entire AWS region outage).`,
    takeaways: [
      'Audit every box in your architecture diagram and ask: "What happens if I unplug this exact machine right now?"',
      'Eliminate Load Balancer SPOF using Active-Passive floating IPs or Active-Active multi-LB DNS / Anycast routing.',
      'Chaos Engineering (like Netflix Chaos Monkey) validates failover paths continuously instead of hoping backups work during an outage.'
    ],
    selfCheck: [
      'If you have 10 app servers behind 1 Load Balancer and 1 Primary DB, where are your two SPOFs and how do you remove each?',
      'Why do teams run Chaos Monkey during weekday business hours instead of at midnight?'
    ]
  }
];

export const gauravCh6Lessons: SdLesson[] = [
  {
    id: 'sd-gs-cache-eviction',
    title: 'Cache Eviction Policies (LRU, LFU, FIFO) & Solving Cache Stampede',
    difficulty: 'Intermediate',
    estimatedMinutes: 40,
    category: 'Concept',
    description: `### Why Cache Eviction Policies Matter
RAM is expensive and finite. When your Redis or Memcached instance reaches \`maxmemory\`, it must decide **which existing key to evict** to make room for new data.

---

### Comparing Eviction Policies

| Policy | Evicts... | Data Structure | Best For |
|---|---|---|---|
| **LRU (Least Recently Used)** | Item untouched for the longest time | **HashMap + Doubly Linked List** (\`O(1)\` get & put) | General web apps, social feeds, user sessions (default favorite). |
| **LFU (Least Frequently Used)** | Item accessed the fewest times overall | Frequency buckets + HashMap | Hot catalog items where one-off scans shouldn't flush popular items. |
| **FIFO (First In, First Out)** | Oldest inserted item regardless of hits | Simple Queue | Time-ordered buffers where recency doesn't matter. |
| **TTL-Based (\`volatile-ttl\`)** | Keys closest to expiration first | Min-Heap / sampled pool | Expiring tokens, OTPs, short-lived session caches. |

> **LRU vs LFU Subtlety**: Suppose a batch analytics job scans 1 million old records once. Under pure **LRU**, that one-time scan evicts all your genuinely hot user profiles! **LFU** (or Window-TinyLFU used by Caffeine) protects frequently hit keys from scan pollution.

---

### 3 Dangerous Caching Failure Modes & How to Fix Them

1. **Cache Stampede (Thundering Herd on Expiration)**
   - **Problem**: A celebrity profile or homepage key expires at \`12:00:00\`. Suddenly 5,000 concurrent requests miss the cache at the exact same millisecond and all 5,000 slam the Primary Database simultaneously!
   - **Fixes**:
     - **Mutex / Request Coalescing (Singleflight)**: Only the *first* request acquires a lock to query the DB and repopulate the cache; the other 4,999 wait briefly and share the result.
     - **TTL Jitter**: Add random jitter (e.g., \`TTL = 300s + random(0..60s)\`) so thousands of keys never expire in sync.
     - **Background Refresh-Ahead**: Proactively refresh hot keys shortly *before* their TTL expires.
2. **Cache Penetration (Queries for Non-Existent Keys)**
   - **Problem**: Attackers query random invalid IDs (\`user_id = -99999\`). They miss the cache every time and hit the DB directly.
   - **Fixes**: Put a **Bloom Filter** in front of the cache OR cache explicit \`NULL\` / sentinel placeholders with a short TTL (e.g., 60 seconds).
3. **Hot Key Problem**
   - **Problem**: One viral item (e.g., breaking news or Taylor Swift ticket drop) hits a single Redis shard at 200k QPS and melts that node.
   - **Fixes**: Add a tiny **in-process local L1 cache** (5–10 sec TTL) on app servers OR replicate the hot key across shards with random suffix keys (\`hot_key#1\` .. \`hot_key#10\`).`,
    takeaways: [
      'LRU (HashMap + Doubly Linked List) gives O(1) operations and is the default cache eviction choice; LFU protects hot keys from one-off scan bursts.',
      'Prevent Cache Stampede with Request Coalescing (Singleflight locks), TTL Jitter, and proactive background refresh.',
      'Stop Cache Penetration (non-existent key floods) using a Bloom Filter or short-TTL NULL caching.'
    ],
    selfCheck: [
      'How do you implement an O(1) LRU Cache in code, and why isn\'t a Singly Linked List enough?',
      'A key expires every 5 minutes and triggers a 10-second DB CPU spike each time. Which two fixes eliminate the spike completely?'
    ]
  }
];

export const gauravCh7Lessons: SdLesson[] = [
  {
    id: 'sd-gs-cassandra-quorum',
    title: 'Apache Cassandra Deep Dive: Ring Topology, Multi-Level Sharding & Quorum Consensus',
    difficulty: 'Advanced',
    estimatedMinutes: 50,
    category: 'Architecture',
    description: `### Why Gaurav Sen Teaches Cassandra as the Blueprint for Distributed NoSQL
**Apache Cassandra** combines Amazon Dynamo's peer-to-peer **Consistent Hashing Ring** with Google Bigtable's **LSM-Tree / SSTable** storage engine. There is **no single Master node** — every node in the ring is equal, eliminating the master SPOF!

\`\`\`sd-quorum-split-brain
\`\`\`

---

### 1. Ring Topology & Replication Factor (RF)
- Every node owns a token range on a Consistent Hashing ring.
- When a client writes to *any* node (which acts as the **Coordinator** for that request), Cassandra hashes the **Partition Key** to find the primary owner node, then replicates the data to the next \`N - 1\` clockwise nodes (e.g., **Replication Factor \`N = 3\`**).

---

### 2. Multi-Level (Hierarchical) Sharding for Regional Spikes
Imagine an e-commerce app during **Diwali in India** or **Black Friday in the US**:
- If you shard *only* by \`country\`, the India shard melts while US shards sit idle.
- **2-Layer Hierarchical Sharding** solves this:
  - **Layer 1**: Route by \`region\` (keeps user reads physically close for low latency).
  - **Layer 2**: Inside each region, hash-partition by \`user_id\` across dozens of local shards to spread festival spikes evenly!

---

### 3. Tunable Consistency: Quorum Reads & Writes (\`R + W > N\`)
Cassandra lets you pick consistency **per query** using three numbers:
- \`N\` = Replication Factor (total copies of a row, usually \`3\`)
- \`W\` = Write Quorum (how many replicas must ACK before write returns success)
- \`R\` = Read Quorum (how many replicas must respond before read returns)

**The Golden Rule for Strong Consistency**:
\`\`\`
R + W > N
\`\`\`
- With \`N = 3\`, setting **\`W = 2\` and \`R = 2\`** guarantees that the read set and write set **always overlap on at least 1 node**!
- Cassandra compares the timestamps from the \`R\` nodes, returns the newest version to the client, and asynchronously repairs the stale replica in the background (**Read Repair**).
- Want ultra-fast writes (like sensor logs)? Set \`W = 1, R = 1\` (Eventual Consistency).
- Want fast reads, strong consistency? Set \`W = 3, R = 1\` (slow writes, instant consistent reads — fails if 1 node is down).

---

### 4. Handling Temporary Outages: Hinted Handoff & Anti-Entropy
- **Hinted Handoff**: If Replica C is temporarily down during a write, the Coordinator stores a "hint" locally and replays it to Replica C as soon as it recovers.
- **Merkle Trees (Anti-Entropy Repair)**: Nodes periodically compare hash trees of their data ranges to detect and sync silent differences with minimal network bandwidth.`,
    takeaways: [
      'Cassandra uses a masterless Consistent Hashing ring so any node can coordinate requests with zero single point of failure.',
      'Setting R + W > N guarantees at least one overlapping node between every write and read, achieving strong consistency without a central leader.',
      'Hinted Handoff, Read Repair, and Merkle Trees keep replicas healed automatically after temporary node outages.'
    ],
    selfCheck: [
      'In a cluster with Replication Factor N = 5, if W = 2, what is the minimum R needed for strong consistency?',
      'Why does W = 3, R = 1 hurt write availability when a single replica reboots for maintenance?'
    ]
  }
];

export const gauravCh8Lessons: SdLesson[] = [
  {
    id: 'sd-gs-event-driven',
    title: 'Event-Driven Architecture (EDA), Pub-Sub Pitfalls & Event Replay',
    difficulty: 'Intermediate',
    estimatedMinutes: 45,
    category: 'Architecture',
    description: `### Request–Response vs. Event-Driven Architecture (EDA)
In classic **Request–Response**, Service A calls Service B directly and blocks waiting for an answer. In **Event-Driven Architecture**, services emit immutable facts (*events*) onto an **Event Bus** (Kafka / RabbitMQ / EventBridge), and any interested service subscribes independently.

Think of **Git commits** or **Counter-Strike match replays**: instead of overwriting a single mutable state, you store the sequence of events that happened — allowing you to rebuild state, debug bugs, or spin up brand-new services by **replaying history**!

---

### The Famous Pub-Sub Banking Bug (Out-of-Order & Non-Idempotency!)
Gaurav Sen demonstrates why naive Pub-Sub can break financial systems if you ignore ordering and idempotency:

Suppose a user has **₹1,000** in their account and initiates a transfer of **₹800** (plus **₹50** commission = ₹850 total), followed immediately by a check or second transfer:
1. **Out-of-Order Delivery**: If \`Deduct ₹800\` and \`Deduct ₹50 commission\` arrive on different partitions or out of order relative to \`Deposit ₹500\`, a balance check can wrongly reject a valid payment or allow an overdraft!
2. **Duplicate Delivery (At-Least-Once)**: If a consumer crashes right after debiting ₹800 but *before* committing its Kafka offset, the broker redelivers the event — debiting the user **₹1,600** unless the consumer is **idempotent**!

**How Production Systems Prevent This**:
- **Partition Key Ordering**: Route all events for the same \`account_id\` to the **exact same Kafka partition** so strict FIFO order is preserved per account.
- **Idempotency Keys**: Attach a unique \`event_id\` / \`transaction_id\` to every event and record processed IDs in the database so duplicate deliveries are safely ignored.

---

### Real Benefits vs. Hidden Trade-Offs of EDA

| Advantage | Hidden Trade-Off / Pitfall |
|---|---|
| **Decoupling**: Add an Analytics or Fraud service without touching Order Service. | **Hidden Control Flow**: Hard to trace end-to-end execution across 10 async topics without distributed tracing (OpenTelemetry). |
| **Event Replay & Time Travel**: Replace a buggy service by deploying v2 and replaying the event log. | **External Side Effects**: Replaying past events must NOT re-send 100,000 emails or re-charge credit cards! Isolate external gateways carefully. |
| **High Availability**: Producers keep accepting requests even if downstream consumers are down. | **Eventual Consistency**: Users may briefly see stale views until consumers catch up (design UI for pending states). |`,
    takeaways: [
      'Event-Driven systems store immutable facts on an Event Bus, enabling loose coupling, high availability, and service replacement via replay.',
      'Pub-Sub pipelines fail silently without per-entity partition ordering and idempotent consumers (deduplicating via unique event IDs).',
      'Guard external gateways (email, SMS, payment providers) during event replay so historical events never trigger duplicate real-world side effects.'
    ],
    selfCheck: [
      'How do you guarantee that Deposit and Withdraw events for User #42 are always processed in exact chronological order in Kafka?',
      'Your team wants to replay the last 7 days of OrderCreated events to rebuild a new Reporting DB — how do you stop the Email Service from re-emailing customers?'
    ]
  }
];

export const gauravCh9Lessons: SdLesson[] = [
  {
    id: 'sd-gs-split-brain-2pc',
    title: 'Split-Brain Problem, Two Generals\' Paradox & Two-Phase Commit (2PC)',
    difficulty: 'Advanced',
    estimatedMinutes: 50,
    category: 'Concept',
    description: `### 1. The Split-Brain Problem (Why 2 Masters Are Dangerous)
Imagine a banking database with **two Masters (Master A and Master B)** holding your balance of **₹120**.
Now the network cable between Master A and Master B snaps (**network partition**):
- User 1 hits **Master A** and withdraws **₹100** → Master A approves (remaining: ₹20).
- User 2 hits **Master B** and withdraws **₹50** → Master B still thinks balance is ₹120 and approves (remaining: ₹70).
- When the network heals, **₹150 was withdrawn from a ₹120 account** — your database is corrupted!

**The Fix: Odd-Numbered Majority Quorum (Tie-Breaker Node)**
Add a **3rd node (Node C)** so any write requires a strict majority (**> N/2**, i.e., **2 out of 3 nodes**):
- When the network splits into \`{A}\` and \`{B, C}\`, Master A sees only 1/3 nodes and **refuses writes** (steps down).
- Only the majority side \`{B, C}\` (2/3) continues accepting writes — making Split-Brain impossible!

---

### 2. The Two Generals' Problem (Why 100% Network Certainty Is Impossible)
Two allied armies sit on opposite hills around an enemy city and must attack at the exact same dawn — communicating only by messengers who might be captured:
- General A sends: *"Attack at 6 AM."* → Did B receive it? A doesn't know until B sends an **ACK**.
- General B sends: *"ACK — got it!"* → Did A get the ACK? If not, A won't attack! So A must send an **ACK-of-ACK**... infinitely!
- **Lesson for System Design**: Over an unreliable network, **two nodes can never achieve 100% simultaneous certainty**. That's why distributed protocols use **timeouts, retries, idempotency, and consensus quorums** rather than expecting perfect network delivery.

---

### 3. Two-Phase Commit (2PC) for Distributed Transactions
When a transaction must commit atomically across **two separate databases** (e.g., Debit Bank A + Credit Bank B), a **Coordinator** runs **2PC**:

1. **Phase 1 — Prepare (Voting Phase)**:
   - Coordinator asks every participant: *"Can you commit Transaction T?"*
   - Each DB acquires row locks, writes to its undo/redo log, and replies **YES (Prepared)** or **NO (Abort)**.
2. **Phase 2 — Commit / Rollback Phase**:
   - If **ALL** participants voted **YES**, Coordinator sends **COMMIT** to all.
   - If **ANY** participant voted **NO** (or timed out), Coordinator sends **ROLLBACK** to all.

| 2PC Strength | 2PC Weakness (Why Microservices Prefer Saga) |
|---|---|
| Guarantees strict **ACID Atomicity** across nodes. | **Blocking Protocol**: If the Coordinator crashes *after* Phase 1, participants hold DB locks indefinitely until it recovers! |
| Simple mental model for tightly coupled shards. | High latency (multiple network round-trips) — kills throughput under heavy concurrency. |`,
    takeaways: [
      'Split-Brain occurs when a partitioned cluster lets two leaders accept conflicting writes; fix it with odd-numbered clusters (3, 5, 7) enforcing > N/2 quorum.',
      'The Two Generals\' Problem proves 100% guaranteed agreement over an unreliable network is mathematically impossible — design for retries and idempotency.',
      'Two-Phase Commit (Prepare → Commit) gives strong cross-DB atomicity, but blocks and holds locks if the coordinator crashes — use Saga for high-scale microservices.'
    ],
    selfCheck: [
      'Why do ZooKeeper, Raft, and etcd clusters always recommend 3 or 5 nodes instead of 2 or 4?',
      'What happens to locked database rows in 2PC if the Coordinator crashes right after every participant replies YES to Prepare?'
    ]
  },
  {
    id: 'sd-gs-cascading-thundering',
    title: 'Cascading Failures, Thundering Herd & Traffic Spike Survival Patterns',
    difficulty: 'Advanced',
    estimatedMinutes: 45,
    category: 'Architecture',
    description: `### How One Server Crash Takes Down an Entire Cluster (Cascading Failure)
Picture 4 servers (\`S1, S2, S3, S4\`) on a Consistent Hashing ring each running at **75% CPU**:
1. \`S1\` crashes due to a bug or hardware fault.
2. All of \`S1\`'s traffic spills onto its clockwise neighbor \`S2\` → \`S2\` jumps to **150% load** and crashes!
3. Now \`S3\` absorbs \`S1 + S2 + S3\` (**225% load**) and crashes!
4. \`S4\` gets **300% load** and dies — **one minor bug just caused a 100% global outage!**

\`\`\`sd-cascading-failure
\`\`\`

---

### The Thundering Herd Problem
Occurs when thousands of clients or background jobs wake up and hit your backend at the **exact same instant**:
- A popular cache key expires at midnight.
- A server restarts and 50,000 disconnected mobile apps all auto-reconnect at \`t = 0\`.
- A scheduled cron job sends 1,000,000 "Happy New Year!" push notifications at \`00:00:00\`.

---

### Gaurav Sen's 8 Production Patterns to Survive Massive Traffic Spikes

1. **Virtual Nodes on Consistent Hashing Rings**: Spread each physical server across 100+ virtual positions so when \`S1\` dies, its load spreads evenly across *all* surviving nodes instead of crushing 1 neighbor.
2. **Bounded Queues & Load Shedding**: Cap internal request queues. When overloaded, **fail fast** with \`503 Service Unavailable\` (shed low-priority load like recommendations so checkout stays alive!).
3. **Exponential Backoff + Random Jitter**: Never retry immediately in lockstep (\`1s, 2s, 4s\`). Add random jitter (\`delay = base × 2^attempt + random(0..1000ms)\`) to smooth out retry waves.
4. **Distinguish Temporary vs. Permanent Errors**: Retry transient \`503\` / timeout errors; NEVER retry \`400 Bad Request\` or \`401 Unauthorized\`.
5. **Pre-Scaling + Autoscaling**: Autoscaling takes 2–5 minutes to boot VMs — too slow for a sudden IPL cricket match or Black Friday drop. **Pre-scale** ahead of known events!
6. **Bulk Job Batching / Pacing**: Instead of firing 1M New Year emails at once, drip-feed them in controlled chunks (e.g., 1,000 emails/min via a rate-limited queue).
7. **Approximate Statistics for Viral Counters**: Like **YouTube / T-Series** view counts — don't lock a SQL row on every single view! Buffer counts in Redis/Kafka or use probabilistic sampling and flush batched updates periodically.
8. **Graceful Degradation (Selective Coupling)**: If the Profile Picture or Recommendations service fails, render the page with fallback placeholders instead of failing the entire homepage.`,
    takeaways: [
      'Cascading failures happen when one dead node pushes neighbors over 100% capacity, creating an unstoppable domino collapse.',
      'Combine Virtual Nodes, Bounded Queues, Load Shedding, and Exponential Backoff with Jitter to absorb failures safely.',
      'Use Pre-Scaling for predictable spikes, paced Batch Jobs for bulk notifications, and Approximate/Buffered Counters for viral metrics.'
    ],
    selfCheck: [
      'Why does Exponential Backoff WITHOUT random jitter still cause synchronized Thundering Herd waves?',
      'During a flash sale, your checkout DB hits 95% CPU — what is Load Shedding and which API calls should you shed first?'
    ]
  }
];

export const gauravCh10Lessons: SdLesson[] = [
  {
    id: 'sd-gs-heartbeats',
    title: 'Health Checks, 2-Way Heartbeats & Preventing Zombie Servers',
    difficulty: 'Intermediate',
    estimatedMinutes: 35,
    category: 'Architecture',
    description: `### How Does a Cluster Know Which Servers Are Alive?
In a microservices fleet, servers crash, freeze during garbage collection, or lose network connectivity all the time. A **Service Discovery / Health Service** (like Consul, Eureka, ZooKeeper, or Kubernetes probes) tracks live server instances so Load Balancers only route traffic to healthy nodes.

---

### Push vs. Pull Heartbeats
- **Pull (Health Check Polling)**: Health Service pings \`GET /health\` on every server every \`5 seconds\`. If a server misses \`3\` consecutive pings, it is marked **DEAD** and removed from the Load Balancer registry.
- **Push (Heartbeats)**: Each server proactively sends a tiny *"I'm alive"* heartbeat packet every few seconds to the registry.

---

### The Subtle Bug: Zombie Servers & 2-Way Heartbeats!
Gaurav Sen highlights a classic real-world distributed systems bug:
1. Suppose **Server S1** suffers a partial network partition — it cannot reach the Health Service, so the Health Service marks \`S1\` as **DEAD** and spins up a replacement \`S5\`.
2. **Danger**: \`S1\` is actually still alive and running background cron jobs or still able to talk to the Database! Now **both \`S1\` (a Zombie Server) and \`S5\`** are writing conflicting mutations to the DB!

**The Solution — 2-Way Heartbeats (Lease / Self-Fencing)**:
- Not only does the Health Service check \`S1\`, **\`S1\` also checks whether it can still hear back from the Health Service (or renew its lease)**.
- If \`S1\` fails to receive a heartbeat acknowledgment from the Health Service within its lease window, **\`S1\` voluntarily stops processing jobs / shuts itself down**!
- Additionally, the **Load Balancer** pulls versioned **Registry Snapshots** (e.g., \`snapshot_v42\`) rather than hammering Service Discovery on every single incoming HTTP request.`,
    takeaways: [
      'Health checks (Pull) and Heartbeats (Push) keep Load Balancers from routing user traffic to crashed nodes.',
      'A one-way heartbeat allows "Zombie Servers" (partitioned but still alive) to corrupt shared databases; 2-Way Heartbeats / Leases force isolated nodes to fence themselves.',
      'Load Balancers cache versioned Service Discovery snapshots so routing stays ultra-fast even if the registry briefly blips.'
    ],
    selfCheck: [
      'Describe a concrete scenario where a server is marked dead by the Load Balancer yet still causes duplicate billing or data corruption.',
      'Why does Kubernetes distinguish between a Liveness Probe (restart container) and a Readiness Probe (stop sending traffic)?'
    ]
  },
  {
    id: 'sd-gs-anomaly-detection',
    title: 'Anomaly Detection at Scale: Sidecar Metrics, Dynamic Filters & Isolation Trees',
    difficulty: 'Advanced',
    estimatedMinutes: 35,
    category: 'Architecture',
    description: `### Why Static Threshold Alerts Break at Scale
Imagine setting a simple static alert: *"Page the on-call engineer whenever Error Rate > 5% or Traffic > 10,000 QPS."*
- On **Christmas Eve (Dec 25)** or **Black Friday**, traffic naturally triples to 30,000 QPS → your static rule triggers endless **False Positives** (alert fatigue!).
- At **3 AM**, traffic is normally 200 QPS, and a bot attack spikes it to 4,000 QPS → still below 10,000 QPS, so your static rule suffers a **False Negative** and misses a real incident!

---

### Sidecar Telemetry Architecture
Instead of cluttering business code with heavy monitoring logic, production services run a lightweight **Sidecar Agent** alongside each container/host:
- Collects real-time signals: **active process count, request queue depth, request rate, p95/p99 latency, and 5xx error rate**.
- Ships metrics asynchronously to a centralized Time-Series DB (Prometheus / Datadog / InfluxDB) and Anomaly Detection pipeline.

---

### Smarter Detection Techniques
1. **Dynamic Low-Pass / High-Pass Filters (Seasonality-Aware)**
   - Instead of a fixed flat threshold, compare live traffic against a **moving seasonal baseline** (e.g., *same hour last week* or *rolling 7-day average ± 3 standard deviations*).
   - Automatically expects higher traffic at 8 PM and lower traffic at 3 AM, plus holiday overrides!
2. **Isolation Trees / Isolation Forests (Unsupervised ML)**
   - Randomly partitions multi-dimensional metrics (CPU, Latency, Queue Depth, Error Rate).
   - Normal points sit deep inside dense clusters (requiring many splits to isolate).
   - **Anomalies** sit far away from normal clusters and get isolated in very **few tree splits** — catching subtle multi-metric bugs (like rising queue depth + falling throughput) before users even complain!

| Error Type | Meaning | Production Impact |
|---|---|---|
| **False Positive** | Alert fired, but system is healthy | Engineer burnout, ignored pagers |
| **False Negative** | Real outage happening, no alert fired | Silent revenue loss & angry customers |`,
    takeaways: [
      'Use Sidecar agents to stream queue depth, latency, error rate, and CPU metrics without polluting application code.',
      'Static alert thresholds fail on daily/seasonal traffic cycles; use dynamic seasonality-aware baselines to cut False Positives and False Negatives.',
      'Isolation Trees detect multi-metric anomalies by measuring how few random splits are needed to separate an outlier from normal traffic.'
    ],
    selfCheck: [
      'Why is "request queue size" often an earlier warning sign of an impending outage than CPU percentage alone?',
      'Give one example of a False Positive and one False Negative caused by a static 10,000 QPS alert rule.'
    ]
  },
  {
    id: 'sd-gs-monolith-migration',
    title: 'Migrating from Monolith to Microservices: Strangler Pattern & Team Sizing',
    difficulty: 'Intermediate',
    estimatedMinutes: 40,
    category: 'Architecture',
    description: `### When Should You Actually Migrate? (Team Scale > User Scale!)
A common misconception is that you switch to microservices purely for traffic scale. In reality, **StackOverflow** served massive traffic on a clean monolith for years!
The real trigger for microservices is **organizational / team scale**:
- 50+ developers stepping on each other's pull requests, causing merge conflicts and scary Friday deploys.
- One small bug in Analytics breaking Checkout because everything shares one deployment artifact.
- Need to scale one hot component (e.g., Video Encoding) independently from Auth.

---

### The Safe Way: Strangler Fig Pattern (Never Do a "Big Bang" Rewrite!)
Rewriting an entire monolith from scratch almost always fails because business features keep changing while you rewrite. Instead, peel off services incrementally:

1. **Start With Low-Risk, Loosely Coupled Features**: Extract **Email Notifications**, **Analytics**, or **PDF Reporting** first — not your core Payments engine!
2. **Define Strict API Contracts & Client Libraries**: Lock down request/response schemas (e.g., never silently change \`profileId\` from \`int\` to \`string\` — version your APIs \`/v1\` → \`/v2\`!).
3. **Put an API Gateway / Routing Proxy in Front**: Route \`/api/emails/*\` to the new microservice while legacy routes still hit the monolith seamlessly.
4. **Decouple the Database Last (Single Source of Truth)**: Give each new service its own schema/DB — never let two services write directly to the same tables.
5. **Invest in Platform Foundations Early**: Automated CI/CD pipelines, container orchestration, centralized logging (ELK / Elastic Stack), and unified dashboards are mandatory *before* you have 10+ services.

---

### Watch Out for Over-Splitting (The Nano-Service Trap)
- **Red Flag**: If Service A *only* ever talks to Service B and they always deploy together, they shouldn't be separate microservices!
- **Shared Library vs. Service**: Pure stateless utilities (like JWT parsing or OAuth validation helpers) belong in a **shared package/library**, not a network-hopping microservice.
- **Team-to-Service Rule of Thumb**: Aim for roughly **1 small team (4–8 engineers) owning 1–3 cohesive services** — not 1 engineer maintaining 12 microservices.`,
    takeaways: [
      'Migrate from Monolith to Microservices when team velocity and deployment coupling hurt — not just because it sounds trendy.',
      'Use the Strangler Fig pattern: peel off peripheral services (Email, Analytics) behind a routing Gateway with versioned contracts.',
      'Avoid nano-services: keep pure utility logic in shared libraries and enforce Database-per-Service as the Single Source of Truth.'
    ],
    selfCheck: [
      'Why is extracting the Email or Analytics service first much safer than extracting the Core Checkout service first?',
      'What architectural smell tells you that two microservices were split too finely and should probably be merged back?'
    ]
  }
];

export const gauravCh11Lessons: SdLesson[] = [
  {
    id: 'sd-gs-vm-containers',
    title: 'Virtualization vs. Containers: Hypervisors, OS Isolation & Bare-Metal Trade-offs',
    difficulty: 'Beginner',
    estimatedMinutes: 30,
    category: 'Concept',
    description: `### Evolution of Server Deployment
Gaurav Sen walks through how infrastructure evolved from raw physical machines to modern Docker containers:

1. **Bare Metal (1 App per Physical Server)**: Maximum raw speed, zero virtualization overhead — but terrible utilization (a server sitting at 10% CPU wastes 90% of hardware) and slow manual provisioning.
2. **Shared Compute (Multiple Apps on 1 OS)**: Better utilization, but **zero isolation** — App A's memory leak or dependency upgrade (\`Python 3.8\` vs \`3.12\`) crashes App B!
3. **Virtual Machines (Hypervisor + Guest OS)**: A **Hypervisor** (VMware, KVM, Hyper-V) slices one physical machine into multiple VMs. Each VM runs its own **full Guest OS kernel**, giving rock-solid security isolation — at the cost of **GBs of RAM overhead and minute-long boot times**.
4. **Containers (Docker / containerd)**: Containers **share the Host OS Kernel** and use Linux **Namespaces** (process/network/filesystem isolation) + **cgroups** (CPU/RAM limits). They bundle only the app + libraries → **MBs in size and millisecond startup**!

---

### Side-by-Side Comparison

| Dimension | Bare Metal | Virtual Machines (VMs) | Containers (Docker) |
|---|---|---|---|
| **Isolation Level** | Physical hardware | Full Guest OS + Kernel | Process-level (Shared Host Kernel) |
| **Image Size** | Full OS install | Gigabytes (GBs) | Megabytes (MBs) |
| **Startup Time** | Minutes | 30 – 90 seconds | < 1 second |
| **Resource Efficiency** | Low (unless maxed) | Medium (duplicate OS overhead) | High (high bin-packing density) |
| **Best Use Case** | Ultra-low-latency HFT, dedicated DBs | Multi-tenant cloud isolation, mixed OS (Windows + Linux) | Microservices, CI/CD, Kubernetes autoscaling |

---

### Real-World Pattern: Containers *Inside* VMs
In cloud providers (AWS EKS, Azure AKS, GKE), production clusters almost always run **Containers inside Cloud VMs** — getting the strong tenant security boundary of VMs *plus* the fast deployment, immutable images, and sub-second scaling of Docker containers!`,
    takeaways: [
      'Virtual Machines virtualize hardware via a Hypervisor and run a full Guest OS per VM; Containers share the Host OS kernel using Linux namespaces and cgroups.',
      'Containers start in under a second and weigh megabytes, making them ideal for elastic microservices autoscaling.',
      'Cloud production workloads commonly run Docker containers inside managed VMs to get both strong isolation and fast portability.'
    ],
    selfCheck: [
      'Why does a Docker container boot in < 1 second while a Virtual Machine takes 30–60 seconds?',
      'When would an organization still choose Bare Metal or VMs over Containers?'
    ]
  }
];

export const gauravCh12CaseStudies: SdLesson[] = [
  {
    id: 'sd-gs-tinder',
    title: 'Project 17: Design Tinder as a Microservice Architecture',
    difficulty: 'Intermediate',
    estimatedMinutes: 55,
    category: 'Case Study',
    description: `### Problem Overview (Gaurav Sen's Iconic Microservices Case Study)
Design **Tinder**, a location-based dating platform with **50M+ users**, **10M+ daily active users**, and **1.5B+ swipes/day**.

#### Functional Requirements
1. **User Profiles & Photos**: Upload up to 5 photos, bio, age, gender, and distance preferences.
2. **Location-Based Recommendations**: Show nearby profiles matching preferences — without showing the same person twice!
3. **Swiping & Matching**: Left swipe (pass) or Right swipe (like). Mutual right swipes trigger an instant **Match**.
4. **Direct Messaging**: Real-time 1-on-1 chat exclusively between matched users.

\`\`\`sd-tinder-arch
\`\`\`

---

### Key Architectural Decisions

#### 1. Storing Images: Blob Storage + CDN (NOT Inside the Database!)
- Storing 5 photos × 50M users (250M images ≈ ~100–250 TB) as database BLOBs kills DB backups, caching, and IOPS.
- Store images in **Object/Blob Storage (Amazon S3 / Azure Blob)** and serve them globally through a **CDN**; store only the lightweight image URLs inside the Profile DB.

#### 2. Real-Time Chat: XMPP / WebSockets (Not HTTP Polling)
- HTTP polling wastes battery and server bandwidth checking *"any new messages?"* every second.
- Maintain persistent bidirectional connections via **XMPP or WebSockets** through a **Session/Gateway Service** that tracks \`user_id → chat_server_id\` in Redis.

#### 3. Geo-Sharded Recommendations & Avoiding Duplicate Profiles
- **Location Indexing**: Divide the world map into geographic cells (**Geohash / S2 Cells / QuadTrees**) so finding matches within 10 km queries only the user's cell and its 8 adjacent cells — not all 50M users!
- **Geo-Sharding**: Partition recommendation databases by geographic region (e.g., Mumbai users live on the India-West shard) so nearby queries never do expensive cross-shard joins.
- **No Duplicate Swipes**: Keep a lightweight **Bloom Filter / Redis Set** of already-swiped \`target_user_id\`s per user so previously seen profiles are filtered out in \`O(1)\`.

#### 4. High-Throughput Swipe & Matcher Pipeline
- Right-swipes are published asynchronously to **Kafka** and persisted in a write-heavy store (**Cassandra / DynamoDB**) keyed by \`(swiper_id, target_id)\`.
- When Alice swipes right on Bob, the **Matcher Service** checks if \`(Bob, Alice)\` already exists in the Likes store:
  - **If YES**: Emit a \`MatchCreated\` event → create a Chat Room, notify both users via Push Notifications / WebSocket!
  - **If NO**: Store \`(Alice, Bob)\` with a TTL (e.g., 30–90 days) and move on.`,
    takeaways: [
      'Separate heavy media (S3 + CDN) from structured profile metadata and swipe graphs (Cassandra / Geo-sharded DB).',
      'Use Geohashing / S2 Cells + Geo-Sharding so proximity queries scan only local geographic cells instead of the global user table.',
      'Decouple swipe ingestion via Kafka + Cassandra, and use persistent WebSocket/XMPP connections for matched real-time chat.'
    ],
    selfCheck: [
      'Why does Tinder use a Geo-Sharded database instead of sharding solely by user_id for recommendations?',
      'What happens if a user travels from Mumbai to London — how should the Geo-Index update their cell?'
    ]
  },
  {
    id: 'sd-gs-netflix-onboarding',
    title: 'Project 18: Design Netflix Video Processing & Content Onboarding Pipeline',
    difficulty: 'Advanced',
    estimatedMinutes: 50,
    category: 'Case Study',
    description: `### Problem Overview (How Netflix Prepares a New Movie for 250M+ Global Viewers)
When a studio uploads a single **2-hour raw 4K master movie (several Terabytes)** to Netflix, it must play smoothly on everything from a 4K Smart TV on fiber broadband to a budget Android phone on shaky 3G mobile data — with **zero buffering**.

---

### Step 1: The \`F × R\` Transcoding Explosion
Users stream on wildly different devices and networks:
- **\`F\` Formats / Codecs**: MP4 (H.264), WebM (VP9), AV1, HEVC (H.265) for iOS, Android, Chrome, Safari, Smart TVs.
- **\`R\` Resolutions & Bitrates**: 240p, 480p, 720p, 1080p, 4K HDR.
- Encoding a single 2-hour raw file sequentially into **\`F × R\`** combinations (e.g., 30–50 output variants) on one machine would take **days**!

---

### Step 2: Parallel Scene-Based Chunking (MapReduce-Style DAG)
Gaurav Sen breaks down Netflix's genius parallel pipeline:
1. **Master Upload to S3**: Studio uploads raw master video + audio tracks + subtitles to raw Object Storage.
2. **Hard Scene Chunking**: A splitter analyzes scene boundaries and chops the 2-hour movie into ~**40 independent 3-minute chunks** (and further into **4-second streaming segments** for **Adaptive Bitrate Streaming — HLS / MPEG-DASH**).
3. **Parallel Transcoding Workers**: A distributed job orchestrator fans out every \`(chunk × format × resolution)\` task to hundreds of cloud worker nodes simultaneously!
   - Instead of 24 hours on 1 machine, the entire movie finishes encoding in **minutes**.
   - If 1 worker crashes on Chunk #17, **only Chunk #17** retries — not the entire 2-hour movie!
4. **Quality Inspection & Packaging**: Verify checksums, audio sync, and manifest playlists (\`.m3u8\` / \`.mpd\`), then store encoded segments in **Amazon S3**.

---

### Step 3: Global Delivery via Open Connect (ISP Edge Boxes)
- Streaming terabits/sec directly from AWS data centers across the public internet is slow and hugely expensive.
- Netflix builds **Open Connect Appliances (OCAs)** — custom high-storage cache servers placed **directly inside local ISPs** (Airtel, Jio, Comcast, BT) around the world!
- **Overnight Pre-Positioning**: During off-peak hours (2 AM – 5 AM), Netflix pushes predicted regional hit movies to local ISP Open Connect boxes.
- **Result**: **90%+ of Netflix video traffic** never leaves your local ISP's network — giving instant start times and near-zero buffering!

### Adaptive Bitrate Playback (Client Intelligence)
Because each movie is sliced into **4-second chunks** across resolutions, if your train enters a tunnel and bandwidth drops, the player seamlessly requests the *next* 4-second chunk at \`480p\` instead of stalling, then jumps right back to \`1080p\` when signal returns.`,
    takeaways: [
      'Chunking a 2-hour movie along scene boundaries turns a multi-day F × R transcoding bottleneck into a fault-tolerant parallel DAG completing in minutes.',
      '4-second encoded segments power Adaptive Bitrate Streaming (HLS/DASH), letting clients switch quality mid-movie without buffering.',
      'Netflix Open Connect places ISP-local cache boxes globally and pre-loads popular content overnight, serving 90%+ of video bytes locally.'
    ],
    selfCheck: [
      'Why does chunking a video before transcoding drastically improve both encoding speed AND fault tolerance?',
      'Why does Netflix separate its Control Plane (AWS microservices: login, search, recommendations) from its Data Plane (Open Connect CDN)?'
    ]
  },
  {
    id: 'sd-gs-bookmyshow',
    title: 'Project 19: Design BookMyShow / Ticketmaster (High-Concurrency Seat Locking)',
    difficulty: 'Advanced',
    estimatedMinutes: 55,
    category: 'Case Study',
    description: `### Problem Overview
Design an online movie/concert ticket booking platform like **BookMyShow** or **Ticketmaster** where **500,000 fans** try to book **10,000 stadium seats** the exact second ticket sales open.

#### Core Challenge
- **Reads are massive, Writes must be 100% consistent**: Selling the exact same seat \`A-12\` to two people (**double booking**) is an unacceptable failure!
- **Temporary Seat Hold**: When User A selects seat \`A-12\` and heads to the payment gateway, that seat must be **held exclusively for 5–10 minutes** so nobody else buys it while User A enters their OTP — and automatically released if payment fails or times out.

---

### High-Level Architecture
1. **Browse Flow (Read-Heavy — Eventual Consistency OK)**:
   - Movies, theaters, venues, and showtimes are served via **CDN + Redis + Elasticsearch** (for city/movie/date search).
2. **Seat Selection & Hold Flow (Strict Consistency Required)**:
   - Backed by a **Relational ACID Database (PostgreSQL / MySQL)** sharded by \`show_id\` so every seat for a given show lives on the exact same shard!
3. **Waiting Room (Virtual Queue) for Mega-Concerts**:
   - When Taylor Swift or Coldplay tickets drop, put an **edge Waiting Room / Token Queue** in front of the booking service so only \`N\` users per second enter the seat map, preventing DB meltdown.

---

### How to Prevent Double-Booking (3 Concurrency Strategies)

| Strategy | How It Works | Trade-Off |
|---|---|---|
| **1. Pessimistic DB Lock (\`SELECT ... FOR UPDATE\`)** | Lock the seat row inside an ACID transaction while marking \`status = 'HELD'\`. | Simple & rock-solid, but holding a DB transaction open during 5-min user payment is a disaster! (Only hold the lock for milliseconds to flip status!) |
| **2. Optimistic Concurrency Control (Version Column)** | \`UPDATE seats SET status='HELD', version=version+1 WHERE seat_id=12 AND status='AVAILABLE' AND version=3\`. | Zero long locks; if 2 users race, 1 gets \`rows_affected = 1\` (wins) and the other gets \`0\` (told seat is taken). |
| **3. Redis Distributed Lock with TTL (Recommended Fast Path)** | \`SET lock:show99:seatA12 userA NX EX 600\` — atomic set-if-not-exists with automatic 10-minute expiry! | Sub-millisecond contention filter; automatically releases unpaid holds on TTL expiry with zero cron cleanup lag. |

---

### Complete Safe Booking State Machine
\`\`\`
AVAILABLE ──(User selects seat + Redis TTL / Optimistic DB Hold)──► HELD (expires_at = now + 10m)
   ▲                                                                     │
   │                                            ┌────────────────────────┴───────────────────────┐
   └──(Payment failed / 10m TTL expired)────────┘                                                ▼
                                                                                     (Payment Webhook OK)
                                                                                                 │
                                                                                                 ▼
                                                                                              BOOKED
\`\`\`
- Always verify the **Payment Gateway Webhook** with an **Idempotency Key** and confirm the hold has not expired before flipping the seat to \`BOOKED\`.`,
    takeaways: [
      'Never hold an open SQL transaction while waiting for a user to finish a 5-minute credit card payment — transition the seat row to HELD with an expiry timestamp in milliseconds.',
      'Combine Redis atomic SET NX EX (fast distributed hold with automatic TTL release) with PostgreSQL ACID + Optimistic Versioning as the durable source of truth.',
      'Use a Virtual Waiting Room queue during mega-concert flash sales to protect the booking database from Thundering Herd collapse.'
    ],
    selfCheck: [
      'What happens if User A\'s 10-minute seat hold expires at 12:10:00, User B books seat A-12 at 12:10:02, and User A\'s delayed payment webhook arrives at 12:10:05?',
      'Why should you shard the Bookings/Seats database by show_id rather than by user_id?'
    ]
  }
];
