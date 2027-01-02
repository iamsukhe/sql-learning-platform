import {
  extraCh4Lessons,
  extraCh7Lessons,
  extraCh9Lessons,
  extraCh10Lessons,
  extraCh12CaseStudies,
  bigTechChapter,
} from './systemDesignExtra';
import {
  gauravCh2Lessons,
  gauravCh3Lessons,
  gauravCh4Lessons,
  gauravCh5Lessons,
  gauravCh6Lessons,
  gauravCh7Lessons,
  gauravCh8Lessons,
  gauravCh9Lessons,
  gauravCh10Lessons,
  gauravCh11Lessons,
  gauravCh12CaseStudies,
} from './systemDesignGauravSen';

export type SdDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface SdLesson {
  id: string;
  title: string;
  difficulty: SdDifficulty;
  estimatedMinutes: number;
  category: 'Concept' | 'Architecture' | 'Case Study' | 'Interview';
  description: string;
  takeaways: string[];
  selfCheck: string[];
}

export interface SdChapter {
  id: string;
  title: string;
  estimatedTime: string;
  lessons: SdLesson[];
}

export const sdChapters: SdChapter[] = [
  {
    id: 'sd-ch1-networking',
    title: 'Chapter 1: Networking Fundamentals',
    estimatedTime: '1 week',
    lessons: [
      {
        id: 'sd-net-client-server',
        title: 'Client–Server Architecture, IPs & Ports',
        difficulty: 'Beginner',
        estimatedMinutes: 35,
        category: 'Concept',
        description: `### Client–Server Architecture
In a **Client–Server** system, clients (browsers, mobile apps, CLI tools) send requests over a network to servers that host business logic, databases, and files, and servers send back responses.

\`\`\`sd-client-server
\`\`\`

---

### IP Addresses & Ports
- **IP Address**: Uniquely identifies a machine on a network — **IPv4** (\`192.168.1.10\`, 32-bit) or **IPv6** (\`2001:db8::1\`, 128-bit).
- **Public vs. Private IP**: Public IPs are routable across the internet; private IPs (\`10.x.x.x\`, \`172.16.x.x\`, \`192.168.x.x\`) live inside private VPCs/LANs behind NAT.
- **Ports (0–65535)**: Identify a specific service/process running on a machine:
  - \`80\` — HTTP
  - \`443\` — HTTPS (TLS)
  - \`5432\` — PostgreSQL
  - \`6379\` — Redis
  - \`22\` — SSH

### Why It Matters in System Design
Every scalable backend starts by separating the client tier from stateless application servers and isolating databases inside private subnets with strict firewall/security-group port rules.`,
        takeaways: [
          'Clients initiate requests; servers listen on an IP + Port and return responses.',
          'Public IPs face the internet (Load Balancers/Gateways); databases live on private IPs.',
          'Well-known ports route traffic to specific protocols and services (443 HTTPS, 5432 Postgres, 6379 Redis).'
        ],
        selfCheck: [
          'Why should databases never expose port 5432 directly on a public IP?',
          'How can one server run both a Node.js API and a PostgreSQL instance at the same IP?'
        ]
      },
      {
        id: 'sd-net-dns',
        title: 'DNS Resolution & Domain Routing',
        difficulty: 'Beginner',
        estimatedMinutes: 30,
        category: 'Concept',
        description: `### What is DNS?
The **Domain Name System (DNS)** translates human-readable domain names like \`api.example.com\` into machine-routable IP addresses like \`93.184.216.34\`.

---

### Step-by-Step DNS Lookup Flow
1. **Browser & OS Cache**: Checks local memory first (fastest).
2. **Recursive Resolver (ISP / 8.8.8.8 / 1.1.1.1)**: Performs the lookup on the client's behalf if not cached.
3. **Root Nameserver**: Directs the resolver to the TLD server (\`.com\`, \`.org\`, \`.io\`).
4. **TLD Nameserver**: Points to the domain's **Authoritative Nameserver** (e.g., Cloudflare, Route 53, Azure DNS).
5. **Authoritative Nameserver**: Returns the final IP address along with a **TTL (Time-to-Live)** for caching.

---

### Common DNS Record Types
| Record | Purpose | Example |
|---|---|---|
| **A / AAAA** | Maps domain to IPv4 / IPv6 address | \`example.com → 93.184.216.34\` |
| **CNAME** | Alias from one domain to another | \`www.example.com → example.com\` |
| **MX** | Mail server routing | \`mail.example.com\` |
| **TXT** | Verification & SPF/DKIM security | \`v=spf1 include:...\` |

### DNS in Large Systems
- **GeoDNS**: Routes users to the nearest regional datacenter for lower latency.
- **DNS Load Balancing**: Returns multiple IPs (round-robin), though client caching limits instant failover compared to dedicated load balancers.`,
        takeaways: [
          'DNS maps domain names to IPs through hierarchical caching (Browser → OS → Resolver → Root → TLD → Authoritative).',
          'TTL controls how long resolvers cache a DNS record—lower TTL speeds up failover but increases lookup traffic.',
          'GeoDNS routes global users to the closest edge/region.'
        ],
        selfCheck: [
          'What happens if a server crashes and you rely only on DNS round-robin with a 1-hour TTL?',
          'When would you use a CNAME record instead of an A record?'
        ]
      },
      {
        id: 'sd-net-http',
        title: 'HTTP, HTTPS, Methods, Status Codes, Cookies & Sessions',
        difficulty: 'Beginner',
        estimatedMinutes: 40,
        category: 'Concept',
        description: `### HTTP & HTTPS
- **HTTP** is a stateless application-layer request/response protocol.
- **HTTPS** wraps HTTP inside **TLS (Transport Layer Security)**, providing encryption, integrity, and server identity via digital certificates.
- **HTTP/1.1 vs HTTP/2 vs HTTP/3**: HTTP/2 adds multiplexing and header compression over a single TCP connection; HTTP/3 runs over **QUIC (UDP)** to eliminate TCP head-of-line blocking.

---

### Essential HTTP Methods
| Method | Purpose | Safe? | Idempotent? |
|---|---|---|---|
| **GET** | Read resource | Yes | Yes |
| **POST** | Create resource / trigger action | No | No |
| **PUT** | Replace entire resource | No | Yes |
| **PATCH** | Partial update | No | Depends |
| **DELETE** | Remove resource | No | Yes |

---

### HTTP Status Code Families
- **2xx Success**: \`200 OK\`, \`201 Created\`, \`204 No Content\`
- **3xx Redirect**: \`301 Moved Permanently\` (cached by browsers), \`302 Found\` (temporary), \`304 Not Modified\`
- **4xx Client Error**: \`400 Bad Request\`, \`401 Unauthorized\`, \`403 Forbidden\`, \`404 Not Found\`, \`409 Conflict\`, \`429 Too Many Requests\`
- **5xx Server Error**: \`500 Internal Server Error\`, \`502 Bad Gateway\`, \`503 Service Unavailable\`, \`504 Gateway Timeout\`

---

### Cookies vs. Sessions
- **Cookies**: Small key-value pairs stored in the browser and automatically sent on matching requests. Always protect auth cookies with \`HttpOnly\`, \`Secure\`, and \`SameSite\`.
- **Sessions**: Server-side state (commonly stored in **Redis** in distributed backends) referenced by a session ID stored in a cookie.`,
        takeaways: [
          'Use proper HTTP semantics—GET is safe/cacheable, PUT/DELETE are idempotent, and 429/503 signal backpressure cleanly.',
          'In horizontally scaled systems, store sessions in a shared store like Redis (or use stateless JWTs), never local server RAM.',
          '301 redirects are aggressively cached by browsers; use 302 when you need analytics tracking on every redirect (e.g., URL shorteners).'
        ],
        selfCheck: [
          'What is the difference between 401 Unauthorized and 403 Forbidden?',
          'Why do local in-memory sessions break once you add a second backend server behind a load balancer?'
        ]
      },
      {
        id: 'sd-net-tcp-udp',
        title: 'TCP vs. UDP & Transport Layer Trade-offs',
        difficulty: 'Beginner',
        estimatedMinutes: 35,
        category: 'Concept',
        description: `### The Simple Story (No Tech Jargon!)
Whenever you send **anything** over the internet — a WhatsApp message, a bank payment, a photo, or a live video call — your device cannot teleport the whole thing in one giant piece. Instead, it slices the data into hundreds of tiny digital envelopes called **packets** and sends them across cables and Wi-Fi towers.

**TCP** and **UDP** are simply **two different delivery services** for sending those envelopes:
- **TCP = Registered Courier with Signature & Numbered Boxes** — Careful, polite, and 100% reliable. Never loses a single page, even if it takes slightly longer.
- **UDP = Live Radio / Tossing Postcards Fast** — Blazingly fast with zero waiting. Doesn't stop to ask for signatures; if one tiny postcard blows away in the wind, it just keeps going live!

\`\`\`sd-tcp-udp
\`\`\`

---

### 1. TCP Explained Simply (Transmission Control Protocol)
Think of **TCP** like calling a friend to dictate an important bank account number, or shipping a 10-box puzzle by registered courier:

#### Step 1: Saying "Hello" First (The 3-Way Handshake)
Before sending a single byte of real data, TCP makes sure both sides are awake and listening:
1. **SYN** *(You)*: *"Hey! Are you there? Can you hear me?"*
2. **SYN-ACK** *(Server)*: *"Yes! I hear you loud and clear. Can you hear me?"*
3. **ACK** *(You)*: *"Yep! Connection is ready — sending data now!"*

#### Step 2: Numbered Boxes (Guaranteed Order)
Every packet gets a number (\`#1, #2, #3, #4\`). Because internet traffic takes different highway routes, Packet \`#3\` might physically arrive before Packet \`#2\`. TCP calmly puts \`#3\` aside, waits for \`#2\`, and hands them to your app in **exact \`1 → 2 → 3 → 4\` order** so your text message or webpage never looks scrambled.

#### Step 3: Delivery Receipts & Automatic Resend (100% Reliability)
Every time the receiver gets a box, it sends back a tiny **"Got it!" receipt (\`ACK\`)**.
- If Packet \`#2\` gets lost in bad Wi-Fi and no receipt comes back before a timer expires, the sender **automatically mails a fresh copy of Packet \`#2\`**!

#### Step 4: Built-In Speed Safety (Flow & Congestion Control)
- **Flow Control** (*"Don't talk faster than I can write"*): If a slow phone is running out of memory to process incoming data, it tells the fast server to slow down.
- **Congestion Control** (*"Highway Traffic Brake"*): If the internet network gets jammed and packets start dropping, TCP automatically taps the brakes so it doesn't make the traffic jam worse, then smoothly speeds back up once roads clear.

#### Step 5: Polite Goodbye (Connection Teardown)
When done, both sides exchange \`FIN\` / \`ACK\` (*"I'm finished"* → *"Okay, hanging up!"*) so neither machine wastes memory keeping an old connection open.

#### Where TCP Is Used in Everyday Life
- **Bank Payments & E-Commerce**: Losing even one digit of \`₹10,000\` or skipping an item in an order is unacceptable!
- **Websites & APIs (HTTP/1.1, HTTP/2)**: Every HTML tag, button, and JSON field must arrive intact.
- **WhatsApp / Email / File Downloads**: Imagine downloading a PDF or software installer with 3% of the bytes missing — the file would be corrupted and wouldn't even open!
- **Databases & Messaging**: PostgreSQL, MySQL, Redis, Kafka, WebSockets, SSH.

---

### 2. UDP Explained Simply (User Datagram Protocol)
Now imagine **UDP** like a **live sports commentator on TV** or a **friend talking to you on a walkie-talkie**:
- **Zero Setup Wait**: No 3-way handshake! You start sending packets immediately on packet #1.
- **No Signatures / No Receipts**: The sender fires packets out and never waits for *"Did you get that?"*
- **No Automatic Resends & No Ordering**: If Packet \`#2\` gets lost in a Wi-Fi hiccup, UDP **never stops to resend it**. It simply drops it and moves straight on to Packet \`#3\`.
- **Tiny Envelope Overhead**: A UDP header is only **8 bytes**, compared to **20–60 bytes** for TCP — making packets lighter and faster to process.

#### Wait — Why Would Anyone *Want* Dropped Data?! (The Zoom Call Story)
Imagine you are on a **live Zoom / FaceTime video call**:
- At \`10:05:12\`, a 0.05-second audio/video packet gets lost because you walked past a wall.
- **What if Zoom used TCP?** Your entire call would **freeze** while TCP frantically yells *"STOP EVERYTHING! Resend that tiny sound from 2 seconds ago!"* By the time the old sound arrives, your friend is already two sentences ahead — creating painful lag and robotic audio!
- **With UDP:** You hear a tiny 50-millisecond blip (barely noticeable) and immediately hear what your friend is saying **right now, live**!

#### Where UDP Shines in Everyday Life
- **Video & Voice Calls (Zoom, WhatsApp Calls, WebRTC)**: Freshness beats perfection.
- **Online Multiplayer Games (Valorant, BGMI, FIFA)**: Knowing where an opponent is *right this millisecond* matters way more than waiting for where they stood 300 ms ago.
- **Live Streaming / Live Cricket**: You want the current ball live, not buffered 10 seconds behind your neighbors cheering!
- **DNS Lookups**: Asking *"What IP address is google.com?"* is one tiny question and one tiny answer. Doing a 3-step TCP handshake just to ask a 1-line question would triple the wait time!

---

### 3. The Hidden Catch With TCP: Head-of-Line (HoL) Blocking & HTTP/3
Imagine a **single-lane supermarket checkout**: Customer #1 forgets their wallet, so Customers #2, #3, and #4 — who are completely ready — are stuck waiting behind them!

In **TCP**, if Packet \`#2\` goes missing, Packets \`#3, #4, #5\` (which already arrived!) are blocked from being delivered until \`#2\` is resent. This is called **Head-of-Line Blocking**.

- **Modern Solution — QUIC (Powers HTTP/3)**: Engineers built **QUIC on top of UDP**! It gives each stream its own independent lane with fast 0–1 step connection setup + built-in encryption + selective reliability — getting **UDP's speed AND TCP's safety**!

---

### Side-by-Side Comparison (Simple + Technical)

| Feature | TCP (Registered Courier) | UDP (Live Broadcast) |
|---|---|---|
| **Everyday Analogy** | Registered parcel with signed receipt | Live radio / tossing postcards fast |
| **Connection Setup** | 3-way handshake (\`SYN → SYN-ACK → ACK\`) | None — fires immediately |
| **Reliability** | 100% guaranteed delivery (resends lost packets) | Best-effort (lost packets are skipped) |
| **Ordering** | Strict exact order (\`1, 2, 3, 4\`) | No ordering guarantee |
| **Speed / Latency** | Slightly slower (handshake + ACKs + retries) | Fastest possible (lowest latency) |
| **Header Size** | 20–60 bytes (heavier) | 8 bytes (ultra-light) |
| **Flow / Congestion Control** | Yes (built-in safety brakes) | No (app handles it if needed) |
| **Best Real-World Uses** | Banks, APIs, Websites, Chat, Files, DBs | Video calls, Gaming, Live TV, DNS, QUIC/HTTP3 |

---

### Quick Interview Rule of Thumb
- Ask yourself one question: **"If 1% of packets disappear for half a second, is it worse to show a tiny glitch OR to freeze and wait?"**
  - **Missing data breaks everything** (money, text, files, DB rows) → **Pick TCP**.
  - **Freezing/lag ruins the experience** (live voice, video, gaming, real-time sensor pings) → **Pick UDP**.`,
        takeaways: [
          'Think of TCP as a Registered Courier (3-way handshake, numbered boxes, signed receipts, automatic retries) — choose it whenever accuracy and order are mandatory.',
          'Think of UDP as a Live Broadcast (no handshake, no receipts, zero pausing) — choose it when real-time low latency matters more than rescuing an old dropped frame.',
          'TCP suffers from Head-of-Line Blocking when one lost packet stalls newer packets; QUIC / HTTP/3 runs on UDP to get fast startup + multi-lane reliability.'
        ],
        selfCheck: [
          'Explain TCP vs. UDP to a non-technical friend using a real-world analogy (like courier vs. live video call).',
          'Why does a live Zoom call or online shooter game prefer UDP over TCP when Wi-Fi drops a packet?',
          'How does a TCP 3-way handshake impact latency for short-lived API calls, and how do HTTP Keep-Alive and QUIC/HTTP/3 help?'
        ]
      }
    ]
  },
  {
    id: 'sd-ch2-api-design',
    title: 'Chapter 2: API Design',
    estimatedTime: '1 week',
    lessons: [
      {
        id: 'sd-api-rest',
        title: 'REST APIs, Pagination & API Versioning',
        difficulty: 'Beginner',
        estimatedMinutes: 45,
        category: 'Concept',
        description: `### What Is a REST API? (The Restaurant Waiter Analogy)
Imagine you walk into a restaurant. You (**the Client / App**) want food from the **Kitchen (the Server + Database)**.
You don't walk straight into the kitchen and grab food from the fridge yourself! Instead, you talk to a **Waiter (the API)**:
1. You look at the menu and tell the waiter what you want (**HTTP Request**).
2. The waiter carries your order to the kitchen (**Server**).
3. The kitchen prepares the result and hands it back to the waiter (**HTTP Response** — usually as clean **JSON** text).

**REST (Representational State Transfer)** is simply a **set of clean, universal rules** that almost the entire internet agrees to follow so every app (Web, iOS, Android) can talk to any server predictably!

\`\`\`sd-rest-api
\`\`\`

---

### The 2 Golden Building Blocks of REST

#### 1. Everything Is a "Thing" (Resource = Noun in the URL)
In REST, your URLs should name **nouns (things)**, NOT actions (verbs)!
- **Good REST URLs (Nouns)**: \`/api/v1/users\`, \`/api/v1/orders/101\`, \`/api/v1/products/42/reviews\`
- **Bad URLs (Verbs)**: \`/getAllOrders\`, \`/createNewOrder\`, \`/deleteOrderById?id=101\`

#### 2. HTTP Methods Are the "Action Verbs"
Instead of stuffing verbs into the URL, REST uses the **HTTP Method** to say *what* to do to that thing:

| HTTP Verb | Simple English Meaning | Example URL | Real-Life Kitchen Action |
|---|---|---|---|
| **\`GET\`** | **Read / View** | \`GET /orders/101\` | *"Show me Order #101."* (Changes nothing!) |
| **\`POST\`** | **Create New** | \`POST /orders\` | *"Place a brand-new pizza order!"* |
| **\`PATCH\`** | **Small Partial Edit** | \`PATCH /orders/101\` | *"Change ONLY the size to Large."* |
| **\`PUT\`** | **Replace Completely** | \`PUT /orders/101\` | *"Throw out Order #101 and replace it with this full new order."* |
| **\`DELETE\`** | **Remove / Cancel** | \`DELETE /orders/101\` | *"Cancel Order #101!"* |

---

### Anatomy of a REST Request & Response (The 4 Parts)
Every REST call has 4 simple pieces:
1. **Endpoint + Method**: Where to go + what action (\`POST https://shop.com/api/v1/orders\`).
2. **Headers (Envelope Stickers)**: Metadata like who you are (\`Authorization: Bearer <token>\`) and data format (\`Content-Type: application/json\`).
3. **Body (Inside the Envelope)**: The JSON data you're sending (used in \`POST\`, \`PUT\`, \`PATCH\`):
   \`\`\`json
   { "item": "Pepperoni Pizza", "size": "Large" }
   \`\`\`
4. **Response Status Code (The Quick Result Stamp)**:
   - \`200 OK\` — Worked! Here's your data.
   - \`201 Created\` — Brand-new item created!
   - \`400 Bad Request\` — You sent invalid input (e.g., empty pizza name).
   - \`401 Unauthorized\` — You forgot to log in / missing token.
   - \`404 Not Found\` — That order ID doesn't exist.
   - \`500 Internal Server Error\` — Something broke inside the kitchen!

---

### The 5 Simple Rules That Make an API Truly "RESTful"
1. **Client–Server Separation**: Your mobile app UI and backend database stay independent — you can redesign the app without rewriting the database.
2. **Stateless (The Most Important Rule!)**: The server has **zero memory of your previous request**. Think of a busy waiter serving 10,000 customers — every time you ask for something, you show your table number / auth token again!
   - **Why it's magical for scaling**: Because no server remembers private conversation state, **any** of 50 backend servers behind a Load Balancer can answer your next request!
3. **Uniform Interface**: Consistent URLs, standard verbs, and predictable JSON error shapes everywhere.
4. **Cacheable**: Responses like \`GET /menu\` can be marked cacheable (\`Cache-Control: max-age=300\`) so browsers/CDNs serve them instantly without bothering the server.
5. **Layered System**: The client doesn't need to know if it's talking to a CDN, Load Balancer, API Gateway, or directly to the app server.

---

### Pagination Strategies (Don't Dump 1 Million Rows at Once!)
Imagine asking a restaurant for *"every order placed since 2018"* in one response — your app would freeze and crash! Always return data in small pages:

1. **Offset-Based Pagination** (\`?limit=20&offset=40\`):
   - Simple (*"Skip 40 items, give me the next 20"*), lets users jump straight to Page 5.
   - **Pitfall at scale**: \`OFFSET 100000\` forces the DB to scan and throw away 100,000 rows (slow!), and if a new post arrives while you scroll, you see **duplicate items**.
2. **Cursor-Based (Keyset) Pagination** (\`?limit=20&cursor=eyJpZCI6MTAwfQ\`):
   - Uses a bookmark pointing to the last item you saw: \`WHERE id < last_seen_id ORDER BY id DESC LIMIT 20\`.
   - Fast **\`O(log N)\`** indexed lookup and immune to shifting rows — the gold standard for infinite feeds (Instagram, Twitter, WhatsApp chat history).

---

### API Versioning (Never Break Old Mobile Apps!)
People take months to update apps on their phones. If you rename \`price\` to \`amount_cents\` on your live API, every old iPhone app crashes instantly!
- **URI Versioning**: \`/api/v1/orders\`, \`/api/v2/orders\` — crystal clear, easy to debug and cache.
- **Header Versioning**: \`Accept: application/vnd.company.v2+json\` — cleaner URLs, slightly harder to test in browsers.
- **Golden Rule**: Prefer **backward-compatible additive changes** (adding optional new fields) so you rarely even need a breaking \`/v2\`!`,
        takeaways: [
          'Think of a REST API like a Restaurant Waiter: your app sends a standard request (URL noun + HTTP verb + JSON) and gets back a Status Code + JSON response.',
          'Statelessness is REST\'s superpower: every request carries its own auth/context so any horizontally scaled server behind a Load Balancer can handle it.',
          'Use PATCH for partial edits, PUT for full replacements, Cursor Pagination for large feeds, and /v1 versioning so old mobile apps never break.'
        ],
        selfCheck: [
          'Explain REST and "Statelessness" to a non-technical friend using the restaurant waiter analogy.',
          'What is the difference between PUT /orders/101 and PATCH /orders/101?',
          'Why does SQL OFFSET pagination slow down on page 5,000, and how does Cursor Pagination fix it?'
        ]
      },
      {
        id: 'sd-api-protocols',
        title: 'REST vs. GraphQL vs. gRPC (Simple Guide + Implementation)',
        difficulty: 'Intermediate',
        estimatedMinutes: 50,
        category: 'Architecture',
        description: `### The 3-Second Restaurant Analogy
- **REST** = **Fixed Combo Meals** — You order Combo #1 (\`/users/42\`) and get everything in that combo (even fries you didn't want!). If you also want orders & reviews, you make 3 separate trips.
- **GraphQL** = **Custom Subway Sandwich** — You walk up to **1 single counter (\`/graphql\`)** and say *"Give me ONLY the user's name and their latest 2 orders — nothing else!"*
- **gRPC** = **Express Walkie-Talkie Inside the Kitchen** — Chefs (internal microservices written in Go, Python, Java, Node.js) talk to each other in ultra-compact **binary shorthand** over a fast **HTTP/2 highway**!

\`\`\`sd-graphql-grpc
\`\`\`

---

### Part 1: GraphQL Explained Simply (How It Works & How to Build It)

#### What Problems Does GraphQL Solve?
1. **Over-fetching (Too Much Junk Data)**: Imagine a mobile app only needs a user's \`name\` and \`avatar\`, but REST \`GET /users/42\` returns 40 huge fields (address, bio, preferences, timestamps) — wasting mobile data!
2. **Under-fetching (Too Many Network Trips)**: To render a profile screen, REST forces 3 slow sequential calls:
   - \`GET /users/42\`
   - \`GET /users/42/orders\`
   - \`GET /users/42/reviews\`
   With **GraphQL**, the app sends **1 single request** describing the exact JSON shape it wants — and gets that exact shape back!

#### The 3 Core Operations in GraphQL
- **Query** → Read data (like SQL \`SELECT\` / REST \`GET\`).
- **Mutation** → Create, update, or delete data (like REST \`POST / PATCH / DELETE\`).
- **Subscription** → Live real-time updates over WebSockets (e.g., new chat message arrives).

#### How to Implement GraphQL in 3 Simple Steps (Node.js / Apollo Server)
**Step 1 — Write the Schema (The Menu of Available Data)**
\`\`\`graphql
type Order {
  id: ID!
  item: String!
}

type User {
  id: ID!
  name: String!
  orders: [Order!]!
}

type Query {
  user(id: ID!): User
}
\`\`\`

**Step 2 — Write Resolvers (The Kitchen Functions That Fetch Each Field)**
\`\`\`js
const resolvers = {
  Query: {
    user: (_, { id }) => db.findUserById(id),
  },
  User: {
    orders: (parentUser) => db.findOrdersByUserId(parentUser.id),
  },
};
\`\`\`

**Step 3 — Client Sends ONE Custom Query**
\`\`\`graphql
query {
  user(id: "42") {
    name
    orders { item }
  }
}
\`\`\`

> **Watch Out — The N+1 Query Trap!** If you fetch 50 users and their \`orders\`, a naive \`User.orders\` resolver runs **1 query for users + 50 separate DB queries** for each user's orders! Fix it with **DataLoader** (batches all 50 IDs into one \`WHERE user_id IN (...)\` query) and enforce **max query depth** so attackers can't nest \`user → friends → friends → friends\` infinitely!

---

### Part 2: gRPC Explained Simply (How It Works & How to Build It)

#### What Is gRPC?
Created by Google, **gRPC (Google Remote Procedure Call)** lets Microservice A (e.g., Node.js) call a function living inside Microservice B (e.g., Python or Go) **as if it were a normal local function** — with blazing speed and strict type safety!

#### Why Is gRPC 5–10× Faster Than REST?
1. **Protocol Buffers (Protobuf) — Tiny Binary Instead of Bulky Text**:
   - REST repeats field names like \`"userId"\`, \`"amount"\`, \`"item"\` in plain text on every single request.
   - Protobuf numbers each field (\`1, 2, 3\`) and packs values into **raw binary bytes** — up to **5× smaller** and dramatically faster for CPUs to parse!
2. **Built on HTTP/2 Multiplexing**:
   - Sends hundreds of parallel requests & responses simultaneously over **one single persistent TCP connection** (no opening a new connection each time!).
3. **4 Built-In Streaming Modes**:
   - **Unary (1 → 1)**: Normal request & response (charge credit card).
   - **Server Streaming (1 → Many)**: Server pushes live updates (stock ticker, sports score).
   - **Client Streaming (Many → 1)**: Client streams chunks (video upload, IoT sensor batch).
   - **Bi-Directional Streaming (Many ↔ Many)**: Both stream simultaneously (live Uber driver GPS + routing, voice chat).

#### How to Implement gRPC in 4 Simple Steps
**Step 1 — Write the \`.proto\` Contract File (\`payment.proto\`)**
\`\`\`protobuf
syntax = "proto3";

service PaymentService {
  rpc ChargeCard (ChargeRequest) returns (ChargeResponse);
}

message ChargeRequest {
  int32 user_id = 1;
  int32 amount = 2;
}

message ChargeResponse {
  bool success = 1;
  string receipt_id = 2;
}
\`\`\`

**Step 2 — Auto-Generate Strongly Typed Code**
Run the \`protoc\` compiler once — it automatically generates ready-to-use client stubs and server interfaces for **Go, Python, Java, Node.js, C++, or Rust**!

**Step 3 — Implement the Server Function**
\`\`\`js
function chargeCard(call, callback) {
  const { user_id, amount } = call.request;
  const receipt = processStripe(user_id, amount);
  callback(null, { success: true, receipt_id: receipt });
}
\`\`\`

**Step 4 — Call It From Another Service Like a Normal Local Function!**
\`\`\`js
paymentClient.ChargeCard({ user_id: 42, amount: 500 }, (err, res) => {
  console.log("Receipt:", res.receipt_id);
});
\`\`\`

---

### Side-by-Side Comparison: REST vs. GraphQL vs. gRPC

| Dimension | REST | GraphQL | gRPC |
|---|---|---|---|
| **Simple Analogy** | Fixed combo meals | Custom build-your-own sandwich | Express binary walkie-talkie |
| **Data Format** | Text JSON (human-readable) | Text JSON (exact shape) | Binary Protobuf (ultra-small) |
| **Endpoints** | Many (\`/users\`, \`/orders\`) | Single (\`POST /graphql\`) | RPC methods (\`ChargeCard\`) |
| **Speed / Bandwidth** | Good | Good (avoids extra fields/trips) | Fastest (5–10× faster, HTTP/2) |
| **Browser Support** | Native everywhere | Native everywhere | Needs gRPC-Web proxy for browsers |
| **HTTP Caching** | Super easy (CDN caches \`GET\`) | Harder (mostly \`POST\`) | Not browser-cached |
| **Best Use Case** | Public APIs, simple CRUD | Complex mobile/web apps (Meta, GitHub, Shopify) | Internal microservices, streaming (Google, Netflix, Uber) |

---

### Quick Decision Rule for System Design Interviews
- Building a **public API** or standard web backend? → **REST**
- Building a **mobile + web dashboard** that pulls nested data from 5 services with limited mobile bandwidth? → **GraphQL (BFF — Backend for Frontend)**
- Connecting **internal backend microservices** that need ultra-low latency, strict schemas, or live streaming? → **gRPC**`,
        takeaways: [
          'GraphQL lets clients fetch exact nested fields from a single /graphql endpoint — eliminating over-fetching and under-fetching (use DataLoader to avoid N+1 DB queries).',
          'gRPC uses compact binary Protocol Buffers + HTTP/2 multiplexing to run 5–10× faster than JSON REST and supports 4 streaming modes.',
          'Real-world architectures combine all three: REST/GraphQL at the external API Gateway for browsers & mobile apps, and gRPC internally between microservices!'
        ],
        selfCheck: [
          'Explain Over-fetching and Under-fetching using a simple mobile app example, and show how GraphQL fixes both.',
          'What is the GraphQL N+1 query problem and how does DataLoader solve it?',
          'Why is gRPC awesome for internal microservice-to-microservice communication, yet rarely exposed directly to public web browsers?'
        ]
      },
      {
        id: 'sd-api-realtime',
        title: 'WebSockets, Long Polling & Server-Sent Events (SSE)',
        difficulty: 'Intermediate',
        estimatedMinutes: 40,
        category: 'Architecture',
        description: `### Real-Time Communication Patterns
Standard HTTP requires the client to initiate every request. When the server must push live updates (chat, stock tickers, AI token streaming, Uber driver locations), choose from:

1. **Short Polling**: Client calls \`GET /updates\` every N seconds. Simple, but wastes bandwidth and server CPU with empty responses.
2. **Long Polling**: Server holds the HTTP request open until new data arrives (or timeout), then client immediately reconnects.
3. **Server-Sent Events (SSE)**: Unidirectional (**Server → Client**) stream over standard HTTP. Auto-reconnects natively—ideal for **ChatGPT token streaming**, live notifications, and dashboards.
4. **WebSockets**: Full-duplex (**Bi-directional**) persistent TCP connection upgraded from HTTP (\`101 Switching Protocols\`). Ideal for **WhatsApp chat**, multiplayer games, and collaborative editing.

---

### Scaling WebSockets
Because WebSockets hold stateful connections in server RAM:
- One server can hold ~50k–100k+ concurrent connections depending on tuning.
- To route a message from User A (on Server 1) to User B (on Server 2), pair WebSocket gateways with a **Redis Pub/Sub** or **Kafka** fan-out layer and a **Connection Registry** mapping \`user_id → server_id\`.`,
        takeaways: [
          'Use SSE when updates flow strictly Server → Client (AI streaming, live scores, notifications).',
          'Use WebSockets when both sides send frequent real-time messages (chat, gaming, live collaboration).',
          'Scaling stateful WebSocket fleets requires a shared Pub/Sub backplane (like Redis or Kafka) to route cross-server messages.'
        ],
        selfCheck: [
          'Why is SSE often simpler than WebSockets for streaming LLM responses like ChatGPT?',
          'How does Server 1 deliver a WebSocket message to a user connected to Server 2?'
        ]
      },
      {
        id: 'sd-api-security-reliability',
        title: 'Rate Limiting, Idempotency, AuthN & AuthZ',
        difficulty: 'Intermediate',
        estimatedMinutes: 45,
        category: 'Architecture',
        description: `### 1. Rate Limiting
Protects APIs from abuse, DDoS, and noisy neighbors by returning \`429 Too Many Requests\` (with \`Retry-After\`).
- **Token Bucket**: Allows short bursts up to bucket size while enforcing steady refill rate (widely used by Stripe/AWS).
- **Leaky Bucket**: Processes requests at a strict constant outflow rate.
- **Sliding Window Log / Counter**: Prevents boundary burst spikes of fixed windows.
- **Distributed implementation**: Store counters centrally in **Redis** using atomic Lua scripts or \`INCR\` + \`EXPIRE\`.

---

### 2. Idempotency
An operation is **idempotent** if executing it multiple times produces the exact same result as executing it once.
- Critical for **payments, order creation, and retries** over flaky networks.
- **How to implement**: Client sends a unique \`Idempotency-Key: <uuid>\` header on \`POST /payments\`. Server stores the key + response in DB/Redis with a unique constraint; duplicate retries return the original stored result instead of charging twice!

---

### 3. Authentication (AuthN) vs. Authorization (AuthZ)
- **Authentication ("Who are you?")**: Session cookies, **JWT (JSON Web Tokens)** (stateless signed tokens; keep expiry short + rotate refresh tokens), **OAuth 2.0 / OIDC** for delegated login.
- **Authorization ("What can you do?")**: **RBAC** (Role-Based Access Control) or **ABAC** (Attribute-Based Access Control) checked at the API Gateway and service layer.`,
        takeaways: [
          'Enforce distributed rate limiting at the API Gateway using Redis (Token Bucket or Sliding Window).',
          'Always require an Idempotency-Key header on state-mutating POST endpoints like payments and orders.',
          'Authentication verifies identity (JWT/OAuth2/Sessions); Authorization verifies permissions (RBAC/ABAC).'
        ],
        selfCheck: [
          'What happens if a user double-clicks "Pay $50" without an idempotency key?',
          'How do you revoke a compromised stateless JWT before its expiration time?'
        ]
      },
      ...gauravCh2Lessons
    ]
  },
  {
    id: 'sd-ch3-database-design',
    title: 'Chapter 3: Database Design for Scale',
    estimatedTime: '1–2 weeks',
    lessons: [
      {
        id: 'sd-db-sql-nosql',
        title: 'SQL vs. NoSQL — Picking the Right Database',
        difficulty: 'Beginner',
        estimatedMinutes: 45,
        category: 'Concept',
        description: `### Relational (SQL) vs. Non-Relational (NoSQL)
| Criteria | SQL (PostgreSQL, MySQL) | NoSQL (MongoDB, Cassandra, DynamoDB, Redis) |
|---|---|---|
| **Data Model** | Structured tables, strict schema, foreign keys | Document, Key-Value, Wide-Column, or Graph |
| **Transactions** | Strong ACID across rows & tables | Often single-document ACID or eventual consistency |
| **Queries** | Complex JOINs, ad-hoc aggregations | Pre-designed access patterns, ultra-fast key lookups |
| **Scaling** | Vertical + Read Replicas + Sharding | Built-in horizontal sharding & high write throughput |

---

### Four Main NoSQL Families
1. **Key-Value** (Redis, DynamoDB): Caching, sessions, leaderboards, rate limiting.
2. **Document** (MongoDB): Product catalogs, content management, evolving schemas.
3. **Wide-Column** (Cassandra, HBase): Massive write-heavy time-series, chat message history, IoT telemetry.
4. **Graph** (Neo4j): Social networks, friend-of-a-friend recommendations, fraud rings.

### Backend Rule of Thumb
Default to **PostgreSQL** for transactional core business data (users, orders, payments). Add specialized NoSQL stores (Redis for cache, Elasticsearch for full-text search, Cassandra/DynamoDB for massive write logs) as bottlenecks emerge.`,
        takeaways: [
          'SQL excels at relational integrity, complex queries, and strict ACID transactions (banking, e-commerce orders).',
          'NoSQL excels at massive write throughput, flexible schemas, and built-in horizontal partitioning.',
          'Real production architectures use polyglot persistence—combining Postgres + Redis + Object Storage + Search.'
        ],
        selfCheck: [
          'Why would a payment ledger choose PostgreSQL over an eventually consistent NoSQL store?',
          'Which NoSQL database family fits WhatsApp message history vs. a social-graph recommendation engine?'
        ]
      },
      {
        id: 'sd-db-indexing-acid',
        title: 'Normalization, Indexing, Joins & ACID in System Design',
        difficulty: 'Beginner',
        estimatedMinutes: 45,
        category: 'Concept',
        description: `### Normalization vs. Denormalization at Scale
- **Normalization (1NF–3NF)**: Eliminates duplicate data and update anomalies—great for write consistency.
- **Controlled Denormalization**: At massive read scale (e.g., storing \`author_name\` or \`like_count\` directly on a \`Posts\` table), duplicating selected fields avoids expensive multi-table \`JOIN\`s on every page load.

---

### Indexing Internals
- **B+ Tree Index**: Default in PostgreSQL/MySQL; supports equality (\`=\`), ranges (\`BETWEEN\`, \`>\`), \`ORDER BY\`, and prefix \`LIKE 'abc%'\` in $O(\log N)$ disk seeks.
- **Composite Indexes**: Follow the **leftmost prefix rule**—an index on \`(user_id, created_at)\` accelerates queries filtering by \`user_id\` or \`(user_id, created_at)\`, but NOT \`created_at\` alone.
- **LSM-Tree (Log-Structured Merge-Tree)**: Used by Cassandra/RocksDB—converts random writes into fast sequential append-only writes!
- **Trade-off**: Every index speeds up reads but slows down \`INSERT/UPDATE/DELETE\` and consumes RAM/disk.

---

### ACID Transactions
- **Atomicity**: All statements succeed or all roll back.
- **Consistency**: Constraints and invariants remain valid.
- **Isolation**: Concurrent transactions don't corrupt each other (Read Committed, Repeatable Read, Serializable).
- **Durability**: Committed data survives crashes via **Write-Ahead Logging (WAL)**.`,
        takeaways: [
          'Normalize by default for integrity; denormalize selectively to eliminate hot-path JOINs on read-heavy endpoints.',
          'B+ Trees optimize balanced reads/ranges; LSM-Trees optimize massive write-heavy workloads.',
          'Understand isolation levels and row locking (SELECT ... FOR UPDATE) to prevent race conditions like double-booking.'
        ],
        selfCheck: [
          'When does adding another index hurt overall database performance?',
          'How would you prevent two users from simultaneously buying the last item in stock in PostgreSQL?'
        ]
      },
      {
        id: 'sd-db-replication',
        title: 'Database Replication & Read Replicas',
        difficulty: 'Intermediate',
        estimatedMinutes: 45,
        category: 'Architecture',
        description: `### Why Replicate a Database?
1. **Read Scalability**: Most apps are read-heavy (10:1 to 100:1 reads-to-writes). Offload \`SELECT\` traffic to **Read Replicas** while the **Primary (Leader)** handles writes.
2. **High Availability & Disaster Recovery**: If the Primary fails, promote a replica to Primary (failover).
3. **Lower Geo-Latency**: Place read replicas close to users in other regions.

---

### Replication Topologies
- **Single-Leader (Master–Slave / Primary–Replica)**: All writes go to 1 Primary; changes stream via WAL/binlog to replicas. Simple, no write conflicts.
- **Multi-Leader (Multi-Primary)**: Multiple nodes accept writes (great for multi-region writes), but requires conflict resolution (Last-Write-Wins, CRDTs, or custom merge logic).
- **Leaderless (Dynamo / Cassandra)**: Client writes to $W$ nodes and reads from $R$ nodes out of $N$ replicas; strict quorum holds when $W + R > N$.

---

### Synchronous vs. Asynchronous Replication
- **Synchronous**: Primary waits for replica acknowledgment before committing—zero data loss on failover, higher write latency.
- **Asynchronous**: Primary commits immediately—fast writes, but **replication lag** can cause a user to not immediately see their own write (**Read-Your-Writes** anomaly). Fix by routing a user's immediate post-write reads to the Primary!`,
        takeaways: [
          'Read Replicas are the first step to scaling read-heavy SQL databases without complex sharding.',
          'Asynchronous replication gives fast writes but introduces replication lag; route read-after-write traffic to Primary when freshness is critical.',
          'Quorum formula W + R > N ensures reads overlap with the latest write in leaderless systems.'
        ],
        selfCheck: [
          'A user updates their profile avatar, refreshes immediately, and still sees the old avatar. What caused this and how do you fix it?',
          'What is the trade-off between synchronous and asynchronous replication?'
        ]
      },
      ...gauravCh3Lessons
    ]
  },
  {
    id: 'sd-ch4-scalability',
    title: 'Chapter 4: Scalability, Performance & Estimation',
    estimatedTime: '4–5 days',
    lessons: [
      ...extraCh4Lessons,
      {
        id: 'sd-scale-vertical-horizontal',
        title: 'Vertical vs. Horizontal Scaling & Stateless Design',
        difficulty: 'Beginner',
        estimatedMinutes: 40,
        category: 'Architecture',
        description: `### Vertical Scaling vs. Horizontal Scaling
\`\`\`sd-scaling
\`\`\`

- **Vertical Scaling (Scale Up)**: Upgrade CPU, RAM, and NVMe SSD on one machine. Zero code changes, no distributed consistency headaches—but hits a hardware ceiling and creates a **Single Point of Failure (SPOF)**.
- **Horizontal Scaling (Scale Out)**: Add more commodity servers behind a Load Balancer. Virtually unlimited capacity and high availability, but requires **stateless application tiers**.

---

### Making Backend Services Stateless
To scale horizontally cleanly:
- Never store user sessions, uploaded files, or local caches solely on a single app server's disk/RAM.
- Externalize state into shared services: **Redis** (sessions & cache), **Object Storage / S3 / Azure Blob** (media files), and **Managed Databases** (persistent data).
- Pair with **Auto-Scaling Groups** (scale out on CPU > 70% or queue depth; scale in during off-peak hours to save cloud cost).`,
        takeaways: [
          'Start with vertical scaling for simplicity; move to horizontal scaling for elasticity and fault tolerance.',
          'Stateless app servers let any node handle any request behind a load balancer.',
          'Externalize sessions (Redis), files (Blob/S3), and structured data (DB) to unlock horizontal scaling.'
        ],
        selfCheck: [
          'Why is horizontal scaling much harder for databases than for web API servers?',
          'What changes must you make to a monolith storing uploaded images on local disk before running 5 instances?'
        ]
      },
      {
        id: 'sd-scale-estimation',
        title: 'Back-of-the-Envelope Capacity Estimation',
        difficulty: 'Intermediate',
        estimatedMinutes: 40,
        category: 'Interview',
        description: `### Why Estimate Capacity in Interviews?
Before picking technologies (1 Postgres server vs. sharded Cassandra + CDN), spend 2–3 minutes estimating **QPS (Queries Per Second)**, **Storage**, **Bandwidth**, and **Cache Memory**.

---

### Handy Mental Numbers
- **1 day** ≈ \`86,400\` seconds ≈ **\`100,000\` (10⁵) seconds** (easy mental math!)
- **1 million requests/day** ≈ **12 QPS** (Peak QPS ≈ 2×–3× average)
- **1 KB** = 10³ B • **1 MB** = 10⁶ B • **1 GB** = 10⁹ B • **1 TB** = 10¹² B
- **Latency intuition**:
  - RAM lookup: ~100 ns
  - Redis over local network: ~0.5–1 ms
  - SSD random read / DB indexed query: ~1–10 ms
  - Cross-continent HTTP round trip: ~100–200 ms

---

### Quick Worked Example (URL Shortener)
- **Writes**: 100M new URLs/month → \`100M / 2.5M sec\` ≈ **40 writes/sec** (Peak ~120/sec).
- **Reads (100:1 ratio)**: **4,000 reads/sec** (Peak ~12,000/sec).
- **Storage (5 years)**: \`100M × 60 months = 6B URLs × 500 bytes\` ≈ **3 TB**.
- **Cache (80/20 rule — cache top 20% daily reads)**: Easily fits in a small Redis cluster!`,
        takeaways: [
          'Use 100,000 seconds/day to convert Daily Active Users (DAU) into QPS quickly in interviews.',
          'Always estimate peak QPS (2×–3× average), 5-year storage, and 20% hot-data cache size.',
          'Numbers directly justify architectural choices (e.g., whether you actually need sharding or if 1 primary + replicas is enough).'
        ],
        selfCheck: [
          'If an app has 10M DAU and each user makes 20 read requests per day, what are the average and peak QPS?',
          'How much storage is needed for 5 years if 1M photos of 2 MB each are uploaded daily?'
        ]
      },
      ...gauravCh4Lessons
    ]
  },
  {
    id: 'sd-ch5-load-balancing',
    title: 'Chapter 5: Load Balancing',
    estimatedTime: '3–4 days',
    lessons: [
      {
        id: 'sd-lb-algorithms',
        title: 'Load Balancing Algorithms & Health Checks',
        difficulty: 'Beginner',
        estimatedMinutes: 40,
        category: 'Architecture',
        description: `### Role of a Load Balancer
A **Load Balancer** (NGINX, HAProxy, AWS ALB/NLB, Azure Load Balancer) sits in front of your server pool, distributes incoming requests evenly, terminates TLS, and automatically routes around crashed nodes.

\`\`\`sd-load-balancer
\`\`\`

---

### Core Load Balancing Algorithms
1. **Round Robin**: Cycles sequentially through servers (1 → 2 → 3 → 1). Best when all servers have identical specs and similar request cost.
2. **Weighted Round Robin**: Assigns higher weights to beefier machines (e.g., Server A gets 3× traffic of Server B).
3. **Least Connections**: Sends the next request to whichever server has the fewest active open connections—ideal for long-lived or variable-duration requests (WebSockets, heavy queries).
4. **IP Hash / Consistent Hash**: Hashes client IP (or key) to consistently route the same client to the same backend server (sticky routing / local cache warmth).

---

### Health Checks & High Availability
- The load balancer periodically pings \`GET /health\` (active check) or monitors connection failures (passive check). Unhealthy nodes are pulled from rotation automatically.
- To prevent the Load Balancer itself from being a Single Point of Failure, deploy **Active–Passive** or **Active–Active** LB pairs using floating Virtual IPs / Anycast.`,
        takeaways: [
          'Use Round Robin for uniform workloads, Least Connections for long/uneven requests, and Weighted RR for heterogeneous hardware.',
          'Active health checks (/health) automatically isolate failing servers with zero manual intervention.',
          'Eliminate LB single point of failure with redundant active-active or active-passive load balancers.'
        ],
        selfCheck: [
          'Why is Least Connections better than Round Robin when some API requests take 10ms and others take 5 seconds?',
          'What should your /health endpoint check (and what should it avoid checking to prevent cascading outages)?'
        ]
      },
      {
        id: 'sd-lb-l4-l7',
        title: 'Layer 4 vs. Layer 7 Load Balancing',
        difficulty: 'Intermediate',
        estimatedMinutes: 35,
        category: 'Architecture',
        description: `### L4 (Transport Layer) vs. L7 (Application Layer)
| Feature | Layer 4 (TCP / UDP) | Layer 7 (HTTP / HTTPS / gRPC) |
|---|---|---|
| **Inspects** | IP address & TCP/UDP port only | URL path, HTTP headers, cookies, host, body |
| **Speed & Overhead** | Ultra-fast, minimal CPU (packet forwarding) | Slightly more CPU (parses HTTP & terminates TLS) |
| **Smart Routing** | No (blind TCP forwarding) | Yes (\`/api/video/* → Video Pool\`, \`/api/auth/* → Auth Pool\`) |
| **Examples** | AWS NLB, Azure Load Balancer, LVS | NGINX, Envoy, AWS ALB, Azure Application Gateway |

---

### Using Both Together
High-scale cloud systems frequently place an **L4 Network Load Balancer** at the outer edge (absorbing millions of TCP packets/sec with static Anycast IPs) forwarding into a fleet of **L7 Load Balancers / API Gateways** that handle TLS termination, path-based routing, rate limiting, and WAF rules.`,
        takeaways: [
          'L4 load balancers route purely on IP/Port at maximum speed without decrypting payloads.',
          'L7 load balancers understand HTTP paths, headers, and cookies for smart microservice routing and TLS termination.',
          'Large systems often combine L4 at the edge with L7 inside for both raw throughput and smart routing.'
        ],
        selfCheck: [
          'Which layer load balancer do you need to route /images/* to one cluster and /api/* to another?',
          'Why might a high-frequency TCP trading or gaming service prefer an L4 load balancer?'
        ]
      },
      ...gauravCh5Lessons
    ]
  },
  {
    id: 'sd-ch6-caching',
    title: 'Chapter 6: Caching & CDN',
    estimatedTime: '4–5 days',
    lessons: [
      {
        id: 'sd-cache-redis',
        title: 'Caching Fundamentals, Redis, Hit/Miss & TTL',
        difficulty: 'Beginner',
        estimatedMinutes: 40,
        category: 'Concept',
        description: `### Why Caching Transforms Performance
Reading from RAM (**Redis / Memcached**) takes **< 1 ms**, whereas querying a heavily loaded disk-backed database takes **10–100+ ms**. Caching exploits the **80/20 rule**: 20% of hot keys typically serve 80% of all read traffic!

\`\`\`sd-caching
\`\`\`

---

### Key Metrics & Controls
- **Cache Hit**: Requested key exists in cache → return immediately (fast path).
- **Cache Miss**: Key absent → query Primary DB, populate cache, return response.
- **Hit Ratio**: \`Hits / (Hits + Misses)\` — aim for 90%+ on hot read workloads.
- **TTL (Time-To-Live)**: Automatic expiry duration on every cached key to cap staleness and reclaim memory.
- **Eviction Policies** (when RAM is full): **LRU** (Least Recently Used — most common), **LFU** (Least Frequently Used), **FIFO**.

---

### Why Redis?
Beyond simple key-value strings, Redis supports rich in-memory data structures: **Hashes**, **Sorted Sets** (leaderboards, sliding-window rate limiters), **Lists/Streams**, **Pub/Sub**, and optional persistence (**RDB snapshots + AOF logs**).`,
        takeaways: [
          'Always attach a TTL to cached items and add random jitter to prevent simultaneous mass expiry.',
          'Monitor cache hit ratio—a low hit ratio means you are wasting RAM without relieving database load.',
          'Redis Sorted Sets, Hashes, and atomic counters solve far more than basic key-value caching.'
        ],
        selfCheck: [
          'What is a Cache Stampede (Thundering Herd) when a hot key expires, and how do jitter or mutex locks prevent it?',
          'When would you pick LFU eviction over LRU eviction?'
        ]
      },
      {
        id: 'sd-cache-strategies',
        title: 'Cache-Aside, Write-Through, Write-Back & Invalidation',
        difficulty: 'Intermediate',
        estimatedMinutes: 45,
        category: 'Architecture',
        description: `### Core Caching Strategies
1. **Cache-Aside (Lazy Loading)** *(Most common)*:
   - App checks cache → on miss, reads DB and writes to cache.
   - **Pros**: Only caches actually requested data; app survives cache outages.
   - **Cons**: First request suffers a miss penalty; data can be briefly stale after DB writes unless invalidated.
2. **Write-Through**:
   - App writes to cache AND DB synchronously before confirming.
   - **Pros**: Cache is always fresh and consistent with DB.
   - **Cons**: Higher write latency; caches data that may never be read.
3. **Write-Back (Write-Behind)**:
   - App writes only to cache (ultra-fast); cache flushes asynchronously in batches to DB.
   - **Pros**: Blazing write throughput (great for view counters, analytics).
   - **Cons**: Risk of data loss if cache node crashes before flushing.

---

### Cache Invalidation Pitfalls
- **Delete on Write (not Update)**: On a DB update, **delete** the cache key rather than overwriting it—avoids race conditions where two concurrent writes leave older data stuck in cache.
- **Cache Penetration**: Attackers query nonexistent IDs (\`id = -999\`) bypassing cache every time → mitigate with **Bloom Filters** or short-TTL negative caching (\`NULL\`).`,
        takeaways: [
          'Cache-Aside + Delete-on-Write + TTL is the safest default pattern for most backend APIs.',
          'Use Write-Back only for high-write data where brief loss is acceptable (likes, view counts), never financial balances.',
          'Protect against Cache Penetration using Bloom filters or caching empty results briefly.'
        ],
        selfCheck: [
          'Why is deleting a cache key on DB update generally safer than updating the cache value directly?',
          'Which caching strategy fits a YouTube video view counter vs. a user profile page?'
        ]
      },
      {
        id: 'sd-cache-cdn',
        title: 'Content Delivery Networks (CDN) & Edge Caching',
        difficulty: 'Beginner',
        estimatedMinutes: 30,
        category: 'Architecture',
        description: `### What is a CDN?
A **CDN** (Cloudflare, CloudFront, Akamai, Azure Front Door) is a globally distributed network of **Edge PoPs (Points of Presence)** that cache static & media assets (images, JS/CSS bundles, HLS video segments) milliseconds away from end users.

---

### Push CDN vs. Pull CDN
- **Pull CDN** *(Most common)*: Edge server fetches an asset from your Origin (S3 / Web Server) on the first request, then caches it using HTTP \`Cache-Control: public, max-age=31536000, immutable\`.
- **Push CDN**: You proactively upload content to CDN edge nodes—useful for huge scheduled launches or low-traffic files that must never hit the origin.

---

### Cache Busting & Dynamic Acceleration
- Use content-hashed filenames (\`app.a8f31c.js\`) so you can cache files for 1 year and invalidate instantly on deploy!
- CDNs also absorb massive **DDoS attacks** at the edge and terminate TLS closer to the user, cutting RTT dramatically.`,
        takeaways: [
          'Offload images, videos, and frontend bundles to Object Storage (S3/Blob) + CDN so your API servers never serve static bytes.',
          'Use versioned/hashed filenames with long Cache-Control max-age for instant, zero-purge cache invalidation.',
          'CDNs reduce both global latency and origin server bandwidth costs.'
        ],
        selfCheck: [
          'How do you update a user avatar URL safely if images are cached on a CDN for 30 days?',
          'Why does a Pull CDN fit Instagram better than a Push CDN?'
        ]
      },
      ...gauravCh6Lessons
    ]
  },
  {
    id: 'sd-ch7-sharding',
    title: 'Chapter 7: Database Partitioning, Sharding & Consistent Hashing',
    estimatedTime: '1 week',
    lessons: [
      {
        id: 'sd-shard-partitioning',
        title: 'Horizontal & Vertical Partitioning',
        difficulty: 'Intermediate',
        estimatedMinutes: 35,
        category: 'Architecture',
        description: `### Partitioning Within vs. Across Machines
When a single table grows to hundreds of millions of rows or exceeds one server's disk/write IOPS:
1. **Vertical Partitioning**: Split a wide table by **columns**—e.g., move large infrequently read columns (\`bio\`, \`avatar_blob\`) into a separate \`UserProfiles\` table so the hot \`Users\` table stays compact in RAM.
2. **Horizontal Partitioning**: Split a table by **rows** into smaller physical partitions (e.g., \`orders_2025\`, \`orders_2026\` by date range in PostgreSQL). Queries with \`WHERE created_at >= '2026-01-01'\` prune old partitions automatically!

---

### When to Partition vs. Shard
- Try **Indexing → Caching → Read Replicas → Vertical Partitioning → Table Partitioning** BEFORE cross-node sharding!
- Only introduce **Database Sharding** (splitting rows across separate database servers) when a single Primary's **write throughput** or **storage** can no longer scale vertically.`,
        takeaways: [
          'Vertical partitioning separates hot small columns from cold wide blobs; horizontal partitioning splits rows across chunks.',
          'Time-based table partitioning makes archiving/dropping old logs instant (DROP PARTITION instead of slow DELETE).',
          'Exhaust indexing, caching, and read replicas before taking on the operational complexity of cross-node sharding.'
        ],
        selfCheck: [
          'Why is dropping an old monthly partition orders of magnitude faster than running DELETE FROM logs WHERE created_at < ...?',
          'What signal tells you that Read Replicas alone are no longer enough and you need Sharding?'
        ]
      },
      {
        id: 'sd-shard-sharding-hashing',
        title: 'Database Sharding, Consistent Hashing & Hotspots',
        difficulty: 'Advanced',
        estimatedMinutes: 50,
        category: 'Architecture',
        description: `### Horizontal Database Sharding
Sharding distributes rows across multiple independent database servers (**shards**) using a **Shard Key** (e.g., \`user_id\`, \`tenant_id\`, \`order_id\`).

\`\`\`sd-sharding
\`\`\`

---

### Sharding Strategies
1. **Range-Based Sharding**: e.g., \`user_id 1–10M → Shard 1\`. Easy range scans, but risks **hotspots** (all new active users land on the newest shard!).
2. **Hash-Based Sharding**: \`hash(key) % N\`. Spreads writes evenly, but resizing from $N$ to $N+1$ remaps almost every key!
3. **Consistent Hashing**: Places both shards (with **Virtual Nodes**) and keys on a hash ring ($0 \dots 2^{32}-1$). Adding or removing a shard moves only ~$1/N$ of keys!
4. **Directory-Based Sharding**: Lookup service maps \`tenant_id → shard_id\`—flexible, though the lookup table must be cached and highly available.

---

### Real-World Sharding Challenges
- **Cross-Shard JOINs**: Avoid them—denormalize or aggregate in the application layer.
- **Celebrity / Hotspot Problem**: One viral user (e.g., Cristiano Ronaldo on Instagram) hammers a single shard → mitigate with **compound keys / key salting** or dedicated caching.
- **Global Unique IDs**: Auto-increment breaks across shards → use **Snowflake 64-bit IDs** (timestamp + datacenter + worker + sequence) or **UUIDv7** (time-sortable).`,
        takeaways: [
          'Choosing the right Shard Key is the single most critical decision—pick high cardinality aligned with your dominant query pattern.',
          'Consistent Hashing with Virtual Nodes prevents massive data reshuffling when adding/removing shards.',
          'Use Snowflake IDs or UUIDv7 instead of single-DB auto-increment keys in sharded databases.'
        ],
        selfCheck: [
          'Why does simple hash(key) % N cause pain when you scale from 4 shards to 5 shards?',
          'How would you shard an e-commerce Orders table so a user viewing their order history only hits 1 shard?'
        ]
      },
      ...extraCh7Lessons,
      ...gauravCh7Lessons
    ]
  },
  {
    id: 'sd-ch8-message-queues',
    title: 'Chapter 8: Message Queues & Event-Driven Systems',
    estimatedTime: '1 week',
    lessons: [
      {
        id: 'sd-mq-fundamentals',
        title: 'Producer–Consumer, Pub/Sub & Event-Driven Architecture',
        difficulty: 'Beginner',
        estimatedMinutes: 40,
        category: 'Architecture',
        description: `### Decoupling with Message Queues
Instead of forcing a synchronous HTTP request to wait while you send emails, generate PDFs, update analytics, and notify warehouses, publish an event to a **Message Queue** and return \`202 Accepted\` immediately!

\`\`\`sd-message-queue
\`\`\`

---

### Core Messaging Patterns
- **Point-to-Point (Work Queue)**: Each message is processed by **one** worker in a consumer pool (ideal for video transcoding, email sending, invoice generation).
- **Pub/Sub (Publish–Subscribe)**: One event (\`OrderPlaced\`) is broadcast to **multiple** independent subscriber groups (Email Service, Inventory Service, Analytics Service).
- **Peak Load Smoothing (Buffering)**: If traffic spikes 10× during a flash sale, the queue absorbs the burst so downstream databases and workers process at a steady sustainable rate without crashing.`,
        takeaways: [
          'Message queues decouple producers from consumers, cut user-facing API latency, and absorb traffic spikes cleanly.',
          'Use Work Queues for parallel background tasks; use Pub/Sub when multiple independent services react to the same event.',
          'Asynchronous processing improves fault isolation—if the Email Service goes down, orders keep succeeding.'
        ],
        selfCheck: [
          'During a checkout flow, which steps must stay synchronous and which should move to an asynchronous message queue?',
          'How does a message queue protect a PostgreSQL database during a sudden 10× traffic spike?'
        ]
      },
      {
        id: 'sd-mq-kafka-rabbitmq',
        title: 'Apache Kafka vs. RabbitMQ vs. Azure Service Bus',
        difficulty: 'Intermediate',
        estimatedMinutes: 45,
        category: 'Architecture',
        description: `### Choosing a Message Broker
| Feature | Apache Kafka | RabbitMQ | Azure Service Bus |
|---|---|---|---|
| **Architecture** | Distributed append-only commit log (Topics + Partitions) | Smart broker / traditional AMQP queue (Exchanges + Queues) | Fully managed cloud enterprise broker |
| **Throughput** | Massive (millions of events/sec) | Moderate–High (tens of thousands/sec) | Managed enterprise scale |
| **Message Replay** | Yes (retained by time/size; consumers track offsets) | No (deleted once acknowledged) | Peek-lock + dead-lettering (no arbitrary log replay) |
| **Ordering** | Strictly ordered **within a partition** | Per-queue FIFO | Ordered via **Message Sessions** |
| **Best For** | Event streaming, audit logs, CDC, real-time analytics | Task queues, complex routing, priority jobs | Azure microservices, enterprise workflows, DLQ out of the box |

---

### Kafka Partitioning Tip
Messages with the same **Partition Key** (e.g., \`order_id\` or \`user_id\`) always land in the same partition, guaranteeing strict ordering for that entity while scaling horizontally across consumer group instances (max active consumers per group = number of partitions).`,
        takeaways: [
          'Choose Kafka for high-throughput event streaming, replayability, and multiple consumer groups reading the same log.',
          'Choose RabbitMQ or Azure Service Bus for traditional job queues, complex routing rules, and per-message retries/DLQs.',
          'In Kafka, ordering is guaranteed per partition—partition by entity ID (user_id / order_id) when order matters.'
        ],
        selfCheck: [
          'What happens if a Kafka topic has 4 partitions and you spin up 6 consumers in the same consumer group?',
          'Why can you replay yesterday\'s events in Kafka to rebuild a new analytics service, unlike RabbitMQ?'
        ]
      },
      {
        id: 'sd-mq-guarantees-dlq',
        title: 'Delivery Guarantees, Retries & Dead-Letter Queues (DLQ)',
        difficulty: 'Intermediate',
        estimatedMinutes: 40,
        category: 'Architecture',
        description: `### Delivery Semantics
1. **At-Most-Once**: Fire-and-forget. Fast, zero duplicates, but messages can be lost (okay for non-critical metrics).
2. **At-Least-Once** *(Industry standard)*: Producer retries until broker acks; consumer retries until processed & acked. Zero data loss, **but duplicates can occur** → make every consumer **idempotent**!
3. **Exactly-Once**: Extremely hard across external side effects—practically achieved via **At-Least-Once + Idempotent Consumer** (tracking processed \`event_id\` in a deduplication table).

---

### Handling Failures Safely
- **Retry with Exponential Backoff + Jitter**: Retry transient failures after \`1s → 2s → 4s → 8s\` so you don't hammer a recovering downstream service.
- **Dead-Letter Queue (DLQ)**: After $N$ failed attempts (poison-pill message or bug), move the message to a **DLQ** so it stops blocking the main queue, trigger an alert, inspect, fix, and replay!
- **Transactional Outbox Pattern**: Write your business row AND an \`outbox_events\` row in the **same DB transaction**, then let a relay/CDC worker (Debezium) publish to Kafka—guarantees DB and Queue never go out of sync.`,
        takeaways: [
          'In distributed systems, design for At-Least-Once delivery + Idempotent Consumers rather than trusting magic exactly-once.',
          'Always configure a Dead-Letter Queue (DLQ) with alerting so poison messages never stall your entire pipeline.',
          'Use the Transactional Outbox Pattern whenever you must update a database AND emit a queue event atomically.'
        ],
        selfCheck: [
          'What goes wrong if you commit to PostgreSQL and then your service crashes right before calling kafka.publish()?',
          'How does a Dead-Letter Queue prevent one malformed JSON message from blocking 100,000 valid messages?'
        ]
      },
      ...gauravCh8Lessons
    ]
  },
  {
    id: 'sd-ch9-distributed-systems',
    title: 'Chapter 9: Distributed Systems',
    estimatedTime: '2 weeks',
    lessons: [
      {
        id: 'sd-dist-cap',
        title: 'CAP Theorem & Consistency vs. Availability Trade-offs',
        difficulty: 'Intermediate',
        estimatedMinutes: 45,
        category: 'Concept',
        description: `### The CAP Theorem
In any distributed data store, you can guarantee at most **two** of three properties simultaneously:
- **C — Consistency**: Every read receives the most recent write or an error.
- **A — Availability**: Every non-failing node returns a non-error response (even if slightly stale).
- **P — Partition Tolerance**: The system continues operating despite dropped network messages between nodes.

---

### Why "P" Is Non-Negotiable
Network partitions **always happen** in real datacenters (cable cuts, switch bugs, GC pauses). Therefore, when a partition occurs, you must choose between:
- **CP Systems** (reject writes/reads on the minority partition to preserve strict accuracy): **Banking ledgers, inventory reservations, ZooKeeper, etcd, CockroachDB**.
- **AP Systems** (stay available on both sides and reconcile later): **Social feeds, shopping carts, DNS, Cassandra, DynamoDB (default)**.

---

### PACELC Extension
Even when there is **no** network partition (**E**lse), systems still trade off **L**atency vs. **C**onsistency (waiting for cross-region sync slows down every write!).`,
        takeaways: [
          'Network partitions are inevitable, so real system design is choosing CP vs. AP per feature/service—not one choice for the whole company.',
          'Pick CP for money, stock inventory, and seat booking; pick AP for social feeds, likes, and product browsing.',
          'PACELC reminds us that even during normal operation, strong consistency costs extra latency.'
        ],
        selfCheck: [
          'In an e-commerce app, which parts should favor CP and which parts can safely favor AP?',
          'Why is a "CA" distributed database impossible across multiple servers over a real network?'
        ]
      },
      {
        id: 'sd-dist-consistency',
        title: 'Consistency Models (Strong, Eventual, Causal & Read-Your-Writes)',
        difficulty: 'Intermediate',
        estimatedMinutes: 40,
        category: 'Concept',
        description: `### Spectrum of Consistency Models
1. **Strong Consistency (Linearizability)**: Once a write completes, *every* subsequent read from *any* node sees that exact value. Highest accuracy, highest latency.
2. **Eventual Consistency**: If no new writes occur, all replicas converge to the same value eventually (typically within milliseconds to seconds). Highest availability and lowest latency.
3. **Read-Your-Own-Writes (Session Consistency)**: A user always sees their own edits immediately (e.g., routing their reads to Primary for 5 seconds after writing), while other users may see updates a moment later.
4. **Causal Consistency**: Cause-and-effect events appear in order (e.g., nobody sees a comment *reply* before seeing the original *comment*).

---

### Practical Rule
Most real-world web systems don't need global linearizability everywhere—combining **Strong Consistency for core transactions** with **Read-Your-Writes + Eventual Consistency for feeds & analytics** gives the best user experience and scale.`,
        takeaways: [
          'Eventual consistency is fine when users tolerate brief staleness (like counts, analytics, search indexes).',
          'Read-Your-Own-Writes prevents confusing UX bugs immediately after a user edits their own content.',
          'Always match the consistency model to the business impact of reading stale data.'
        ],
        selfCheck: [
          'Give a real-world example where Eventual Consistency is completely acceptable and one where it causes financial loss.',
          'How does Causal Consistency prevent a reply from appearing above the comment it replied to?'
        ]
      },
      {
        id: 'sd-dist-fault-tolerance',
        title: 'Fault Tolerance, Failover, Circuit Breakers & Backoff',
        difficulty: 'Intermediate',
        estimatedMinutes: 45,
        category: 'Architecture',
        description: `### Designing for Failure
In distributed systems, hardware crashes, slow dependencies, and network blips are normal—design so partial failures never cascade into total outages!

---

### Essential Resilience Patterns
1. **Timeouts**: Never make an outbound HTTP/DB call without a strict timeout—hanging threads exhaust connection pools and crash your service.
2. **Retries with Exponential Backoff + Jitter**: Wait \`base * 2^attempt + random_jitter\` between retries. Without jitter, 10,000 clients retry at the exact same millisecond (retry storm!). Only retry **idempotent** operations.
3. **Circuit Breaker** (Closed → Open → Half-Open):
   - **Closed**: Requests flow normally.
   - **Open**: Failure rate crosses threshold (e.g., >50%) → fail fast immediately (or return cached fallback) without hammering the dying dependency!
   - **Half-Open**: After cooldown, send a few probe requests; if healthy, close the circuit.
4. **Bulkheads**: Isolate thread/connection pools per downstream dependency so a slow Recommendation Service cannot starve the Checkout Service.
5. **Failover (Active–Passive / Active–Active)**: Automatic health-checked promotion of standby replicas or multi-region routing.`,
        takeaways: [
          'Always pair strict timeouts with exponential backoff + jitter—and only retry idempotent requests.',
          'Circuit Breakers stop cascading failures by failing fast and giving degraded dependencies breathing room to recover.',
          'Bulkhead isolation prevents one slow third-party API from exhausting all server threads.'
        ],
        selfCheck: [
          'Why can naive immediate retries actually make a partial outage worse?',
          'Walk through the Closed, Open, and Half-Open states of a Circuit Breaker.'
        ]
      },
      {
        id: 'sd-dist-saga',
        title: 'Distributed Transactions & The Saga Pattern',
        difficulty: 'Advanced',
        estimatedMinutes: 50,
        category: 'Architecture',
        description: `### Why 2-Phase Commit (2PC) Hurts Microservices
Traditional distributed transactions (**2PC**) lock rows across multiple databases until a coordinator confirms every participant can commit. If one service slows down or crashes, locks stay held—killing availability and scalability!

---

### The Saga Pattern
A **Saga** breaks a multi-service business workflow into a sequence of **local ACID transactions**. If step $k$ fails, the Saga executes **Compensating Transactions** to undo steps $k-1 \dots 1$.

#### Example: E-Commerce Checkout Saga
1. \`Order Service\`: Create order (\`PENDING\`)
2. \`Inventory Service\`: Reserve stock
3. \`Payment Service\`: Charge card
4. **If Payment Fails**:
   - Compensate Inventory → Release reserved stock
   - Compensate Order → Mark order \`CANCELLED\`

---

### Choreography vs. Orchestration
- **Choreography (Event-Driven)**: Each service emits events (\`OrderCreated → StockReserved → PaymentCharged\`). Decentralized and loose, but hard to trace as workflows grow complex.
- **Orchestration (Central Coordinator)**: A **Saga Orchestrator** (e.g., Temporal, AWS Step Functions, Durable Functions) explicitly directs each step and triggers compensations on failure. Much easier to monitor, debug, and evolve.`,
        takeaways: [
          'Avoid blocking 2-Phase Commit across microservices; use Sagas with local transactions + compensating actions.',
          'Every step and compensating action in a Saga must be idempotent.',
          'Prefer Orchestration for complex multi-step workflows (payments/fulfillment) and Choreography for simple 2–3 step flows.'
        ],
        selfCheck: [
          'Why is a compensating transaction (e.g., Refund Payment) different from a SQL ROLLBACK?',
          'When would you pick Saga Orchestration over Choreography?'
        ]
      },
      ...extraCh9Lessons,
      ...gauravCh9Lessons
    ]
  },
  {
    id: 'sd-ch10-microservices',
    title: 'Chapter 10: Microservices & Service Mesh',
    estimatedTime: '1 week',
    lessons: [
      {
        id: 'sd-ms-monolith-vs-micro',
        title: 'Monolith vs. Microservices & Database-per-Service',
        difficulty: 'Beginner',
        estimatedMinutes: 40,
        category: 'Architecture',
        description: `### Monolith vs. Microservices
\`\`\`sd-microservices
\`\`\`

| Dimension | Modular Monolith | Microservices |
|---|---|---|
| **Deployment** | Single deployable unit | Independent deploys per service |
| **Scaling** | Scale entire app together | Scale hot services independently |
| **Data** | Shared database + ACID joins | Database-per-service (strict ownership) |
| **Ops Complexity** | Low (great for startups & small teams) | High (distributed tracing, CI/CD, network latency) |

---

### Golden Rules of Microservices
- **Start with a Modular Monolith** until team size or independent scaling needs genuinely justify splitting.
- **Database-per-Service**: Never let Service A reach directly into Service B's database tables—communicate strictly through APIs (REST/gRPC) or Events (Kafka/RabbitMQ).
- **Strangler Fig Pattern**: Migrate legacy monoliths incrementally by routing one domain at a time through an API Gateway to new microservices.`,
        takeaways: [
          'Don\'t start with 20 microservices on Day 1—a well-structured Modular Monolith is faster to build and debug.',
          'Enforce Database-per-Service so teams can evolve schemas and deploy independently.',
          'Use the Strangler Fig Pattern to decompose monoliths safely without big-bang rewrites.'
        ],
        selfCheck: [
          'Why is sharing a single database across multiple microservices considered an anti-pattern?',
          'What organizational and scaling signals indicate it is time to extract a microservice?'
        ]
      },
      {
        id: 'sd-ms-gateway-discovery',
        title: 'API Gateway, Service Discovery & Inter-Service Communication',
        difficulty: 'Intermediate',
        estimatedMinutes: 40,
        category: 'Architecture',
        description: `### API Gateway
A single unified entry point (Kong, Envoy, NGINX, AWS API Gateway, Azure APIM) sitting between clients and internal microservices:
- **Cross-cutting concerns in one place**: Authentication (JWT verification), Rate Limiting, TLS Termination, Request Routing, Response Aggregation (**BFF — Backend for Frontend**), and Logging.

---

### Service Discovery
In cloud/Kubernetes environments, container IPs change constantly on deploys and autoscaling.
- **Client-Side Discovery**: Service queries a registry (Consul, Eureka) and load-balances itself.
- **Server-Side / DNS Discovery** *(Standard in Kubernetes)*: Call \`http://order-service:8080\`; Kubernetes DNS + \`kube-proxy\` (or a **Service Mesh** like Istio/Envoy) automatically routes to healthy pods!

---

### Synchronous vs. Asynchronous Communication
- **Sync (REST / gRPC)**: When the caller needs an immediate answer (e.g., Auth check, Fetch User Profile). Always protect with timeouts & circuit breakers.
- **Async (Kafka / RabbitMQ / Service Bus)**: When decoupling side effects and resilience matter (e.g., Order Placed → Notify + Analytics + Shipping).`,
        takeaways: [
          'Centralize Auth, Rate Limiting, and Routing in an API Gateway so individual services stay focused on business logic.',
          'Use DNS/Kubernetes Service Discovery instead of hardcoding dynamic container IP addresses.',
          'Minimize long chains of synchronous microservice calls—prefer async events wherever immediate response is not required.'
        ],
        selfCheck: [
          'What happens to overall availability if Request A synchronously calls 5 microservices in a chain, each with 99% uptime?',
          'What is the Backend-for-Frontend (BFF) pattern and when is it useful?'
        ]
      },
      {
        id: 'sd-ms-observability',
        title: 'Event-Driven Microservices, Logging & Observability',
        difficulty: 'Intermediate',
        estimatedMinutes: 40,
        category: 'Architecture',
        description: `### The Three Pillars of Observability
When one user click touches 8 microservices, \`console.log\` on individual servers won't save you at 3 AM. You need:

1. **Structured Centralized Logging** (ELK Stack / Loki / Azure Monitor):
   - Emit JSON logs with a shared **\`correlation_id\` / \`trace_id\`** propagated across every HTTP header and Kafka message.
2. **Metrics & Alerting** (Prometheus + Grafana / Datadog):
   - Track the **Four Golden Signals**: **Latency** (p50, p95, p99), **Traffic** (RPS), **Errors** (5xx rate), and **Saturation** (CPU, RAM, DB connections, Queue lag).
3. **Distributed Tracing** (OpenTelemetry + Jaeger / Tempo):
   - Visualizes a waterfall timeline of every span across API Gateway → Service A → Redis → Service B → Postgres so you pinpoint bottlenecks in seconds!

---

### Why p99 Latency Matters More Than Average
An average latency of 50 ms can hide the fact that 1% of your users (often your biggest power users with the largest accounts!) wait 4 seconds. Always track **p95 and p99**!`,
        takeaways: [
          'Propagate a Correlation/Trace ID across every HTTP header and queue message to connect distributed logs.',
          'Monitor the Four Golden Signals (Latency p95/p99, Traffic, Errors, Saturation) instead of average latency alone.',
          'Adopt OpenTelemetry to unify logs, metrics, and distributed traces across polyglot services.'
        ],
        selfCheck: [
          'Why is p99 latency a far better indicator of user pain than average latency?',
          'How does a correlation_id help debug a failed order spanning 4 microservices?'
        ]
      },
      ...extraCh10Lessons,
      ...gauravCh10Lessons
    ]
  },
  {
    id: 'sd-ch11-cloud-hld-lld',
    title: 'Chapter 11: Cloud Architecture, HLD vs. LLD & Full Flow',
    estimatedTime: '1 week',
    lessons: [
      {
        id: 'sd-cloud-docker-k8s-azure',
        title: 'Cloud Architecture: Docker, Kubernetes & Azure Patterns',
        difficulty: 'Intermediate',
        estimatedMinutes: 45,
        category: 'Architecture',
        description: `### Containers & Docker
- **Docker** packages your app + runtime + dependencies into an immutable, lightweight container image—eliminating *"it works on my machine"* issues.
- Best practices: multi-stage builds, non-root users, small base images, and externalized config via environment variables / secret managers.

---

### Kubernetes (K8s) Essentials
Orchestrates containers across a cluster of machines:
- **Pod**: Smallest deployable unit (usually 1 container).
- **Deployment & ReplicaSet**: Maintains desired replica count and enables zero-downtime **Rolling Updates / Rollbacks**.
- **Service & Ingress**: Stable internal DNS load balancing and external L7 HTTP routing.
- **HPA (Horizontal Pod Autoscaler)**: Automatically scales pods based on CPU/memory/custom queue metrics.

---

### Cloud Building Blocks (Azure / AWS Equivalent)
| Layer | Azure Service | AWS Equivalent |
|---|---|---|
| Containers / K8s | AKS / Container Apps | EKS / ECS |
| Object Storage | Azure Blob Storage | Amazon S3 |
| Managed SQL | Azure Database for PostgreSQL | Amazon RDS / Aurora |
| Cache | Azure Cache for Redis | ElastiCache |
| Messaging | Azure Service Bus / Event Hubs | SQS / SNS / MSK |
| CDN / Edge | Azure Front Door | CloudFront |`,
        takeaways: [
          'Docker standardizes packaging; Kubernetes automates scheduling, self-healing, rolling deploys, and autoscaling.',
          'Prefer managed cloud services (Managed Postgres, Managed Redis, Blob/S3, Service Bus) to focus engineering time on product logic.',
          'Design across multiple Availability Zones (AZs) for high availability and automatic failover.'
        ],
        selfCheck: [
          'What happens in Kubernetes if a pod crashes or a worker node loses power?',
          'How do Rolling Updates achieve zero-downtime deployments when paired with Readiness Probes?'
        ]
      },
      {
        id: 'sd-hld-vs-lld',
        title: 'High-Level Design (HLD) vs. Low-Level Design (LLD)',
        difficulty: 'Intermediate',
        estimatedMinutes: 45,
        category: 'Concept',
        description: `### HLD vs. LLD Comparison
| Aspect | High-Level Design (HLD) | Low-Level Design (LLD) |
|---|---|---|
| **Focus** | System architecture & infrastructure | Class architecture & modular code |
| **Building Blocks** | Load balancers, API gateways, microservices, DBs, Redis, Kafka, CDN | Classes, interfaces, methods, design patterns, DB schemas |
| **Goal** | Scalability, availability, latency, fault tolerance | Maintainability, extensibility, clean OOP, testability |
| **Diagrams** | Architecture & data-flow diagrams | UML Class & Sequence diagrams |

---

### Core LLD Foundations
- **SOLID Principles**:
  - **S**ingle Responsibility • **O**pen/Closed • **L**iskov Substitution • **I**nterface Segregation • **D**ependency Inversion.
- **High-Impact Design Patterns**:
  - **Strategy** (swappable pricing, payment gateways, rate-limiting algorithms)
  - **Factory** (clean object creation)
  - **Observer / Pub-Sub** (event notifications)
  - **Singleton** (shared DB connection pool / config)
  - **Decorator** (logging, caching, retry wrappers)
  - **State** (Order lifecycle: \`PENDING → PAID → SHIPPED → DELIVERED\`)`,
        takeaways: [
          'HLD designs the distributed boxes and arrows (scale & reliability); LLD designs the clean classes, interfaces, and patterns inside each box.',
          'Master Strategy, Factory, Observer, Decorator, and State patterns—they cover 80% of backend LLD interviews.',
          'Apply SOLID principles so adding a new payment provider or notification channel doesn\'t rewrite existing code.'
        ],
        selfCheck: [
          'Which design pattern best models switching between Stripe, PayPal, and UPI at runtime?',
          'How do HLD and LLD complement each other when building a Parking Lot vs. designing Uber?'
        ]
      },
      {
        id: 'sd-complete-flow',
        title: 'Complete End-to-End System Architecture Flow',
        difficulty: 'Intermediate',
        estimatedMinutes: 35,
        category: 'Architecture',
        description: `### Tracing a Real Production Request
Here is how all the building blocks you have learned come together in a modern scalable web backend:

\`\`\`sd-full-architecture
\`\`\`

---

### Step-by-Step Request Lifecycle
1. **Client / Browser** resolves DNS and hits the nearest **CDN Edge** for static assets, images, and videos.
2. Dynamic API requests hit the **Load Balancer** (TLS termination, health checks, L4/L7 traffic distribution).
3. The **API Gateway** verifies Auth (JWT/OAuth2), applies **Redis Rate Limiting**, attaches a \`trace_id\`, and routes to the right microservice.
4. **Stateless Backend Microservices** check **Redis Cache** first:
   - On cache hit → return in < 5 ms.
   - On cache miss → query **Read Replicas** for reads or **Primary DB (Sharded)** for writes, then populate Redis with TTL.
5. Non-blocking side effects (emails, notifications, search indexing, analytics) are published to a **Message Queue (Kafka / RabbitMQ / Service Bus)** for async background workers.`,
        takeaways: [
          'Every layer solves a specific bottleneck: CDN (media/latency), LB (traffic/failover), Gateway (auth/limits), Cache (hot reads), Replicas/Shards (DB scale), Queue (async decoupling).',
          'You don\'t add every box on Day 1—evolve into this architecture as traffic and team size grow.',
          'Keep this mental template ready—it is the backbone of almost every HLD interview!'
        ],
        selfCheck: [
          'Walk through what happens to a request when Redis goes down in this architecture.',
          'Which components in this diagram handle static media vs. synchronous writes vs. asynchronous notifications?'
        ]
      },
      ...gauravCh11Lessons
    ]
  },
  {
    id: 'sd-ch12-case-studies',
    title: 'Chapter 12: Real-World System Design Case Studies (19 Projects)',
    estimatedTime: '3–4 weeks',
    lessons: [
      {
        id: 'sd-cs-url-shortener',
        title: 'Project 1: Design a URL Shortener (TinyURL / Bitly)',
        difficulty: 'Beginner',
        estimatedMinutes: 55,
        category: 'Case Study',
        description: `### 1. Requirements
- **Functional**: Shorten a long URL (\`POST /api/v1/shorten\`), redirect short URL to original (\`GET /{shortCode}\`), optional custom alias & expiry.
- **Non-Functional**: Read-heavy (100:1), redirect latency < 20 ms, high availability (AP), short codes must never collide.

---

### 2. Core Design Decisions
- **Short Code Generation (7 chars Base62 \`[a-zA-Z0-9]\`)**: $62^7 \approx 3.5\text{ trillion}$ unique URLs!
  - **Best Approach**: Generate a unique 64-bit ID (Snowflake / DB counter ranges allocated per app node via ZooKeeper/Redis) and encode to Base62—zero collisions, no DB lookup needed to check uniqueness!
- **301 vs. 302 Redirect**:
  - \`301 Moved Permanently\`: Browser caches redirect (lowest server load, **cannot** track repeat clicks).
  - \`302 Found\`: Browser always hits your server (enables click analytics).
- **Storage & Caching**:
  - Table: \`urls(short_code PK, long_url, user_id, created_at, expires_at)\`.
  - Put **Redis** in front of the DB (caches hot 20% URLs → 90%+ cache hit rate).
  - Log click events asynchronously to **Kafka** for analytics aggregation.`,
        takeaways: [
          'Base62 encoding of a distributed unique ID (Snowflake or pre-allocated ID ranges) avoids hash collision retries.',
          'Choose 302 redirects if click analytics matter, or 301 to minimize server load.',
          'Redis absorbs the 100:1 read load while Kafka decouples click-analytics writes.'
        ],
        selfCheck: [
          'How many unique URLs can a 7-character Base62 code represent?',
          'How would you prevent one malicious user from exhausting your URL shortener API?'
        ]
      },
      {
        id: 'sd-cs-ecommerce',
        title: 'Project 2: Design an E-Commerce System (Amazon / Flipkart)',
        difficulty: 'Beginner',
        estimatedMinutes: 65,
        category: 'Case Study',
        description: `### 1. Core Microservices
- **Catalog & Search Service**: Product details in MongoDB/Postgres + **Elasticsearch** for fast faceted search & typo tolerance + **CDN** for product images.
- **Cart Service**: Fast ephemeral reads/writes stored in **Redis** (backed by DB for logged-in persistence).
- **Inventory Service (Strong Consistency — CP)**: Prevents overselling!
- **Order & Payment Service**: Orchestrates checkout with **Idempotency Keys** and **Saga** compensations.

---

### 2. Solving the Flash-Sale Overselling Problem
When 50,000 users click "Buy Now" for 100 phones:
- Use an atomic **Inventory Reservation** with TTL (e.g., hold item for 10 mins during checkout):
  \`UPDATE inventory SET available = available - 1 WHERE product_id = $1 AND available >= 1;\`
- Or use **Redis atomic Lua decrement** during extreme flash sales and persist asynchronously to the Orders DB.
- If payment fails or times out after 10 minutes, a scheduled job / Saga releases the reserved stock automatically.`,
        takeaways: [
          'Split browse/search (AP, heavily cached + Elasticsearch + CDN) from inventory/checkout (CP, strict consistency).',
          'Prevent overselling with atomic conditional updates or short-TTL inventory reservations.',
          'Use Idempotency Keys on checkout and Saga compensation to release stock if payment fails.'
        ],
        selfCheck: [
          'Why should Product Search use Elasticsearch while Inventory & Orders use PostgreSQL?',
          'What happens if a user reserves the last item in stock and then closes their browser without paying?'
        ]
      },
      {
        id: 'sd-cs-whatsapp',
        title: 'Project 3: Design WhatsApp (Real-Time Messaging)',
        difficulty: 'Intermediate',
        estimatedMinutes: 75,
        category: 'Case Study',
        description: `### 1. Core Architecture
- **Persistent Connections**: Clients maintain bi-directional **WebSockets** to horizontally scaled **Chat Gateway Servers**.
- **Session Registry (Redis)**: Maps \`user_id → gateway_server_id\` so the system knows which server holds a recipient's live socket.
- **Message Routing**:
  - User A sends message → Gateway 1 persists message + generates time-ordered ID (Snowflake) → looks up User B in Redis:
    - **Online**: Forwards via internal RPC / Redis Pub/Sub / Kafka to Gateway 2 → pushes over WebSocket → returns Delivered (✓✓) ack!
    - **Offline**: Stores in Undelivered Inbox + triggers Push Notification (APNs / FCM); syncs on reconnect.

---

### 2. Storage & Group Chats
- **Chat Storage**: Wide-column store (**Cassandra / ScyllaDB**) partitioned by \`(conversation_id, message_id DESC)\` for massive write throughput and fast recent-history pagination.
- **Media (Photos/Videos)**: Uploaded directly to **Object Storage (S3/Blob)** via pre-signed URLs and served through **CDN**; only the encrypted media URL travels in the chat message.
- **Presence ("Online / Last Seen")**: Lightweight heartbeats every 15–30s updating Redis TTL keys (fan-out lazily to active chat partners to avoid broadcast storms).`,
        takeaways: [
          'Use WebSocket Gateways + a Redis Session Registry + Pub/Sub/Kafka to route messages across servers.',
          'Store chat history in Cassandra/ScyllaDB clustered by (conversation_id, message_id) for massive write scale.',
          'Never push raw video/image blobs through WebSocket servers—use pre-signed Object Storage URLs + CDN.'
        ],
        selfCheck: [
          'How do single tick (Sent), double tick (Delivered), and blue tick (Read) map to backend acknowledgments?',
          'Why do group chats cap size (e.g., 1,024 members) for fan-out efficiency?'
        ]
      },
      {
        id: 'sd-cs-instagram',
        title: 'Project 4: Design Instagram (Photo Sharing & News Feed)',
        difficulty: 'Intermediate',
        estimatedMinutes: 75,
        category: 'Case Study',
        description: `### 1. Photo Upload & Delivery
- Client uploads photo via pre-signed URL to **Object Storage (S3 / Azure Blob)**.
- Async **Media Worker** (via Kafka) generates multiple resolutions (thumbnail, mobile, HD) and serves them globally via **CDN**.
- Metadata (\`post_id\`, \`user_id\`, \`caption\`, \`media_url\`, \`created_at\`) stored in sharded Postgres / DynamoDB.

---

### 2. News Feed Generation — The Core Trade-off
1. **Fan-Out on Write (Push Model)**:
   - When Alice posts, a background worker pushes \`post_id\` into the **Redis Feed Cache** of every follower.
   - **Pros**: Ultra-fast feed reads ($O(1)$ read from Redis!).
   - **Cons**: **Celebrity problem**—if a user with 50M followers posts, writing to 50M Redis lists stalls the queue!
2. **Fan-Out on Read (Pull Model)**:
   - Fetch recent posts from everyone the user follows at read time and merge.
   - **Pros**: Zero write amplification for celebrities.
   - **Cons**: Slower feed load time.
3. **Hybrid Approach** *(What Instagram/X actually use)*:
   - Use **Push** for regular users (< 10k followers) and **Pull + Merge** at read time for celebrities!`,
        takeaways: [
          'Combine Object Storage + Async Image Resizing + CDN for fast global photo delivery.',
          'Use a Hybrid News Feed: Fan-out-on-Write (Push to Redis) for regular users + Fan-out-on-Read (Pull) for celebrities.',
          'Paginate feeds with Cursor-Based Pagination so newly arriving posts never cause duplicates.'
        ],
        selfCheck: [
          'Why does pure Fan-Out-on-Write break down for a celebrity with 100 million followers?',
          'How would you store and quickly count likes on a viral post receiving 10,000 likes/second?'
        ]
      },
      {
        id: 'sd-cs-uber',
        title: 'Project 5: Design Uber (Geospatial Matching & Real-Time Tracking)',
        difficulty: 'Intermediate',
        estimatedMinutes: 75,
        category: 'Case Study',
        description: `### 1. Real-Time Location Ingestion
- Millions of active drivers send \`(driver_id, lat, lng, timestamp)\` every 3–5 seconds over WebSocket / HTTP.
- Don't hammer a relational DB with millions of GPS updates/sec! Store live driver locations in **in-memory geospatial indexes** (**Redis GEO / Geohash / QuadTree / H3 Hexagons**).

---

### 2. Spatial Indexing (Geohash / Uber H3 / QuadTree)
- **Geohash / H3 Hexagons**: Divide Earth into grid cells with string/int IDs. Finding nearby drivers becomes a fast lookup in the rider's cell + its 6–8 neighboring cells!
- **QuadTree**: Recursively subdivides dense city areas into smaller quadrants while keeping sparse rural areas coarse.

---

### 3. Dispatch & Double-Booking Prevention
- **Matching Engine**: Fetches nearby available drivers → calls **ETA Service** (routing graph + live traffic) → ranks candidates → offers ride sequentially with a 15-second timeout.
- **State Machine + Locking**: Acquire a short distributed lock on \`driver_id\` (Redis/DB atomic state transition \`AVAILABLE → OFFERED → ACCEPTED\`) so two riders are **never** matched to the same driver simultaneously!`,
        takeaways: [
          'Ingest high-frequency GPS pings into in-memory spatial indexes (H3 / Geohash / QuadTree), not disk-bound SQL tables.',
          'Query the rider\'s spatial cell plus neighboring cells to handle boundary edge cases.',
          'Use atomic state transitions / distributed locks so one driver is never dispatched to two riders at once.'
        ],
        selfCheck: [
          'Why must a Geohash search also query the 8 surrounding cells instead of only the rider\'s exact cell?',
          'How does Uber handle a surge of ride requests right after a stadium concert ends?'
        ]
      },
      {
        id: 'sd-cs-youtube',
        title: 'Project 6: Design YouTube (Video Streaming at Global Scale)',
        difficulty: 'Advanced',
        estimatedMinutes: 80,
        category: 'Case Study',
        description: `### 1. Video Upload & Distributed Transcoding Pipeline
- **Chunked Resumable Uploads**: Client splits a 4 GB video into small chunks and uploads directly to **Raw Object Storage (S3/Blob)** so dropped Wi-Fi resumes cleanly.
- **DAG Transcoding Pipeline (via Kafka)**:
  - Split video into GOP segments → transcode segments **in parallel** across worker pools into multiple resolutions (\`360p, 720p, 1080p, 4K\`) & codecs (\`H.264, VP9, AV1\`) + generate thumbnails + run copyright/safety checks.
  - Store encoded chunks in **Encoded Object Storage** and mark video \`PUBLISHED\` in Metadata DB.

---

### 2. Adaptive Bitrate Streaming (HLS / DASH) + CDN
- Videos are served as tiny 2–6 second segments via **HLS / MPEG-DASH**.
- The player continuously measures bandwidth and dynamically switches quality mid-video without re-buffering!
- **Global CDN** serves 95%+ of video traffic from edge PoPs (hot viral videos stay pinned at the edge; long-tail videos pull from origin on demand).`,
        takeaways: [
          'Decouple Video Upload (write-heavy async DAG pipeline) from Video Streaming (read-heavy global CDN delivery).',
          'Parallel segment transcoding cuts encoding time from hours to minutes.',
          'HLS/MPEG-DASH Adaptive Bitrate Streaming adapts smoothly to fluctuating user bandwidth.'
        ],
        selfCheck: [
          'Why is a video split into small chunks before transcoding instead of transcoding the entire file on one server?',
          'How do you avoid serving cold, rarely-watched videos from expensive CDN edge RAM?'
        ]
      },
      {
        id: 'sd-cs-payment',
        title: 'Project 7: Design a Payment System (Stripe / PayPal)',
        difficulty: 'Advanced',
        estimatedMinutes: 80,
        category: 'Case Study',
        description: `### 1. Non-Negotiable Principles
In payments, **correctness beats everything** (strict CP, zero lost money, zero double charges, 100% auditability).

---

### 2. Core Components
- **Payment Service**: Validates request, enforces **Idempotency Key** uniqueness, writes payment record (\`INITIATED\`), calls external **PSP (Payment Service Provider — Stripe/Visa/Bank)**, updates status via webhook.
- **Double-Entry Ledger (Immutable Append-Only SQL Table)**:
  - Every movement of money writes **two balanced entries** (a **Debit** from Account A and an equal **Credit** to Account B) in one **ACID transaction**!
  - Never \`UPDATE\` or \`DELETE\` ledger rows—refunds insert reversing entries so the audit trail is mathematically verifiable.
- **Wallet / Account Balances**: Protected with row-level locks (\`SELECT ... FOR UPDATE\`) or optimistic concurrency (\`version\` column).

---

### 3. Handling Partial Failures & Reconciliation
- **Webhooks + Async Polling**: Networks drop between your server and the bank—rely on idempotent PSP webhooks plus a background poller for stuck \`PENDING\` payments.
- **Daily Reconciliation Job**: Compares your internal Ledger against the PSP's daily settlement file and flags any discrepancy immediately!`,
        takeaways: [
          'Use an immutable Double-Entry Ledger in an ACID SQL database so every cent is traceable and balanced.',
          'Enforce Idempotency Keys end-to-end (Client → Payment Service → PSP) to guarantee zero double-charging on retries.',
          'Always build automated Reconciliation pipelines to catch mismatches between your ledger and external banks/PSPs.'
        ],
        selfCheck: [
          'Why must a payment ledger be append-only instead of simply running UPDATE accounts SET balance = balance - 50?',
          'What happens if the bank charges the card, but the HTTP response times out before reaching your server?'
        ]
      },
      {
        id: 'sd-cs-chatgpt',
        title: 'Project 8: Design a ChatGPT-Like AI System',
        difficulty: 'Advanced',
        estimatedMinutes: 80,
        category: 'Case Study',
        description: `### 1. Architecture Overview
Serving LLMs is **GPU-compute-bound**, not CPU-bound!
- **API Gateway**: Auth, per-tier **Token-Based Rate Limiting** (requests/min + tokens/min via Redis), prompt safety filters.
- **Chat Orchestrator Service**: Loads conversation history (Postgres/Cassandra + Redis hot context window), constructs prompt, routes to Inference Cluster, and streams tokens back to the user via **Server-Sent Events (SSE)**.
- **Inference Queue & Scheduler**: Buffers burst traffic and groups prompts using **Continuous Batching** so GPUs stay saturated rather than sitting idle between tokens.

---

### 2. GPU Serving & Scaling Optimizations
- **Prefill vs. Decode Phases**: Prompt processing (Prefill) is compute-bound; generating tokens one-by-one (Decode) is GPU memory-bandwidth-bound.
- **KV Cache & PagedAttention (vLLM)**: Caches attention key/value tensors across tokens so previous prompt tokens aren't recomputed on every output token!
- **Model Routing & Semantic Caching**: Route simple queries to smaller/faster models, cache repeated identical queries, and stream tokens immediately so **Time-To-First-Token (TTFT)** feels instant.`,
        takeaways: [
          'Use Server-Sent Events (SSE) to stream generated tokens live and minimize perceived latency (TTFT).',
          'Enforce token-aware rate limiting (not just request count) because long prompts consume vastly more GPU compute.',
          'Continuous Batching and KV Cache (PagedAttention) are essential to keep expensive GPU clusters highly utilized.'
        ],
        selfCheck: [
          'Why is SSE preferred over waiting for the entire LLM response before replying to the browser?',
          'Why does request-count rate limiting alone fail to protect an LLM backend?'
        ]
      },
      ...extraCh12CaseStudies,
      ...gauravCh12CaseStudies
    ]
  },
  bigTechChapter,
  {
    id: 'sd-ch13-interview-resources',
    title: 'Chapter 14: Interview Approach, Study Routine & Resources',
    estimatedTime: 'Ongoing',
    lessons: [
      {
        id: 'sd-interview-framework',
        title: 'The 10-Step System Design Interview Framework',
        difficulty: 'Intermediate',
        estimatedMinutes: 40,
        category: 'Interview',
        description: `### How to Approach Any System Design Interview (45–60 min)
Always follow a calm, structured, top-down framework instead of jumping straight into technologies:

1. **Understand the Requirements (5 min)**: Ask clarifying questions—who are the users, what is in scope vs. out of scope?
2. **Identify Functional Requirements**: Core 3–5 user-facing features (MVP first!).
3. **Identify Non-Functional Requirements**: Scale (DAU), latency targets, CP vs. AP, durability, security.
4. **Estimate Traffic & Storage (3 min)**: Back-of-the-envelope QPS (read vs. write), storage (5 yrs), bandwidth, cache RAM.
5. **Design the APIs (5 min)**: Define key REST/gRPC/WebSocket endpoints, payloads, pagination, and idempotency keys.
6. **Design the Database Schema (5 min)**: Pick SQL vs. NoSQL, core tables/entities, primary keys, and critical indexes.
7. **Draw the High-Level Architecture (10 min)**: Client → CDN → LB → API Gateway → Services → DB.
8. **Add Caching & Load Balancing (5 min)**: Place Redis (cache strategy + invalidation), Read Replicas, and L4/L7 LB.
9. **Handle Scalability & Failures (10 min)**: Sharding strategy, async Message Queues/DLQ, Circuit Breakers, Replication failover, Hotspots.
10. **Discuss Trade-offs & Bottlenecks (5 min)**: Explicitly state *why* you chose X over Y, what breaks at 10× traffic, and how you monitor p99 latency & errors.

---

### Tailored Advice for Backend Engineers
If you already have hands-on experience with **Node.js, Python, PostgreSQL, Redis, and microservices**, don't spend too long on basic CRUD APIs—invest your deepest energy in **Distributed Systems, Sharding, Load Balancing, Failure Modes, and Real-World Case Studies**.`,
        takeaways: [
          'Always clarify requirements and estimate QPS/storage before drawing architecture boxes.',
          'Senior-level answers stand out by proactively discussing bottlenecks, failure modes, and explicit trade-offs.',
          'Practice drawing architectures out loud under a 45-minute timer across all 8 case studies in Chapter 12.'
        ],
        selfCheck: [
          'Why is jumping immediately into "Let\'s use Kafka and Kubernetes" a red flag in the first 2 minutes of an interview?',
          'Which 3 trade-offs would you highlight after finishing your URL Shortener or WhatsApp design?'
        ]
      },
      {
        id: 'sd-routine-resources',
        title: 'Weekday/Weekend Study Schedule & Recommended Resources',
        difficulty: 'Beginner',
        estimatedMinutes: 25,
        category: 'Interview',
        description: `### Recommended Daily Study Split
When studying **2 hours on weekdays** and **4 hours on weekends** (~18 hrs/week):

#### Weekdays — 2 Hours
| Activity | Time |
|---|---|
| Learn theoretical concepts | 40 min |
| Understand architecture diagrams | 30 min |
| Practical implementation / mini-prototype | 40 min |
| Active recall & revision | 10 min |

#### Weekends — 4 Hours / Day
| Activity | Time |
|---|---|
| Learn advanced distributed concepts | 1 hour |
| Design a full real-world system on whiteboard/paper | 1.5 hours |
| Practical implementation (Redis, Kafka, Docker, Load Test) | 1 hour |
| Review trade-offs & revision | 30 min |

---

### Confidence Milestones
- **1 Month**: Solid basic understanding of core components & terminology
- **2 Months**: Intermediate system design (caching, sharding, queues, microservices)
- **3–4 Months**: Interview-ready across real-world large-scale systems
- **6+ Months**: Deep staff-level distributed systems & production architecture mastery

---

### Recommended Learning Resources
- **Gaurav Sen System Design Playlist** (Included in Notes PDF tab): [YouTube Playlist](https://www.youtube.com/watch?v=SqcXvc3ZmRU&list=PLMCXHnjXnTnvo6alSjVkgxV-VH6EPyvoX)
- **System Design Primer** (Free GitHub guide): https://github.com/donnemartin/system-design-primer
- **System Design Handbook**: https://www.systemdesignhandbook.com/
- **ByteByteGo** (Visual architecture breakdowns): https://bytebytego.com/
- **Martin Fowler** (Microservices, Patterns & Architecture): https://martinfowler.com/
- **Microsoft Azure Architecture Center**: https://learn.microsoft.com/en-us/azure/architecture/
- **Samir Paul System Design Notes**: https://samirpaulb.github.io/posts/system-design/

### Classic Books & Must-Read Papers
- *Designing Data-Intensive Applications (DDIA)* — Martin Kleppmann
- *System Design Interview (Vol. 1 & 2)* — Alex Xu
- **Foundational Papers**: Amazon Dynamo, Google MapReduce, Google Bigtable, Raft Consensus`,
        takeaways: [
          'Combine theory (40%) with diagramming & hands-on implementation (60%)—building small Redis/Kafka/Docker demos cements concepts permanently.',
          'Use the Study Plan tab in this System Design service to switch between Rapid (14d), 1-Month, 2-Month, and 3-Month schedules.',
          'Bookmark weak topics and revisit them weekly using active recall.'
        ],
        selfCheck: [
          'Which hands-on mini-project (e.g., Redis rate limiter, Kafka consumer with DLQ, NGINX load balancer) will you build first this weekend?'
        ]
      }
    ]
  }
];

export const sdLessons: SdLesson[] = sdChapters.flatMap((ch) => ch.lessons);

export interface SdLessonMeta {
  lesson: SdLesson;
  globalIndex: number;
  chapterId: string;
  chapterTitle: string;
  chapterIndex: number; // 1-based
  lessonIndexInChapter: number; // 1-based
  chapterLessonCount: number;
}

export const sdLessonMetaMap: ReadonlyMap<string, SdLessonMeta> = (() => {
  const map = new Map<string, SdLessonMeta>();
  let globalIndex = 0;
  sdChapters.forEach((ch, chIdx) => {
    ch.lessons.forEach((lesson, lessonIdx) => {
      map.set(lesson.id, {
        lesson,
        globalIndex,
        chapterId: ch.id,
        chapterTitle: ch.title,
        chapterIndex: chIdx + 1,
        lessonIndexInChapter: lessonIdx + 1,
        chapterLessonCount: ch.lessons.length,
      });
      globalIndex++;
    });
  });
  return map;
})();

export const SD_COURSE_STATS = {
  totalChapters: sdChapters.length,
  totalLessons: sdLessons.length,
  beginnerCount: sdLessons.filter((l) => l.difficulty === 'Beginner').length,
  intermediateCount: sdLessons.filter((l) => l.difficulty === 'Intermediate').length,
  advancedCount: sdLessons.filter((l) => l.difficulty === 'Advanced').length,
  caseStudyCount: sdLessons.filter((l) => l.category === 'Case Study').length,
  totalMinutes: sdLessons.reduce((sum, l) => sum + l.estimatedMinutes, 0),
} as const;
