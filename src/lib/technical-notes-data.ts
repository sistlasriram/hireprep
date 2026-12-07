export interface TechnicalNoteSeed {
  category: string;
  title: string;
  topic: string;
  summary: string;
  content: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  tags: string[];
}

export const TECHNICAL_NOTES_DATA: TechnicalNoteSeed[] = [
  // ================= 1. DBMS & SQL =================
  {
    category: 'DBMS & SQL',
    title: 'ACID Properties & Transaction Isolation Levels',
    topic: 'Transactions & Concurrency',
    summary: 'Core transaction guarantees (Atomicity, Consistency, Isolation, Durability) and anomalies prevented by each SQL isolation level.',
    difficulty: 'Medium',
    tags: ['DBMS', 'ACID', 'Isolation', 'Concurrency'],
    content: `1. ACID Guarantees
- Atomicity: All operations in a transaction succeed together or roll back completely (via Undo/Write-Ahead Log).
- Consistency: Every committed transaction moves the database from one valid state to another, preserving constraints and triggers.
- Isolation: Concurrent transactions do not corrupt each other's intermediate state.
- Durability: Once committed, changes survive crashes using WAL (Write-Ahead Logging).

2. Read Anomalies & Isolation Levels
- Dirty Read: Reading uncommitted data from another transaction that may roll back.
- Non-Repeatable Read: Re-reading a row yields different values because another committed transaction updated it.
- Phantom Read: Re-running a range query returns new rows inserted by another committed transaction.

Isolation Levels (Lowest -> Highest):
- Read Uncommitted: Allows Dirty, Non-Repeatable, and Phantom reads.
- Read Committed (PostgreSQL/Oracle default): Prevents Dirty Reads.
- Repeatable Read (MySQL InnoDB default): Prevents Dirty & Non-Repeatable Reads (InnoDB gap locks also prevent Phantoms).
- Serializable: Full strict ordering; prevents all three anomalies at the cost of lower concurrency.`,
  },
  {
    category: 'DBMS & SQL',
    title: 'Database Normalization: 1NF, 2NF, 3NF & BCNF',
    topic: 'Schema Design',
    summary: 'Eliminating insertion, update, and deletion anomalies through functional dependency decomposition.',
    difficulty: 'Medium',
    tags: ['DBMS', 'Normalization', 'BCNF', 'Schema'],
    content: `1. Why Normalize?
Reduces data redundancy and prevents Insert, Update, and Delete anomalies.

2. Normal Forms Step-by-Step
- 1NF (First Normal Form): Every column holds atomic (indivisible) values; no repeating groups or arrays.
- 2NF (Second Normal Form): Must be in 1NF + NO Partial Dependency (no non-prime attribute depends on only a proper subset of a composite candidate key).
- 3NF (Third Normal Form): Must be in 2NF + NO Transitive Dependency (non-prime attribute cannot depend on another non-prime attribute: A -> B -> C).
- BCNF (Boyce-Codd Normal Form): Stronger 3NF — for every non-trivial functional dependency X -> Y, X MUST be a superkey.

3. Interview Tip
BCNF eliminates all redundancy caused by functional dependencies, whereas 3NF preserves all dependencies if BCNF cannot.`,
  },
  {
    category: 'DBMS & SQL',
    title: 'B+ Tree Indexing & SQL Query Optimization',
    topic: 'Indexing & Internals',
    summary: 'How B+ Trees power O(log N) range queries, clustered vs non-clustered indexes, and EXPLAIN plans.',
    difficulty: 'Hard',
    tags: ['DBMS', 'B+ Tree', 'Indexing', 'Performance'],
    content: `1. Why B+ Trees Instead of Hash Tables or Binary Trees?
- High fan-out keeps tree height shallow (3-4 levels for millions of rows), minimizing disk I/O.
- All actual record pointers/data live in leaf nodes, which are linked sequentially as a doubly linked list — making range queries (BETWEEN, >, <, ORDER BY) ultra-fast.

2. Clustered vs Non-Clustered Index
- Clustered Index: Physically sorts the table rows on disk in index order (1 per table, usually Primary Key).
- Non-Clustered (Secondary) Index: Separate structure storing key + pointer (PK) to the row; requires a double lookup unless it is a Covering Index.

3. Query Optimization Rules
- Avoid SELECT *; fetch only needed columns to leverage Covering Indexes.
- Follow the Leftmost Prefix Rule for composite indexes (INDEX(a, b, c) accelerates (a), (a,b), (a,b,c), not (b,c)).
- Avoid wrapping indexed columns in functions (e.g. WHERE YEAR(created_at) = 2026 disables index use).`,
  },
  {
    category: 'DBMS & SQL',
    title: 'SQL Joins, Window Functions & CTEs Cheat Sheet',
    topic: 'SQL Queries',
    summary: 'Practical patterns for INNER/LEFT joins, GROUP BY vs HAVING, RANK/DENSE_RANK, and Common Table Expressions.',
    difficulty: 'Easy',
    tags: ['SQL', 'Joins', 'Window Functions', 'CTE'],
    content: `1. SQL Execution Order (Logical)
FROM / JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> DISTINCT -> ORDER BY -> LIMIT.
- WHERE filters individual rows BEFORE grouping.
- HAVING filters aggregated groups AFTER GROUP BY.

2. Window Functions (Do NOT collapse rows like GROUP BY)
- ROW_NUMBER(): Unique sequential integer (1, 2, 3, 4).
- RANK(): Gaps on ties (1, 2, 2, 4).
- DENSE_RANK(): No gaps on ties (1, 2, 2, 3).

Example (Nth Highest Salary per Department):
WITH Ranked AS (
  SELECT name, dept_id, salary,
         DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk
  FROM employees
)
SELECT name, dept_id, salary FROM Ranked WHERE rnk = 2;`,
  },

  // ================= 2. OPERATING SYSTEMS =================
  {
    category: 'Operating Systems',
    title: 'CPU Scheduling Algorithms & Convoy Effect',
    topic: 'Process Management',
    summary: 'Comparing FCFS, SJF, SRTF, Round Robin, and Multilevel Feedback Queues with turnaround/waiting time tradeoffs.',
    difficulty: 'Easy',
    tags: ['OS', 'Scheduling', 'FCFS', 'Round Robin'],
    content: `1. Key Metrics
- Turnaround Time (TAT) = Completion Time - Arrival Time.
- Waiting Time (WT) = TAT - Burst Time.
- Response Time = First CPU allocation - Arrival Time.

2. Algorithms Comparison
- FCFS (Non-preemptive): Simple FIFO, but suffers from the Convoy Effect (short CPU-burst processes stuck behind one long CPU-bound process).
- SJF / SRTF (Shortest Remaining Time First): Provably minimizes average waiting time, but can cause Starvation for long processes and requires burst prediction.
- Round Robin (Preemptive): Uses fixed time quantum q. Ideal for time-sharing & responsiveness. If q is too large -> degrades to FCFS; if too small -> high context-switch overhead.
- Multilevel Feedback Queue (MLFQ): Dynamically adjusts process priority based on CPU vs I/O behavior (used in modern OS kernels).`,
  },
  {
    category: 'Operating Systems',
    title: 'Deadlocks: Coffman Conditions & Banker’s Algorithm',
    topic: 'Deadlock Handling',
    summary: 'The 4 necessary conditions for deadlock, prevention/avoidance strategies, and Resource Allocation Graphs.',
    difficulty: 'Medium',
    tags: ['OS', 'Deadlock', 'Coffman', 'Bankers'],
    content: `1. Four Necessary Coffman Conditions (All 4 must hold simultaneously)
1. Mutual Exclusion: At least one resource is non-shareable.
2. Hold and Wait: A process holds at least one resource while waiting for others.
3. No Preemption: Resources cannot be forcibly taken away.
4. Circular Wait: A closed chain of processes each waiting for a resource held by the next.

2. Handling Strategies
- Prevention: Break any one of the 4 conditions (e.g., enforce global resource ordering to break Circular Wait).
- Avoidance: Banker's Algorithm checks if granting a request leaves the system in a Safe State.
- Detection & Recovery: Run cycle detection on Wait-For Graph and terminate or roll back processes.`,
  },
  {
    category: 'Operating Systems',
    title: 'Virtual Memory, Paging, TLB & Page Replacement',
    topic: 'Memory Management',
    summary: 'How MMU and TLB translate virtual addresses, handle page faults, and avoid Thrashing.',
    difficulty: 'Medium',
    tags: ['OS', 'Paging', 'Virtual Memory', 'LRU'],
    content: `1. Virtual Memory & Address Translation
- Virtual Address = [Page Number (p) | Page Offset (d)].
- MMU translates p -> Frame Number (f) using the Page Table.
- TLB (Translation Lookaside Buffer): Fast hardware associative cache for page table entries. Effective Access Time = hit_ratio * (TLB + mem) + miss_ratio * (TLB + 2*mem).

2. Page Replacement Algorithms
- Optimal (Belady): Replaces page not used for longest future duration (theoretical benchmark).
- FIFO: Simple queue, but suffers from Belady's Anomaly (more frames can cause MORE page faults!).
- LRU (Least Recently Used): Stack/counter-based, no Belady's Anomaly, approximates Optimal well.

3. Thrashing
Occurs when the working set of active processes exceeds physical RAM, causing continuous page faults and near-zero CPU utilization.`,
  },
  {
    category: 'Operating Systems',
    title: 'Process Synchronization: Mutex, Semaphores & Monitors',
    topic: 'Concurrency & Sync',
    summary: 'Critical section problem, busy waiting vs blocking, binary vs counting semaphores, and classic sync problems.',
    difficulty: 'Hard',
    tags: ['OS', 'Mutex', 'Semaphore', 'Concurrency'],
    content: `1. Critical Section Requirements
- Mutual Exclusion: Only one thread executes inside the critical section at a time.
- Progress: If no process is in CS, selection cannot be postponed indefinitely.
- Bounded Waiting: Upper bound on how many times other processes enter CS before a waiting process enters.

2. Mutex vs Semaphore
- Mutex: Ownership-based locking mechanism; only the thread that locked it can unlock it.
- Counting Semaphore: Integer S >= 0 accessed via atomic wait(P) and signal(V) operations; great for signaling and managing N identical resources.

3. Classic Problems
- Producer-Consumer (Bounded Buffer): Uses empty, full counting semaphores + mutex.
- Readers-Writers: Allows concurrent readers, exclusive writer.
- Dining Philosophers: Solved by asymmetric fork pickup or resource hierarchy to avoid deadlock.`,
  },

  // ================= 3. COMPUTER NETWORKS =================
  {
    category: 'Computer Networks',
    title: 'OSI 7-Layer Model vs TCP/IP Stack',
    topic: 'Network Architecture',
    summary: 'Responsibilities, PDUs, and key protocols at each layer of the OSI and TCP/IP models.',
    difficulty: 'Easy',
    tags: ['CN', 'OSI', 'TCP/IP', 'Protocols'],
    content: `1. OSI 7 Layers (Bottom to Top)
1. Physical (Bits): Cables, hubs, repeaters, signaling.
2. Data Link (Frames): MAC addressing, Ethernet, Switches, ARP, CRC error detection.
3. Network (Packets): Logical IP addressing, Routing (OSPF, BGP), Routers, ICMP.
4. Transport (Segments/Datagrams): End-to-end delivery, Ports, TCP, UDP, Flow/Congestion control.
5. Session: Dialog control, session checkpoints.
6. Presentation: Encryption (TLS), compression, character encoding.
7. Application: HTTP/HTTPS, DNS, SMTP, FTP, SSH.

2. Key Device Mapping
- Hub -> Layer 1 | Switch -> Layer 2 | Router -> Layer 3 | Load Balancer / Firewall -> Layer 4 & Layer 7.`,
  },
  {
    category: 'Computer Networks',
    title: 'TCP 3-Way Handshake, Flow & Congestion Control',
    topic: 'Transport Layer',
    summary: 'How TCP establishes connections reliably, manages receiver buffers (rwnd), and avoids network collapse (cwnd).',
    difficulty: 'Medium',
    tags: ['CN', 'TCP', 'Handshake', 'Congestion'],
    content: `1. TCP 3-Way Handshake (Connection Setup)
1. Client -> Server: SYN (seq = x)
2. Server -> Client: SYN-ACK (seq = y, ack = x + 1)
3. Client -> Server: ACK (ack = y + 1)
Connection Teardown uses 4-way FIN/ACK handshake (TIME_WAIT lasts 2*MSL to catch delayed packets).

2. Flow Control vs Congestion Control
- Flow Control (rwnd): Protects the RECEIVER from buffer overflow using Sliding Window advertisement.
- Congestion Control (cwnd): Protects the NETWORK routers from overload via:
  * Slow Start: Exponential growth of cwnd until ssthresh.
  * Congestion Avoidance: Linear AIMD (Additive Increase, Multiplicative Decrease).
  * Fast Retransmit / Fast Recovery: Triggered by 3 Duplicate ACKs.`,
  },
  {
    category: 'Computer Networks',
    title: 'DNS, ARP, DHCP & IPv4 Subnetting (CIDR)',
    topic: 'Network Protocols',
    summary: 'How a browser resolves a domain, acquires an IP via DORA, maps IP to MAC, and calculates subnet hosts.',
    difficulty: 'Medium',
    tags: ['CN', 'DNS', 'ARP', 'Subnetting'],
    content: `1. Protocol Roles
- DHCP (DORA: Discover, Offer, Request, Acknowledge): Dynamically assigns IP, subnet mask, gateway, and DNS server (UDP 67/68).
- DNS: Translates human domain names to IP addresses (UDP 53 for queries, TCP 53 for zone transfers). Hierarchy: Root -> TLD (.com) -> Authoritative NS.
- ARP: Resolves known IPv4 address -> MAC address on a LAN broadcast domain.

2. IPv4 CIDR Subnetting Formula
For a /N subnet:
- Host bits h = 32 - N
- Total IPs = 2^h
- Usable Host IPs = 2^h - 2 (excluding Network ID and Broadcast ID).
Example: /26 -> h = 6 -> 2^6 = 64 total IPs -> 62 usable hosts.`,
  },
  {
    category: 'Computer Networks',
    title: 'HTTP/HTTPS, TLS Handshake & REST Status Codes',
    topic: 'Application Layer',
    summary: 'TLS asymmetric+symmetric key exchange, HTTP/1.1 vs HTTP/2 vs HTTP/3, and essential HTTP status codes.',
    difficulty: 'Easy',
    tags: ['CN', 'HTTP', 'HTTPS', 'TLS'],
    content: `1. How HTTPS (TLS) Works
- Uses Asymmetric Cryptography (RSA/ECDHE + X.509 Certificates) during handshake to verify server identity and agree on a shared Session Key.
- Uses fast Symmetric Cryptography (AES-GCM / ChaCha20) for all subsequent payload data.

2. HTTP Evolution
- HTTP/1.1: Persistent connections, pipelining (suffers from Head-of-Line blocking).
- HTTP/2: Binary framing, header compression (HPACK), multiplexed streams over 1 TCP connection.
- HTTP/3: Runs over QUIC (UDP-based) eliminating TCP HoL blocking.

3. Must-Know Status Codes
- 200 OK | 201 Created | 204 No Content
- 301 Moved Permanently | 304 Not Modified
- 400 Bad Request | 401 Unauthorized (unauthenticated) | 403 Forbidden (authenticated but no permission) | 404 Not Found | 429 Too Many Requests
- 500 Internal Server Error | 502 Bad Gateway | 503 Service Unavailable`,
  },

  // ================= 4. OOP =================
  {
    category: 'OOP',
    title: 'The 4 Pillars of Object-Oriented Programming',
    topic: 'OOP Core',
    summary: 'Encapsulation, Abstraction, Inheritance, and Compile-time vs Runtime Polymorphism with clear examples.',
    difficulty: 'Easy',
    tags: ['OOP', 'Java', 'C++', 'Polymorphism'],
    content: `1. Encapsulation
Bundling data (private fields) and behavior (public methods) together while restricting direct external mutation.

2. Abstraction
Exposing only essential interfaces while hiding complex internal implementation details (abstract classes / interfaces).

3. Inheritance
Deriving a child class from a parent class to reuse logic and model "IS-A" relationships. Prefer composition ("HAS-A") over deep inheritance hierarchies.

4. Polymorphism
- Compile-Time (Static): Method Overloading (same name, different parameter signatures).
- Runtime (Dynamic): Method Overriding via virtual dispatch / vtable (Parent ref = new Child(); ref.method()).`,
  },
  {
    category: 'OOP',
    title: 'SOLID Design Principles for Clean Architecture',
    topic: 'Software Design',
    summary: 'The 5 object-oriented design principles asked in almost every SDE technical interview.',
    difficulty: 'Medium',
    tags: ['OOP', 'SOLID', 'Design', 'Architecture'],
    content: `1. S — Single Responsibility Principle (SRP)
A class should have only one reason to change (separate business logic, persistence, and formatting).

2. O — Open/Closed Principle (OCP)
Software entities should be open for extension, but closed for modification (use interfaces/strategies instead of editing giant if/else chains).

3. L — Liskov Substitution Principle (LSP)
Subtypes must be substitutable for their base types without breaking expected behavior (e.g. Square shouldn't break Rectangle's width/height contract).

4. I — Interface Segregation Principle (ISP)
Prefer small, focused interfaces over fat monolithic interfaces.

5. D — Dependency Inversion Principle (DIP)
High-level modules should depend on abstractions (interfaces), not concrete low-level implementations.`,
  },
  {
    category: 'OOP',
    title: 'Abstract Class vs Interface & Composition vs Inheritance',
    topic: 'Language Design',
    summary: 'Key differences in Java/C++/TypeScript, diamond problem resolution, and when to choose composition.',
    difficulty: 'Easy',
    tags: ['OOP', 'Interface', 'Abstract Class'],
    content: `1. Abstract Class vs Interface
- Abstract Class: Can have constructors, instance state (fields), and both concrete + abstract methods. Single inheritance only (Java/C#). Models "IS-A".
- Interface: Defines a pure behavioral contract; supports multiple implementation (a class can implement multiple interfaces). Models "CAN-DO".

2. Diamond Problem
Occurs in multiple inheritance when classes B and C inherit from A, and D inherits from both B and C.
- C++ solves this using virtual inheritance.
- Java avoids it for classes via single inheritance and resolves default interface method conflicts by requiring explicit override.`,
  },

  // ================= 5. COMPUTER ARCHITECTURE (COA) =================
  {
    category: 'Computer Architecture (COA)',
    title: 'Cache Mapping: Direct, Fully Associative & Set-Associative',
    topic: 'Memory Hierarchy',
    summary: 'Address breakdown (Tag, Index, Block Offset), cache hit/miss ratios, and Write-Through vs Write-Back.',
    difficulty: 'Medium',
    tags: ['COA', 'Cache', 'Memory', 'Hardware'],
    content: `1. Physical Address Split
[ Tag Bits | Index / Set Bits | Block Offset Bits ]
- Block Offset = log2(Block Size in bytes)
- Index Bits = log2(Number of Sets)

2. Three Mapping Techniques
- Direct Mapping (1-way): Each memory block maps to exactly ONE cache line (Index = BlockAddr % CacheLines). Fast lookup, high conflict misses.
- Fully Associative: Any memory block can go into ANY cache line (0 index bits). Zero conflict misses, expensive parallel tag comparators.
- K-Way Set Associative: Balanced compromise — block maps to a specific set, and can sit in any of the K lines inside that set.

3. Write Policies
- Write-Through: Writes to cache AND main memory simultaneously (slower writes, always consistent).
- Write-Back: Writes only to cache and sets a Dirty Bit; updates main memory only when evicted (faster, standard in modern CPUs).`,
  },
  {
    category: 'Computer Architecture (COA)',
    title: 'Instruction Pipelining & Pipeline Hazards (RAW, WAR, WAW)',
    topic: 'Processor Design',
    summary: '5-stage RISC pipeline (IF, ID, EX, MEM, WB), speedup math, and structural, data, and control hazards.',
    difficulty: 'Hard',
    tags: ['COA', 'Pipelining', 'Hazards', 'RISC'],
    content: `1. 5-Stage Pipeline
IF (Instruction Fetch) -> ID (Decode/Register Read) -> EX (Execute/ALU) -> MEM (Memory Access) -> WB (Write Back).
Ideal throughput = 1 instruction per clock cycle (CPI = 1.0) once full.

2. Three Pipeline Hazards
- Structural Hazard: Two instructions need the same hardware resource in the same cycle (solved by separate I-cache and D-cache).
- Data Hazard: Instruction depends on result of a previous instruction still in the pipeline:
  * RAW (Read After Write - True Dependency): Solved by Operand Forwarding (Bypassing) or 1-cycle stall for load-use.
  * WAR / WAW (Name Dependencies): Solved by Register Renaming.
- Control Hazard: Conditional branch changes PC; mitigated by Branch Prediction and Speculative Execution.`,
  },
  {
    category: 'Computer Architecture (COA)',
    title: 'I/O Techniques (DMA vs Interrupts) & IEEE 754 Floating Point',
    topic: 'I/O & Data Representation',
    summary: 'How DMA bypasses CPU for bulk transfers and how 32-bit IEEE 754 floats encode sign, exponent, and mantissa.',
    difficulty: 'Easy',
    tags: ['COA', 'DMA', 'IEEE 754', 'Interrupts'],
    content: `1. I/O Data Transfer Modes
- Programmed I/O (Polling): CPU continuously checks device status register — wastes CPU cycles.
- Interrupt-Driven I/O: Device raises hardware IRQ when ready; good for low-bandwidth devices (keyboard/mouse).
- DMA (Direct Memory Access): DMA controller takes bus control (cycle stealing) and transfers blocks directly between I/O device and RAM, interrupting CPU only once at completion.

2. IEEE 754 Single Precision (32-bit)
- 1 bit Sign (0 = +, 1 = -)
- 8 bits Biased Exponent (bias = 127)
- 23 bits Mantissa (fractional significand with implicit leading 1).`,
  },

  // ================= 6. SYSTEM DESIGN & DSA =================
  {
    category: 'System Design & DSA',
    title: 'CAP Theorem, Consistent Hashing & Distributed Caching',
    topic: 'Distributed Systems',
    summary: 'CP vs AP tradeoffs, virtual nodes in consistent hashing, and Cache-Aside vs Write-Through patterns.',
    difficulty: 'Hard',
    tags: ['System Design', 'CAP', 'Consistent Hashing', 'Redis'],
    content: `1. CAP Theorem
In a distributed data store, during a Network Partition (P), you must choose between:
- Consistency (C): Every read receives the most recent write (e.g., ZooKeeper, HBase, etcd).
- Availability (A): Every request receives a non-error response without guarantee of latest write (e.g., Cassandra, DynamoDB).

2. Consistent Hashing
Places both servers and keys on a 0..2^32-1 hash ring. When a server is added/removed, only ~K/N keys are remapped instead of nearly all keys (hash % N). Virtual nodes prevent hotspots.

3. Caching Patterns
- Cache-Aside (Lazy Loading): App checks Redis -> on miss, reads DB and populates cache.
- Write-Through: App writes to Cache + DB synchronously.
- Eviction Policies: LRU (Least Recently Used), LFU (Least Frequently Used), TTL expiration.`,
  },
  {
    category: 'System Design & DSA',
    title: 'Scalable Web Architecture: Load Balancers, Sharding & Queues',
    topic: 'Scalability',
    summary: 'Horizontal vs vertical scaling, L4 vs L7 load balancing, database sharding, and async message queues.',
    difficulty: 'Medium',
    tags: ['System Design', 'Load Balancer', 'Sharding', 'Kafka'],
    content: `1. Load Balancing (L4 vs L7)
- L4 (Transport): Routes based on IP/Port (ultra-fast, no TLS termination needed).
- L7 (Application): Inspects HTTP headers, URLs, cookies for smart routing & rate limiting.
Algorithms: Round Robin, Least Connections, IP Hash, Consistent Hashing.

2. Database Scaling
- Read Replicas: Scale read-heavy workloads asynchronously.
- Vertical Partitioning: Split columns/tables by feature.
- Horizontal Sharding: Split rows across DB nodes by Shard Key (watch out for cross-shard joins and hot shards).

3. Message Queues (Kafka / RabbitMQ)
Decouple producers from consumers, absorb traffic spikes (backpressure), and enable reliable async retries.`,
  },
  {
    category: 'System Design & DSA',
    title: 'DSA Complexity & Pattern Recognition Cheat Sheet',
    topic: 'DSA Patterns',
    summary: 'Mapping input constraints (N) to target Big-O complexity and selecting the right algorithmic pattern.',
    difficulty: 'Easy',
    tags: ['DSA', 'Big-O', 'Patterns', 'Algorithms'],
    content: `1. Constraint -> Target Time Complexity
- N <= 12 -> O(N!) (Permutations / Backtracking)
- N <= 20 -> O(2^N) (Subsets / Bitmask DP)
- N <= 500 -> O(N^3) (Floyd-Warshall / Interval DP)
- N <= 5,000 -> O(N^2) (2D DP / Nested Loops)
- N <= 10^5 -> O(N log N) (Sorting / Heap / Binary Search / Segment Tree)
- N <= 10^6 -> O(N) (Two Pointers / Sliding Window / HashMap / Kadane)
- N >= 10^9 -> O(log N) or O(1) (Binary Search / Math / Matrix Exp)

2. Quick Pattern Matcher
- Sorted array / monotonic condition -> Binary Search or Two Pointers
- Contiguous subarray / substring -> Sliding Window or Prefix Sum + HashMap
- Next greater/smaller element -> Monotonic Stack
- Top K / streaming median -> Min/Max Heap
- Shortest path (unweighted) -> BFS | (weighted >= 0) -> Dijkstra`,
  },
  {
    category: 'System Design & DSA',
    title: 'Dynamic Programming & Graph Algorithms Master Guide',
    topic: 'Advanced DSA',
    summary: 'Core DP state transitions (Knapsack, LIS, LCS, Grid) and Graph algorithms (BFS, DFS, Dijkstra, DSU, Topo Sort).',
    difficulty: 'Hard',
    tags: ['DSA', 'DP', 'Graphs', 'Dijkstra', 'DSU'],
    content: `1. Five Core DP Families
- Linear 1D: House Robber, Climbing Stairs (dp[i] from dp[i-1], dp[i-2]).
- 0/1 & Unbounded Knapsack: Subset Sum, Coin Change (iterate capacity backwards for 0/1 1D optimization).
- Longest Increasing Subsequence (LIS): O(N^2) DP or O(N log N) Patience Sorting + Binary Search.
- Two-String 2D DP: LCS, Edit Distance (dp[i][j] comparing s1[0..i], s2[0..j]).
- Interval / Tree DP: Burst Balloons, House Robber III.

2. Essential Graph Toolkit
- Cycle Detection: Undirected (DFS parent check or DSU); Directed (3-color DFS or Kahn's BFS Topo Sort).
- Topological Sort: Kahn's Algorithm (in-degree == 0 queue) for DAG dependency ordering.
- Union-Find (DSU): Path Compression + Union by Rank gives ~O(alpha(N)) amortized time for connectivity & Kruskal's MST.`,
  },
];
