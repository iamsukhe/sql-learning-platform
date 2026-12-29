import type { SdChapter, SdLesson } from './systemDesign';

/**
 * Additional beginner-friendly System Design lessons & Real-World Tech Deep Dives
 * inspired by samirpaulb.github.io/posts/system-design/ — written in simple language with everyday examples.
 */

export const extraCh4Lessons: SdLesson[] = [
  {
    id: 'sd-scale-perf-latency-avail',
    title: 'Performance vs. Scalability, Latency vs. Throughput & Availability Nines',
    difficulty: 'Beginner',
    estimatedMinutes: 35,
    category: 'Concept',
    description: `### 1. Performance vs. Scalability (Simple Analogy)
Think of a coffee shop:
- **Performance problem**: Even with **1 customer** in line, making a single coffee takes 10 minutes (your code or SQL query is slow!).
- **Scalability problem**: Serving **1 customer** takes 30 seconds, but when **100 customers** walk in at once, wait time jumps to 40 minutes (the system cannot handle growing load!).

---

### 2. Latency vs. Throughput
- **Latency**: How long **one single request** takes (e.g., \`40 ms\`). Like how fast **one car** drives down a highway.
- **Throughput**: How many **requests per second (RPS)** the system completes overall (e.g., \`10,000 req/sec\`). Like how many **cars per minute** pass through a 6-lane toll booth.
- **Goal**: Keep **latency low** while pushing **throughput high**.

---

### 3. Key Latency Numbers Every Engineer Should Know
| Operation | Approx. Time | Simple Comparison |
|---|---|---|
| L1 CPU Cache | \`0.5 ns\` | Blink of an eye |
| Main Memory (RAM) | \`100 ns\` | 200× slower than L1 |
| Redis (same datacenter) | \`0.5–1 ms\` | Fast local phone call |
| SSD Random Read | \`0.1–1 ms\` | Flipping a page in a book |
| Spinning HDD Disk Seek | \`10 ms\` | Walking across a library |
| Cross-Continent Round Trip (US ↔ Europe) | \`150 ms\` | International flight |

---

### 4. Availability & "The Nines"
Availability = \`Uptime / (Uptime + Downtime)\`.

| Availability | Allowed Downtime / Year | Typical System |
|---|---|---|
| **99% (Two 9s)** | ~3.65 days | Internal admin tools |
| **99.9% (Three 9s)** | ~8.77 hours | Standard web apps & startups |
| **99.99% (Four 9s)** | ~52.6 minutes | E-commerce, SaaS APIs |
| **99.999% (Five 9s)** | ~5.26 minutes | Payments, hospitals, telecom |

*Remember*: If Service A (99%) depends on Service B (99%) in **series**, combined availability drops to \`0.99 × 0.99 = 98.01%\`! Running redundant replicas in **parallel** boosts availability to \`1 - (0.01 × 0.01) = 99.99%\`!`,
    takeaways: [
      'Slow for 1 user = Performance issue; fast for 1 user but slow for 10,000 = Scalability issue.',
      'RAM/Redis is orders of magnitude faster than disk and cross-region network calls—avoid unnecessary round trips.',
      'Redundancy in parallel increases availability ("more 9s"), while chaining services in series lowers it.'
    ],
    selfCheck: [
      'If your API has 99.9% uptime SLA, roughly how many hours of downtime per year is allowed?',
      'Why does adding a 2nd parallel server improve availability while chaining 3 required microservices reduces it?'
    ]
  },
  {
    id: 'sd-scale-zero-to-millions',
    title: 'Scaling from Zero to Millions of Users (Step-by-Step Story)',
    difficulty: 'Beginner',
    estimatedMinutes: 40,
    category: 'Architecture',
    description: `### How Real Apps Evolve as Users Grow
Nobody builds Google's architecture on Day 1. Here is the exact **5-stage scaling ladder** almost every successful startup follows:

\`\`\`sd-zero-to-millions
\`\`\`

---

### Stage-by-Stage Breakdown
1. **Stage 1 (1 – 1,000 Users): Single Server**
   - Web app, database, and cache all live on one small server. Simple, cheap, easy to deploy.
2. **Stage 2 (1K – 50K Users): Separate DB + Load Balancer**
   - Move the database onto its own dedicated server so web traffic and DB queries don't fight for CPU/RAM.
   - Add a **Load Balancer** + a 2nd web server so a single crash doesn't take your site offline.
3. **Stage 3 (50K – 500K Users): Cache + CDN + Read Replicas**
   - Add **Redis** in front of the DB for hot reads (cuts DB load by 80%+).
   - Move images/JS/videos to **S3/Blob + CDN** so users load media from nearby edge servers.
   - Add **DB Read Replicas** to handle heavy \`SELECT\` traffic.
4. **Stage 4 (500K – 5M Users): Stateless Web Tier + Message Queues**
   - Move user sessions into **Redis** so any web server can serve any user (enables Auto-Scaling).
   - Offload slow tasks (emails, notifications, video resizing) to **Kafka / RabbitMQ** workers.
5. **Stage 5 (5M+ Global Users): Multi-Region + Sharding + Microservices**
   - Deploy across multiple geographic regions with **GeoDNS**.
   - **Shard** huge database tables once a single primary can't keep up with writes.
   - Split hot domains into independent **Microservices** with centralized logging & metrics.`,
    takeaways: [
      'Scale step-by-step based on real bottlenecks—never over-engineer Stage 5 on Day 1.',
      'Caching (Redis), CDN, and Read Replicas solve 90% of read bottlenecks before you ever need sharding.',
      'Moving sessions out of app server RAM is the key unlock for effortless horizontal autoscaling.'
    ],
    selfCheck: [
      'At what stage should you introduce Redis & Read Replicas vs. Database Sharding?',
      'Why must you move sessions out of local server memory before adding auto-scaling web servers?'
    ]
  }
];

export const extraCh7Lessons: SdLesson[] = [
  {
    id: 'sd-shard-consistent-hashing',
    title: 'Consistent Hashing Explained Simply (Hash Ring & Virtual Nodes)',
    difficulty: 'Intermediate',
    estimatedMinutes: 40,
    category: 'Architecture',
    description: `### The Problem with Simple Modulo Hashing (\`hash(key) % N\`)
Imagine you have **4 cache servers** (\`N = 4\`) and store each user on \`hash(user_id) % 4\`.
- Now **Server 4 crashes** (so \`N\` becomes \`3\`).
- Suddenly \`hash(user_id) % 3\` produces a **different server for almost ~75% of all users**!
- Every single cache lookup misses at once, hammering your database into an outage!

---

### How Consistent Hashing Solves It
\`\`\`sd-consistent-hashing
\`\`\`

Imagine a circular clock face numbered \`0\` to \`2³² - 1\`:
1. Hash each **server** onto a spot on the ring (\`S1\`, \`S2\`, \`S3\`).
2. Hash each **data key** onto the same ring.
3. To find which server owns a key, simply **walk clockwise** until you hit the first server!

#### What Happens When a Server Is Added or Removed?
- If \`S2\` crashes, ONLY the keys between \`S1\` and \`S2\` move clockwise to \`S3\`.
- All other keys (\`S1\` and \`S3\`'s original keys) stay **100% untouched**! On average only \`1 / N\` keys move.

---

### Virtual Nodes (Fixing Uneven Slices)
With only 3 physical servers on a ring, one server could randomly end up owning 60% of the ring!
- **Solution**: Give each physical server **100–200 Virtual Nodes** (\`S1#1, S1#2, ... S1#150\`) scattered randomly around the ring.
- Now data spreads almost perfectly evenly, AND a beefier server can simply be assigned 2× as many virtual nodes!`,
    takeaways: [
      'Simple hash(key) % N remaps almost every key whenever you add or remove a node.',
      'Consistent Hashing maps servers and keys onto a circular ring and walks clockwise—moving only ~1/N keys on resize.',
      'Virtual Nodes smooth out uneven ring partitions and make weighted hardware distribution easy.'
    ],
    selfCheck: [
      'If you have 10 cache nodes using Consistent Hashing and 1 node goes down, roughly what percentage of keys need to move?',
      'Why do production systems like DynamoDB and Cassandra assign hundreds of Virtual Nodes per physical server?'
    ]
  }
];

export const extraCh9Lessons: SdLesson[] = [
  {
    id: 'sd-dist-unique-id',
    title: 'Unique ID Generation in Distributed Systems (Twitter Snowflake & UUID)',
    difficulty: 'Intermediate',
    estimatedMinutes: 35,
    category: 'Architecture',
    description: `### Why \`AUTO_INCREMENT\` Breaks at Scale
On one database server, \`1, 2, 3, 4...\` works great. Across 10 sharded databases or multiple datacenters, a single counter becomes a bottleneck and a single point of failure!

---

### Comparing 4 Distributed ID Approaches
| Approach | Sortable by Time? | Fits in 64-bit INT? | Zero Coordination? | Trade-off |
|---|---|---|---|---|
| **UUID v4** (128-bit random) | No | No (128-bit) | Yes | Randomness fragments B+ Tree indexes! |
| **UUID v7 / ULID** | Yes | No (128-bit) | Yes | Time-sortable & clean, slightly larger than 64-bit |
| **Multi-Master Offset** (DB1: odd, DB2: even) | Roughly | Yes | Yes | Hard to add/remove DB nodes cleanly |
| **Twitter Snowflake (64-bit)** | **Yes!** | **Yes (8 bytes!)** | **Yes!** | Needs clock sync (NTP) |

---

### Twitter Snowflake 64-Bit Layout (Simple Breakdown)
Every 64-bit integer ID packs 4 fields together:
\`\`\`text
[ 1 bit: 0 ] [ 41 bits: Timestamp (ms) ] [ 10 bits: Machine/DC ID ] [ 12 bits: Sequence (0–4095) ]
\`\`\`
- **41-bit Timestamp**: Works for **~69 years** of milliseconds!
- **10-bit Machine ID**: Up to **1,024 servers** generating IDs independently with zero network calls!
- **12-bit Sequence**: Up to **4,096 unique IDs per millisecond per server** = **4+ million IDs/sec per server**!
- Because the timestamp is in the highest bits, Snowflake IDs naturally sort chronologically—making B+ Tree database inserts blazing fast!`,
    takeaways: [
      'Avoid random UUID v4 as primary keys on huge SQL tables—random inserts fragment B+ Tree pages and hurt performance.',
      'Twitter Snowflake packs Timestamp + Machine ID + Sequence into a compact 64-bit time-sortable integer with zero DB coordination.',
      'If you don\'t want to manage machine IDs, UUIDv7 gives you time-sorted B+ Tree-friendly IDs out of the box.'
    ],
    selfCheck: [
      'Why do random UUID v4 primary keys slow down PostgreSQL/MySQL inserts at millions of rows compared to Snowflake or UUIDv7?',
      'What happens in Snowflake if a server\'s system clock jumps backward via NTP?'
    ]
  },
  {
    id: 'sd-dist-cqrs-eventsourcing',
    title: 'CQRS & Event Sourcing (Simple Banking Example)',
    difficulty: 'Intermediate',
    estimatedMinutes: 40,
    category: 'Architecture',
    description: `### 1. CQRS (Command Query Responsibility Segregation)
Normally, one database model handles both **Writes (Commands)** and **Reads (Queries)**.
With **CQRS**, you separate them:
- **Write Model (Command Side)**: Normalized PostgreSQL database focused on strict rules & ACID writes (\`CreateOrder\`, \`DeductBalance\`).
- **Read Model (Query Side)**: Denormalized fast views (Elasticsearch for search, Redis for dashboards, Read Replicas for feeds) updated asynchronously via events.

**Everyday Example**: An e-commerce site writes orders into a strict normalized PostgreSQL schema, while shoppers search products through an ultra-fast Elasticsearch read index!

---

### 2. Event Sourcing (Bank Passbook Analogy)
Instead of overwriting the current state (\`UPDATE account SET balance = 700\`), **Event Sourcing** stores the **immutable sequence of events** that led to that state:
1. \`AccountOpened(+$1000)\`
2. \`MoneyWithdrawn(-$200)\`
3. \`MoneyWithdrawn(-$100)\`
→ Current balance = \`$700\` (computed by replaying events, accelerated via periodic **Snapshots**!).

#### Why Engineers Love It (and When to Avoid It)
- **Pros**: Built-in 100% audit trail, time-travel debugging ("what was the balance last Tuesday?"), easy to build new read projections by replaying history.
- **Cons**: Higher complexity, eventual consistency between write & read models, schema versioning for old events—don't use it for simple CRUD apps!`,
    takeaways: [
      'CQRS splits write optimization (strict normalized ACID) from read optimization (denormalized Elasticsearch/Redis/replicas).',
      'Event Sourcing stores immutable facts (like a bank passbook) rather than overwriting current state.',
      'Use CQRS + Event Sourcing for audit-heavy or high-read-skew domains (banking, order tracking), not basic CRUD apps.'
    ],
    selfCheck: [
      'How do Snapshots keep Event Sourcing fast when an account has 100,000 historical events?',
      'Why does pairing CQRS with asynchronous events introduce eventual consistency on the read side?'
    ]
  },
  {
    id: 'sd-dist-consensus-stream',
    title: 'Consensus (Raft/Paxos), Batch vs. Stream & Time-Series DBs',
    difficulty: 'Advanced',
    estimatedMinutes: 45,
    category: 'Architecture',
    description: `### 1. Distributed Consensus (Raft & Paxos — Simple Idea)
When 5 database nodes need to agree on **"Who is the Leader?"** or **"What is the next log entry?"** even if 1 or 2 nodes crash:
- **Raft** (used by **etcd / Kubernetes / CockroachDB**) works via **Majority Voting (Quorum)**:
  1. One node is elected **Leader** if it receives votes from \`> N/2\` nodes (e.g., 3 out of 5).
  2. All writes go to the Leader, which replicates the log to Followers; once a majority confirms, the entry is **committed**.
  3. If the Leader stops sending **Heartbeats**, followers hold a quick election for a new Leader.
- *Rule of thumb*: Always deploy an **odd number** of consensus nodes (3 or 5) so ties cannot happen!

---

### 2. Batch Processing vs. Stream Processing
| Mode | How It Works | Latency | Tools | Example |
|---|---|---|---|---|
| **Batch** | Processes huge stored datasets on a schedule | Minutes to hours | Apache Spark, Hadoop | Nightly payroll, monthly billing, daily sales reports |
| **Stream** | Processes each event in real time as it arrives | Milliseconds to seconds | Apache Flink, Kafka Streams | Credit-card fraud detection, live Uber surge pricing |

---

### 3. Time-Series Databases (TSDB)
Optimized for **timestamped append-only metrics** (CPU usage every second, stock prices, IoT sensors):
- Examples: **Prometheus, InfluxDB, TimescaleDB**.
- Uses **delta-of-delta compression** (shrinking storage by 10×!) and automatic **downsampling / retention policies** (keep 1-second resolution for 7 days, 1-hour averages for 2 years).`,
    takeaways: [
      'Raft achieves fault-tolerant leader election and replication using majority quorums—always run 3 or 5 nodes (never 2 or 4).',
      'Use Batch Processing (Spark) for large scheduled historical jobs and Stream Processing (Flink/Kafka Streams) for instant fraud/live alerts.',
      'Time-Series Databases (Prometheus, TimescaleDB) compress and downsample high-frequency metrics far better than regular SQL tables.'
    ],
    selfCheck: [
      'Why does a 5-node Raft cluster tolerate 2 failures, while a 4-node cluster only tolerates 1 failure?',
      'Would you use Batch or Stream processing for real-time credit card fraud blocking vs. generating monthly bank statements?'
    ]
  }
];

export const extraCh10Lessons: SdLesson[] = [
  {
    id: 'sd-ms-service-mesh',
    title: 'Service Mesh (Istio & Envoy Sidecar Proxy)',
    difficulty: 'Intermediate',
    estimatedMinutes: 35,
    category: 'Architecture',
    description: `### What Problem Does a Service Mesh Solve?
Imagine you have 40 microservices written in Node.js, Python, Go, and Java. Every single service needs:
- Mutual TLS (**mTLS**) encryption between services
- Retries, timeouts, and **Circuit Breakers**
- Distributed tracing headers & metrics
- Canary traffic splitting (send 5% of traffic to v2)

Writing and updating that networking code in 4 different languages across 40 repos is a nightmare!

---

### The Sidecar Proxy Pattern (Simple Analogy)
Think of a **Service Mesh** (like **Istio + Envoy** or **Linkerd**) as giving every microservice its own personal **Bodyguard / Mailroom (Sidecar Container)** running right next to it inside the same Kubernetes Pod:
- **Data Plane (Envoy Sidecars)**: Intercepts all inbound/outbound network traffic transparently—handling mTLS encryption, retries, load balancing, circuit breaking, and Prometheus metrics automatically!
- **Control Plane (Istiod)**: Central dashboard where engineers push routing, security, and canary rules to all sidecars simultaneously—with **zero application code changes**.

### When to Use It
Only adopt a Service Mesh when you run **many microservices** (e.g., 15+ services or multiple languages). For 3–5 services, the extra memory/latency overhead isn't worth it yet.`,
    takeaways: [
      'A Service Mesh offloads mTLS, retries, circuit breakers, tracing, and canary routing into transparent Sidecar Proxies (Envoy).',
      'Separates the Data Plane (sidecars moving traffic) from the Control Plane (centralized policy management).',
      'Skip Service Mesh for small architectures—it shines once you manage dozens of polyglot microservices.'
    ],
    selfCheck: [
      'What is the difference between an API Gateway (North–South traffic) and a Service Mesh (East–West traffic)?',
      'Why does the Sidecar pattern let a Python service and a Go service share identical circuit-breaking and mTLS behavior?'
    ]
  }
];

export const extraCh12CaseStudies: SdLesson[] = [
  {
    id: 'sd-cs-kv-store',
    title: 'Project 9: Design a Distributed Key-Value Store (DynamoDB / Cassandra)',
    difficulty: 'Advanced',
    estimatedMinutes: 75,
    category: 'Case Study',
    description: `### 1. Simple Goal
Build a planet-scale \`put(key, value)\` and \`get(key)\` store that stays ultra-fast, scales horizontally to petabytes, and never goes down when servers crash.

---

### 2. Core Building Blocks (How DynamoDB & Cassandra Actually Work)
1. **Data Partitioning**: Use **Consistent Hashing + Virtual Nodes** to spread keys evenly across servers.
2. **Replication**: Replicate every key clockwise onto the next \`N\` physical nodes (typically \`N = 3\`) across different racks/AZs.
3. **Tunable Consistency (Quorum)**:
   - \`W\` = write acks required • \`R\` = read responses required.
   - If **\`W + R > N\`** (e.g., \`N=3, W=2, R=2\`), you guarantee **Strong Consistency** because reads always overlap with the newest write!
   - Set \`W=1, R=1\` for blazing speed + eventual consistency.
4. **Conflict Resolution**: Track causality using **Vector Clocks** (or Last-Write-Wins timestamps).
5. **Failure Handling**:
   - **Gossip Protocol**: Nodes periodically share heartbeat lists peer-to-peer to detect dead nodes without a central master.
   - **Hinted Handoff**: If Node B is briefly down, Node C holds writes temporarily and hands them back when B recovers.
   - **Merkle Trees (Anti-Entropy)**: Hash trees compare huge replicas in milliseconds to sync only differing chunks!
6. **Storage Engine**: **Write-Ahead Log (WAL) + In-Memory MemTable + Immutable Disk SSTables (LSM-Tree)** for super-fast sequential writes.`,
    takeaways: [
      'A Dynamo-style KV store combines Consistent Hashing, Quorum (W + R > N), Gossip failure detection, and LSM-Tree storage.',
      'Adjusting W and R lets you tune between Strong Consistency (W=2, R=2) and ultra-fast Eventual Consistency (W=1, R=1).',
      'Hinted Handoff handles short outages while Merkle Trees efficiently repair long-term replica drift.'
    ],
    selfCheck: [
      'With N=3 replicas, what values of W and R give fast writes while still guaranteeing strong read consistency?',
      'How does a Merkle Tree help two servers with 10 million keys quickly find the 3 keys that are out of sync?'
    ]
  },
  {
    id: 'sd-cs-object-storage',
    title: 'Project 10: Design an Object Storage System (Amazon S3 / Azure Blob)',
    difficulty: 'Advanced',
    estimatedMinutes: 65,
    category: 'Case Study',
    description: `### 1. What Makes Object Storage Different?
Unlike a regular file system (folders on one disk) or SQL tables, **Object Storage** stores immutable binary blobs (images, videos, backups, logs) inside **Buckets** accessed via simple HTTP APIs (\`PUT /bucket/key\`, \`GET /bucket/key\`), designed for **99.999999999% (11 nines) durability**!

---

### 2. Clean Architecture
- **API & Auth Layer**: Validates IAM permissions, issues **Pre-Signed URLs** so browsers upload/download directly without proxying gigabytes through app servers.
- **Metadata Service (Sharded SQL/NoSQL)**: Maps \`(bucket, object_key) → object_id, size, version, checksum, data_node_locations\`.
- **Data Store Cluster**: Splits large files via **Multipart Upload** (e.g., 5 MB chunks) and appends them into large immutable read-only volumes on storage nodes (like a giant log).
- **Durability — Replication vs. Erasure Coding**:
  - **3× Replication**: Store 3 full copies (200% storage overhead, fastest reads—great for hot data).
  - **Erasure Coding (e.g., Reed-Solomon 8+4)**: Split file into 8 data chunks + 4 parity chunks across 12 disks. Any 4 disks can die simultaneously with zero data loss, at only **50% overhead** instead of 200%!`,
    takeaways: [
      'Separate Metadata (bucket/key mapping) from Data Storage (immutable chunk volumes) so both scale independently.',
      'Use Multipart Uploads + Pre-Signed URLs for reliable multi-gigabyte uploads directly from clients.',
      'Erasure Coding delivers 11-nines durability at a fraction of the disk cost of 3× full replication.'
    ],
    selfCheck: [
      'Why does Reed-Solomon (8+4) Erasure Coding save huge money over 3× replication at exabyte scale?',
      'How do Pre-Signed URLs prevent large file uploads from bottlenecking your backend API servers?'
    ]
  },
  {
    id: 'sd-cs-autocomplete',
    title: 'Project 11: Design Search Autocomplete / Typeahead (Google Search)',
    difficulty: 'Intermediate',
    estimatedMinutes: 55,
    category: 'Case Study',
    description: `### 1. Requirements & User Experience
As a user types \`"sys"\`, return the **Top 5** most popular matching queries (\`"system design"\`, \`"system design interview"\`, ...) in **< 100 ms**!

---

### 2. The Core Data Structure: Cached Prefix Trie
- A **Trie (Prefix Tree)** stores words character by character (\`s → y → s → ...\`).
- **Naive Trie Problem**: Traversing the entire subtree under \`"s"\` to find the top 5 queries scans millions of nodes (too slow!).
- **Optimization**: **Pre-store the Top 5 queries directly at EVERY Trie node!**
  - Now finding suggestions for \`"sys"\` takes just **3 pointer hops = $O(\text{prefix length})$ = < 1 ms**!

---

### 3. Production Scaling Tricks
- **Client-Side Debouncing**: Wait \`150–200 ms\` after the last keystroke before calling the API, and cache recent prefixes right in the browser!
- **Async Trie Rebuilds (Never Mutate Live Trie on Every Search)**:
  - Log search queries to Kafka → aggregate weekly/hourly frequencies via Spark/MapReduce → build a fresh Trie snapshot offline → swap it into distributed Trie Cache servers (Redis/RAM)!
- **Sharding the Trie**: Shard by prefix ranges (balanced by traffic—e.g., \`a–c\`, \`d–g\`, \`s\` gets its own shard because \`s\` has huge traffic!).`,
    takeaways: [
      'Storing the Top-K results directly on each Trie node turns autocomplete lookup into instant O(prefix_length) time.',
      'Debounce keystrokes on the frontend and cache popular prefixes in browser + CDN/Redis.',
      'Rebuild the Trie asynchronously from aggregated search logs instead of updating it live on every query.'
    ],
    selfCheck: [
      'Why shouldn\'t you update Trie frequency counts synchronously on every single Google search?',
      'If you shard a Trie alphabetically by first letter (26 shards), why will some shards become hotspots?'
    ]
  },
  {
    id: 'sd-cs-notification',
    title: 'Project 12: Design a Scalable Notification System (Push, SMS & Email)',
    difficulty: 'Intermediate',
    estimatedMinutes: 55,
    category: 'Case Study',
    description: `### 1. Multi-Channel Delivery Architecture
Modern apps send millions of **iOS Push (APNs)**, **Android Push (FCM)**, **SMS (Twilio)**, and **Email (SES/SendGrid)** alerts daily—from urgent OTP codes to promotional digests.

---

### 2. Clean Pipeline Design
1. **Notification API**: Validates request, checks **User Preferences & Quiet Hours** (e.g., user opted out of promo emails), renders content via a **Template Engine**.
2. **Channel & Priority Message Queues (Kafka / RabbitMQ)**:
   - Separate queues per channel (\`sms-queue\`, \`email-queue\`, \`push-queue\`) so a slow Email provider NEVER delays urgent OTP SMS messages!
   - Separate **High-Priority (OTP / Fraud Alerts)** from **Low-Priority (Marketing)** queues!
3. **Channel Workers + Third-Party Providers**: Pull from queues, call APNs/FCM/Twilio/SES, and log delivery status (\`SENT / FAILED / DELIVERED\`).

---

### 3. Essential Reliability Safeguards
- **Deduplication**: Track \`notification_id\` in Redis/DB so retries never send the same OTP or promo twice.
- **Per-User Rate Limiting**: Cap marketing notifications (e.g., max 3/day) so users don't uninstall your app!
- **Retries + Exponential Backoff + DLQ**: If Twilio returns 503, retry with backoff or fail over to a secondary SMS provider!`,
    takeaways: [
      'Isolate queues by Channel (SMS/Email/Push) AND Priority (OTP vs. Marketing) so slow providers never block critical alerts.',
      'Check user preferences, rate limits, and deduplication IDs before dispatching.',
      'Use multi-provider failover + Dead-Letter Queues + delivery tracking for reliable alerting.'
    ],
    selfCheck: [
      'Why should OTP SMS messages and weekly marketing newsletters NEVER share the same FIFO queue?',
      'How do you prevent a retried worker job from sending duplicate push notifications to a user?'
    ]
  },
  {
    id: 'sd-cs-web-crawler',
    title: 'Project 13: Design a Web Crawler (Googlebot)',
    difficulty: 'Intermediate',
    estimatedMinutes: 60,
    category: 'Case Study',
    description: `### 1. How a Web Crawler Works
Starting from a list of **Seed URLs**, continuously download web pages, parse links, store content for search indexing, and crawl newly discovered URLs—scaling to **billions of pages/month**.

---

### 2. Core Architecture Components
1. **URL Frontier (Politeness + Priority Queue)**:
   - **Priority**: Crawl fresh news & popular sites more often than static blogs.
   - **Politeness**: Group queues **by hostname** (\`example.com\`) so you never accidentally DDoS a website by hitting it 100 times/second! Always obey **\`robots.txt\`** and \`Crawl-Delay\`.
2. **HTML Downloader + Local DNS Cache**: DNS lookups can become a huge bottleneck—maintain a fast local DNS cache inside crawler workers.
3. **Content Deduplication**: ~30% of the web is duplicate/near-duplicate pages! Hash page content (MD5 for exact match, **SimHash** for near-duplicates) before storing.
4. **URL Seen Filter**: Use a **Bloom Filter** (compact in RAM) backed by disk to check if a URL was already crawled without keeping billions of strings in memory.
5. **Spider Traps**: Guard against infinite calendar URLs (\`/calendar/2099/01/01/...\`) by capping max URL length and crawl depth per domain!`,
    takeaways: [
      'A good URL Frontier separates Priority (important pages first) from Politeness (one queue per host, honoring robots.txt).',
      'Use Bloom Filters to avoid re-crawling billions of seen URLs and SimHash to skip duplicate page content.',
      'Protect crawlers from infinite spider traps with max depth, max URL length, and domain blacklists.'
    ],
    selfCheck: [
      'What happens if a multi-threaded crawler pulls 50 URLs from the same small website simultaneously without per-host politeness queues?',
      'Why is a Bloom Filter ideal for tracking billions of already-visited URLs?'
    ]
  },
  {
    id: 'sd-cs-google-docs',
    title: 'Project 14: Design a Collaborative Document Editor (Google Docs)',
    difficulty: 'Advanced',
    estimatedMinutes: 70,
    category: 'Case Study',
    description: `### 1. The Core Challenge: Concurrent Edits
Imagine Alice and Bob both open the sentence \`"CAT"\`:
- Alice inserts \`"S"\` at index 3 → \`"CATS"\`.
- At the exact same millisecond, Bob deletes \`"C"\` at index 0 → \`"AT"\`.
- Both users MUST converge to the exact same final document \`"ATS"\`—not corrupted text!

---

### 2. Two Industry Algorithms for Conflict-Free Sync
1. **Operational Transformation (OT)** *(Used by Google Docs)*:
   - A central server assigns a strict sequence order to operations and transforms incoming indices (e.g., since Bob deleted index 0, Alice's insert at index 3 shifts to index 2 → \`"ATS"\`).
   - Fast & compact, requires a central authority server.
2. **CRDT (Conflict-free Replicated Data Types)** *(Used by Figma, Notion, modern offline-first apps)*:
   - Every character gets a globally unique fractional/ordered ID (not a shifting array index!).
   - Edits can arrive in **any order**—even after hours offline—and mathematically merge to the identical result with **no central lock**!

---

### 3. Scaling Collaboration Servers
- Clients connect over **WebSockets**; route all editors of \`doc_id = 123\` to the **same Collaboration Server** (via Consistent Hashing) to keep sync latency < 50 ms.
- Store document edits as an append-only **Operation Log** + periodic **Snapshots** in Object Storage so opening a 1-year-old doc doesn't replay 500,000 keystrokes!`,
    takeaways: [
      'OT transforms operation positions through a central server (Google Docs); CRDTs assign unique element IDs so offline/concurrent edits merge automatically (Figma/Notion).',
      'Pin all active collaborators of the same document to the same WebSocket server via Consistent Hashing.',
      'Combine an append-only Operation Log with periodic Snapshots for fast document loading and full version history.'
    ],
    selfCheck: [
      'Why does naive "send the whole document text on every keystroke" fail for collaborative editing?',
      'When would you pick CRDTs over Operational Transformation (OT)?'
    ]
  },
  {
    id: 'sd-cs-food-delivery',
    title: 'Project 15: Design an Online Food Delivery System (Uber Eats / DoorDash)',
    difficulty: 'Intermediate',
    estimatedMinutes: 65,
    category: 'Case Study',
    description: `### 1. Three-Sided Marketplace
Unlike simple e-commerce (2 sides), food delivery coordinates **Customers**, **Restaurants**, and **Delivery Couriers** in real time!

---

### 2. Core Microservices & Flows
- **Restaurant & Menu Search**: Indexed in **Elasticsearch** with geo-distance filtering (only show open restaurants within delivery radius) + Redis cache for hot menus.
- **Order Service (Strict State Machine)**:
  \`CREATED → PAID → RESTAURANT_ACCEPTED → PREPARING → PICKED_UP → DELIVERED\` (with Saga cancellation/refunds if restaurant rejects or times out).
- **Dispatch & Courier Matching**:
  - Live courier GPS tracked via **Redis GEO / H3 Hexagons**.
  - Matches order with nearby courier considering **food prep time** (don't arrive 20 minutes early while pizza is still raw!) + batching nearby deliveries on the same route!
- **Live Order Tracking**: Courier GPS pings publish to **Kafka → WebSocket / SSE Gateway** pushing smooth live map pins to the customer's phone.
- **Dynamic Pricing / Surge**: Streams regional order-demand vs. available-courier ratios (Flink/Kafka Streams) to adjust delivery fees automatically during dinner/rain peaks.`,
    takeaways: [
      'Food delivery extends e-commerce with a strict Order State Machine and prep-time-aware geospatial courier dispatch.',
      'Use Elasticsearch for geo-filtered restaurant/menu search and Redis GEO/H3 for live courier tracking.',
      'Stream live GPS locations asynchronously through Kafka to customer WebSockets without hitting the Orders SQL DB.'
    ],
    selfCheck: [
      'How is matching a DoorDash courier different from matching an Uber passenger ride?',
      'Why should live courier GPS updates never be written directly to the main PostgreSQL Orders table every 3 seconds?'
    ]
  },
  {
    id: 'sd-cs-pastebin-game',
    title: 'Project 16: Pastebin, Search Query Cache & Multiplayer Game Backend',
    difficulty: 'Intermediate',
    estimatedMinutes: 60,
    category: 'Case Study',
    description: `### 1. Design Pastebin (Text Sharing)
Very similar to a URL Shortener, except values are **large text blobs (up to 10 MB)** instead of 200-byte URLs:
- Generate unique Base62 short key (Snowflake/KGS).
- Store metadata (\`paste_key\`, \`object_url\`, \`expires_at\`) in SQL/NoSQL, and store the actual text file in **Object Storage (S3/Blob) + CDN**!
- Clean up expired pastes lazily on read + nightly background sweep job.

---

### 2. Design a Distributed Search Query Cache
Search engines cache results for popular queries (\`"weather today"\`) across a cluster of RAM nodes:
- Each cache server runs an **O(1) LRU Cache** (**HashMap + Doubly Linked List**).
- Shard queries across cache servers via **Consistent Hashing** (\`hash(normalized_query)\`).
- Attach **TTL + event-driven invalidation** when the underlying web index updates.

---

### 3. Design a Real-Time Multiplayer Game Backend
- **Matchmaking Service**: Pools waiting players by skill rating (**ELO / MMR**) & region using Redis Sorted Sets / queues.
- **Authoritative Game Servers (UDP / WebSockets)**: Run a fixed **Game Loop (30–60 ticks/sec)** in memory; the server is the source of truth to stop speed/teleport hacks (**Anti-Cheat**).
- **Global Leaderboards**: Powered by **Redis Sorted Sets (\`ZADD\`, \`ZREVRANGE\`, \`ZRANK\`)** supporting millions of players in $O(\log N)$ time!`,
    takeaways: [
      'Pastebin stores tiny metadata in DB and multi-MB text payloads in Object Storage + CDN.',
      'An O(1) LRU Cache combines a HashMap (instant lookup) with a Doubly Linked List (instant move-to-front & tail eviction).',
      'Multiplayer games rely on authoritative in-memory tick-rate servers (UDP) and Redis Sorted Sets for instant leaderboards.'
    ],
    selfCheck: [
      'Why does an O(1) LRU cache require a Doubly Linked List instead of a Singly Linked List?',
      'Which Redis data structure powers a real-time Top-100 gaming leaderboard and what is its time complexity?'
    ]
  }
];

export const bigTechChapter: SdChapter = {
  id: 'sd-ch13-big-tech',
  title: 'Chapter 13: How Big Tech Actually Scales (Real Architectures)',
  estimatedTime: '1 week',
  lessons: [
    {
      id: 'sd-bt-netflix',
      title: 'Netflix Architecture: Open Connect CDN & Chaos Engineering',
      difficulty: 'Intermediate',
      estimatedMinutes: 45,
      category: 'Case Study',
      description: `### Two Completely Separate Worlds at Netflix
Netflix splits its architecture cleanly into two planes:
1. **Control Plane (AWS Cloud)**: Everything *before* you hit Play—login, profiles, personalized recommendations, billing, search, and video encoding (hundreds of resilient microservices on AWS + Cassandra + EVCache/Memcached).
2. **Data Plane (Open Connect Custom CDN)**: Everything *after* you hit Play—actual video bytes!

---

### Why Netflix Built Its Own CDN (Open Connect)
Netflix generates a huge percentage of evening global internet traffic. Instead of paying massive transit bills across the public internet:
- Netflix places free custom **Open Connect Appliances (OCAs)** directly **inside local ISPs** (Comcast, Jio, Airtel, AT&T)!
- Overnight (off-peak hours), OCAs proactively cache the next day's predicted popular shows locally.
- When you press Play at 8 PM, video streams from a box inside your local ISP—**ultra-low latency and zero backbone congestion**!

---

### Chaos Engineering (Chaos Monkey)
Netflix famously runs **Chaos Monkey** in production—intentionally terminating live servers and simulating entire AWS region outages during business hours so engineers build systems that **survive failures automatically**!`,
    takeaways: [
      'Separating Control Plane (AWS APIs/recommendations) from Data Plane (ISP-embedded Open Connect CDN) lets Netflix stream globally at minimal latency.',
      'Proactive overnight off-peak CDN warming avoids peak-hour origin meltdowns.',
      'Chaos Engineering tests resilience continuously in production so real outages become non-events.'
    ],
    selfCheck: [
      'Why does Netflix embed Open Connect hardware directly inside local ISPs instead of streaming directly from AWS S3?',
      'What happens to Netflix playback if the Recommendation Service goes down (Graceful Degradation)?'
    ]
  },
  {
    id: 'sd-bt-discord',
    title: 'How Discord Stores Trillions of Messages (MongoDB → Cassandra → ScyllaDB)',
    difficulty: 'Advanced',
    estimatedMinutes: 45,
    category: 'Case Study',
    description: `### Discord's Real Database Scaling Journey
Discord didn't start at trillions of messages—they evolved step by step as real bottlenecks hit:

1. **2015 — MongoDB (100 Million Messages)**:
   - Worked fast early on, until the working index set exceeded RAM and latency became unpredictable.
2. **2017 — Apache Cassandra (Billions → Trillions of Messages)**:
   - Partitioned by \`(channel_id, bucket)\` (10-day time buckets) + clustered by Snowflake \`message_id\`!
   - Why buckets? Without time buckets, a busy server channel active for 5 years would create one gigantic 100 GB partition!
   - **Pain point at 177 nodes**: JVM **Garbage Collection (GC) pauses** caused sudden latency spikes, and viral channels triggered read hot-partitions!
3. **2023 — ScyllaDB + Rust Data Services (Trillions of Messages)**:
   - Migrated to **ScyllaDB** (Cassandra-compatible database rewritten in **C++** with **zero JVM GC pauses**), slashing cluster size from **177 nodes to 72 nodes** and dropping p99 read latency from **40–125 ms to ~15 ms**!
   - Added a **Rust Data Service** in front using **Request Coalescing**: if 1,000 users open the exact same viral announcement simultaneously, the service sends **only 1 query** to ScyllaDB and shares the result with all 1,000 callers!`,
    takeaways: [
      'Adding a time bucket to partition keys ((channel_id, bucket)) prevents unbounded mega-partitions in wide-column stores.',
      'Request Coalescing collapses 1,000 simultaneous identical reads into 1 single database query—killing hot-partition stampedes.',
      'Moving from JVM-based Cassandra to C++-based ScyllaDB eliminated GC latency spikes and cut node count in half.'
    ],
    selfCheck: [
      'Why did Discord add a 10-day bucket to its Cassandra/ScyllaDB partition key instead of partitioning solely by channel_id?',
      'How does Request Coalescing protect a database when 50,000 users click the same notification at once?'
    ]
  },
  {
    id: 'sd-bt-kafka',
    title: 'How Apache Kafka Achieves Millions of Messages per Second',
    difficulty: 'Intermediate',
    estimatedMinutes: 40,
    category: 'Architecture',
    description: `### The Big Paradox
Kafka writes **every single message to disk**—yet it runs faster than many in-memory brokers! How?!

---

### 4 Engineering Secrets Behind Kafka's Blazing Speed
1. **Sequential Disk I/O (Append-Only Log)**:
   - Random disk seeks are slow (~10 ms), but **sequential append-only writes** on modern disks/SSDs rival RAM speed! Kafka strictly appends new messages to the end of partition segment files.
2. **OS Page Cache (Skip JVM Heap)**:
   - Instead of caching messages inside JVM memory (which triggers GC pauses), Kafka lets the **Linux OS Page Cache** hold recent disk segments automatically. Consumers reading live events almost always hit RAM!
3. **Zero-Copy Transfer (\`sendfile()\`)**:
   - **Normal read/send (4 copies)**: Disk → OS Kernel Buffer → App User Space → Socket Buffer → Network Card.
   - **Kafka Zero-Copy (2 copies)**: Disk/Page Cache → Network Card directly via OS \`sendfile()\` syscall—**zero CPU spent copying bytes through the application**!
4. **Compression & Batching**:
   - Producers batch hundreds of small events together and compress them (LZ4 / Snappy / Zstd) into one network packet, maximizing throughput across parallel **Partitions**.`,
    takeaways: [
      'Sequential append-only disk I/O + Linux OS Page Cache makes Kafka both durable and RAM-fast.',
      'Zero-Copy (sendfile) moves bytes directly from OS page cache to the network card without touching application memory.',
      'Message batching, compression, and horizontal topic partitions unlock millions of events per second.'
    ],
    selfCheck: [
      'Why is sequential disk writing so much faster than random disk writing?',
      'How does the Linux sendfile() Zero-Copy optimization save CPU cycles when serving Kafka consumers?'
    ]
  },
  {
    id: 'sd-bt-instagram-uber',
    title: 'Instagram & Uber Engineering Scaling Journeys',
    difficulty: 'Intermediate',
    estimatedMinutes: 40,
    category: 'Case Study',
    description: `### 1. Instagram's Pragmatic Scaling Story
Instagram reached **millions of users with just a tiny team of ~13 engineers** by keeping the stack boring, simple, and rock-solid:
- **Stack**: Python/Django stateless web servers + **PostgreSQL** + **PgBouncer** (connection pooling) + **Redis / Memcached** + **S3 + CDN**.
- **Smart Sharding**: Created **thousands of logical PostgreSQL shards** mapped onto a smaller number of physical DB servers—so adding hardware meant moving logical shards without re-hashing everything!
- **Custom 64-bit Sharded IDs**: Encoded \`timestamp (41 bits) + shard_id (13 bits) + auto_seq (10 bits)\` directly inside PostgreSQL PL/pgSQL!

---

### 2. Uber's Global Real-Time Stack
Uber evolved from a single Node.js/Python monolith to thousands of domain microservices handling millions of real-time trips:
- **H3 Hexagonal Spatial Index**: Uber open-sourced **H3** (dividing Earth into hexagons instead of squares, because every hexagon has 6 equidistant neighbors—making ETA and surge math cleaner!).
- **Schemaless & Docstore**: Built a sharded MySQL-backed distributed storage layer for trips & billing.
- **Kafka + Flink**: Real-time stream processing for dynamic surge pricing, fraud detection, and live driver/rider analytics.`,
    takeaways: [
      'Instagram proved you can scale PostgreSQL + Redis + PgBouncer + Logical Shards to massive scale with a lean team.',
      'Logical shards mapped to fewer physical servers make future horizontal expansion painless.',
      'Uber\'s H3 hexagonal grid solves geospatial neighbor math cleanly for global matching and surge pricing.'
    ],
    selfCheck: [
      'Why did Instagram create thousands of logical shards on top of only a handful of physical PostgreSQL servers?',
      'Why does Uber prefer hexagons (H3) over squares for geospatial proximity calculations?'
    ]
  }
  ]
};
