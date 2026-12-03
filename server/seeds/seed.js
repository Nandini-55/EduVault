import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Subject from '../models/Subject.js';
import Resource from '../models/Resource.js';
import {
  buildSamplePdfBuffer,
  buildSamplePptxBuffer,
  writeSampleFile,
} from './sampleFileGenerator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const SUBJECTS = [
  {
    name: 'Programming',
    slug: 'programming',
    description: 'Core programming paradigms, syntax, object-oriented principles, and problem solving.',
    icon: 'Code2',
  },
  {
    name: 'Data Structures and Algorithms',
    slug: 'data-structures-and-algorithms',
    description: 'Arrays, linked lists, trees, graphs, recursion, and algorithm complexity analysis.',
    icon: 'GitBranch',
  },
  {
    name: 'Database Management Systems',
    slug: 'database-management-systems',
    description: 'Relational algebra, SQL querying, normalization, indexing, and ACID transactions.',
    icon: 'Database',
  },
  {
    name: 'Computer Networks',
    slug: 'computer-networks',
    description: 'OSI and TCP/IP models, routing protocols, socket communication, and network security.',
    icon: 'Network',
  },
  {
    name: 'Mathematics',
    slug: 'mathematics',
    description: 'Linear algebra, matrices, probability distributions, statistics, and discrete math.',
    icon: 'Sigma',
  },
  {
    name: 'Artificial Intelligence',
    slug: 'artificial-intelligence',
    description: 'Search heuristics, supervised learning, neural architectures, and intelligent agents.',
    icon: 'BrainCircuit',
  },
  {
    name: 'Data Science',
    slug: 'data-science',
    description: 'Data wrangling, exploratory analysis, statistical modeling, and visual storytelling.',
    icon: 'BarChart3',
  },
  {
    name: 'Web Development',
    slug: 'web-development',
    description: 'Semantic HTML, modern CSS layouts, JavaScript DOM, REST APIs, and React.',
    icon: 'Globe',
  },
  {
    name: 'Operating Systems',
    slug: 'operating-systems',
    description: 'Process management, CPU scheduling, concurrency, virtual memory, and file systems.',
    icon: 'Cpu',
  },
  {
    name: 'Computer Organization',
    slug: 'computer-organization',
    description: 'Digital logic, instruction sets, CPU pipelining, cache hierarchy, and I/O systems.',
    icon: 'CircuitBoard',
  },
];

const SAMPLE_RESOURCES = [
  {
    title: 'Java Programming Fundamentals',
    description:
      'Comprehensive lecture notes covering JVM architecture, data types, control flow, classes, inheritance, and exception handling with annotated examples.',
    subjectSlug: 'programming',
    topic: 'Object-Oriented Java',
    resourceType: 'PDF',
    fileName: 'java-programming-fundamentals-sample.pdf',
    mimeType: 'application/pdf',
    tags: ['java', 'oop', 'jvm', 'beginner', 'syntax'],
    downloadCount: 142,
    daysAgo: 2,
    sections: [
      {
        heading: '1. Platform Independence & JVM',
        paragraphs: [
          'Java source files (.java) compile to platform-neutral bytecode (.class) executed by the Java Virtual Machine (JVM). This enables write-once, run-anywhere portability across operating systems.',
        ],
      },
      {
        heading: '2. Object-Oriented Pillars',
        paragraphs: [
          'Encapsulation hides internal state behind getters and setters; Inheritance promotes code reuse via extends; Polymorphism allows dynamic method dispatch; Abstraction defines contracts via interfaces and abstract classes.',
        ],
      },
    ],
  },
  {
    title: 'Python Basics',
    description:
      'Beginner-friendly Python study guide introducing variables, lists, dictionaries, functions, list comprehensions, and file I/O.',
    subjectSlug: 'programming',
    topic: 'Python Core Syntax',
    resourceType: 'PDF',
    fileName: 'python-basics-sample.pdf',
    mimeType: 'application/pdf',
    tags: ['python', 'scripting', 'functions', 'collections'],
    downloadCount: 186,
    daysAgo: 4,
    sections: [
      {
        heading: '1. Dynamic Typing & Built-in Structures',
        paragraphs: [
          'Python binds names to objects dynamically. Core collections include ordered mutable lists, immutable tuples, unique sets, and key-value dictionaries.',
        ],
      },
      {
        heading: '2. Functions & Comprehensions',
        paragraphs: [
          'Use def to write reusable functions with default arguments. List comprehensions such as [x * x for x in range(10)] express transformations concisely.',
        ],
      },
    ],
  },
  {
    title: 'Arrays and Linked Lists',
    description:
      'Detailed comparison of contiguous arrays and pointer-based singly/doubly linked lists, including time complexity for access, insertion, and deletion.',
    subjectSlug: 'data-structures-and-algorithms',
    topic: 'Linear Data Structures',
    resourceType: 'PDF',
    fileName: 'arrays-and-linked-lists-sample.pdf',
    mimeType: 'application/pdf',
    tags: ['arrays', 'linked-list', 'dsa', 'complexity'],
    downloadCount: 164,
    daysAgo: 5,
    sections: [
      {
        heading: '1. Memory Layout & Random Access',
        paragraphs: [
          'Arrays store elements in contiguous memory, granting O(1) index lookup via base_address + index * element_size. Resizing static arrays requires allocating a new block.',
        ],
      },
      {
        heading: '2. Linked List Trade-offs',
        paragraphs: [
          'Linked lists allocate nodes dynamically with next pointers. Head insertion and deletion execute in O(1), while searching by index takes O(n) traversal.',
        ],
      },
    ],
  },
  {
    title: 'Sorting Algorithms',
    description:
      'Visual slide deck explaining Bubble, Insertion, Merge, Quick, and Heap Sort alongside best, average, and worst-case Big-O comparisons.',
    subjectSlug: 'data-structures-and-algorithms',
    topic: 'Comparison Sorting',
    resourceType: 'PPT',
    fileName: 'sorting-algorithms-sample.pptx',
    mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    tags: ['sorting', 'quicksort', 'mergesort', 'algorithms', 'slides'],
    downloadCount: 118,
    daysAgo: 6,
    bullets: [
      'Insertion Sort: O(n^2) worst case, O(n) on nearly sorted arrays, in-place and stable.',
      'Merge Sort: Divide-and-conquer O(n log n) guaranteed, requires O(n) auxiliary space.',
      'Quick Sort: O(n log n) average with randomized pivot, O(log n) stack space.',
      'Heap Sort: O(n log n) worst case and in-place using a binary max-heap.',
    ],
  },
  {
    title: 'SQL Fundamentals',
    description:
      'Practical reference sheet covering SELECT queries, JOIN types, GROUP BY aggregations, subqueries, and DDL/DML commands.',
    subjectSlug: 'database-management-systems',
    topic: 'Structured Query Language',
    resourceType: 'PDF',
    fileName: 'sql-fundamentals-sample.pdf',
    mimeType: 'application/pdf',
    tags: ['sql', 'joins', 'dbms', 'queries', 'relational'],
    downloadCount: 210,
    daysAgo: 8,
    sections: [
      {
        heading: '1. Filtering & Aggregation',
        paragraphs: [
          'Use WHERE to filter individual rows before grouping, GROUP BY to partition rows into summary buckets, and HAVING to filter aggregated groups.',
        ],
      },
      {
        heading: '2. Relational Joins',
        paragraphs: [
          'INNER JOIN returns matching rows across tables; LEFT JOIN preserves all left-table rows even when no right match exists.',
        ],
      },
    ],
  },
  {
    title: 'Database Normalization',
    description:
      'Slide presentation walking through functional dependencies and step-by-step decomposition from 1NF through 2NF, 3NF, and BCNF.',
    subjectSlug: 'database-management-systems',
    topic: 'Schema Design & Normal Forms',
    resourceType: 'PPT',
    fileName: 'database-normalization-sample.pptx',
    mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    tags: ['normalization', 'bcnf', '3nf', 'dbms', 'schema'],
    downloadCount: 95,
    daysAgo: 10,
    bullets: [
      '1NF: Eliminate repeating groups and ensure atomic column values.',
      '2NF: Remove partial dependencies on a composite primary key.',
      '3NF: Remove transitive dependencies between non-key attributes.',
      'BCNF: Every non-trivial functional dependency X -> Y has a superkey X.',
    ],
  },
  {
    title: 'OSI Reference Model',
    description:
      'Structured study guide detailing all seven layers of the OSI model, PDUs, protocols at each layer, and encapsulation flow.',
    subjectSlug: 'computer-networks',
    topic: 'Layered Network Architecture',
    resourceType: 'PDF',
    fileName: 'osi-reference-model-sample.pdf',
    mimeType: 'application/pdf',
    tags: ['osi', 'networking', 'layers', 'protocols'],
    downloadCount: 133,
    daysAgo: 11,
    sections: [
      {
        heading: '1. Lower Layers (Physical to Network)',
        paragraphs: [
          'Layer 1 transmits raw bits over media; Layer 2 handles MAC framing and switching; Layer 3 performs logical IP addressing and packet routing.',
        ],
      },
      {
        heading: '2. Upper Layers (Transport to Application)',
        paragraphs: [
          'Layer 4 provides end-to-end delivery (TCP/UDP); Layers 5-7 manage sessions, data formatting/encryption, and user-facing protocols such as HTTP and DNS.',
        ],
      },
    ],
  },
  {
    title: 'TCP/IP Protocol Suite',
    description:
      'Notes on IPv4/IPv6 addressing, subnetting, TCP three-way handshake, congestion control, and UDP datagram delivery.',
    subjectSlug: 'computer-networks',
    topic: 'Internet Protocols',
    resourceType: 'PDF',
    fileName: 'tcp-ip-protocol-suite-sample.pdf',
    mimeType: 'application/pdf',
    tags: ['tcp', 'udp', 'ip', 'subnetting', 'networks'],
    downloadCount: 121,
    daysAgo: 13,
    sections: [
      {
        heading: '1. TCP Reliability Mechanisms',
        paragraphs: [
          'TCP establishes connections via SYN, SYN-ACK, ACK, tracks sequence numbers, retransmits lost segments, and adapts transmission rate using sliding windows.',
        ],
      },
      {
        heading: '2. IP Addressing & Subnetting',
        paragraphs: [
          'CIDR notation (e.g., 192.168.1.0/24) separates network prefix bits from host bits, enabling hierarchical routing across autonomous systems.',
        ],
      },
    ],
  },
  {
    title: 'Matrices and Determinants',
    description:
      'Exam preparation notes covering matrix operations, row echelon form, determinants, inverses, and eigenvalues for engineering math.',
    subjectSlug: 'mathematics',
    topic: 'Linear Algebra',
    resourceType: 'PDF',
    fileName: 'matrices-and-determinants-sample.pdf',
    mimeType: 'application/pdf',
    tags: ['linear-algebra', 'matrices', 'determinants', 'eigenvalues'],
    downloadCount: 109,
    daysAgo: 15,
    sections: [
      {
        heading: '1. Matrix Operations & Rank',
        paragraphs: [
          'Gaussian elimination reduces a matrix to row echelon form, revealing linear independence and the rank of a linear transformation.',
        ],
      },
      {
        heading: '2. Determinants & Invertibility',
        paragraphs: [
          'A square matrix A is invertible if and only if det(A) != 0. Row swaps negate the determinant while adding a multiple of one row to another leaves it unchanged.',
        ],
      },
    ],
  },
  {
    title: 'Probability and Statistics',
    description:
      'Core formulas and worked concepts for conditional probability, Bayes theorem, normal/binomial distributions, and hypothesis testing.',
    subjectSlug: 'mathematics',
    topic: 'Probability Theory',
    resourceType: 'PDF',
    fileName: 'probability-and-statistics-sample.pdf',
    mimeType: 'application/pdf',
    tags: ['probability', 'bayes', 'statistics', 'distributions'],
    downloadCount: 154,
    daysAgo: 17,
    sections: [
      {
        heading: '1. Conditional Probability & Bayes Theorem',
        paragraphs: [
          'P(A|B) = P(A and B) / P(B). Bayes theorem updates prior belief P(A) to posterior probability P(A|B) after observing evidence B.',
        ],
      },
      {
        heading: '2. Expectation & Variance',
        paragraphs: [
          'Expected value E[X] measures central tendency, while Variance Var(X) = E[X^2] - (E[X])^2 quantifies dispersion around the mean.',
        ],
      },
    ],
  },
  {
    title: 'Introduction to Machine Learning',
    description:
      'Foundational guide to supervised vs. unsupervised learning, linear regression, decision trees, bias-variance tradeoff, and cross-validation.',
    subjectSlug: 'artificial-intelligence',
    topic: 'Machine Learning Foundations',
    resourceType: 'PDF',
    fileName: 'introduction-to-machine-learning-sample.pdf',
    mimeType: 'application/pdf',
    tags: ['machine-learning', 'ai', 'regression', 'validation'],
    downloadCount: 228,
    daysAgo: 19,
    sections: [
      {
        heading: '1. Learning Paradigms',
        paragraphs: [
          'Supervised learning maps labeled inputs to predictions (classification/regression); unsupervised learning uncovers clusters or latent structure without labels.',
        ],
      },
      {
        heading: '2. Generalization & Overfitting',
        paragraphs: [
          'Holdout validation sets and k-fold cross-validation evaluate generalization. Regularization (L1/L2) constrains model complexity to curb overfitting.',
        ],
      },
    ],
  },
  {
    title: 'Neural Networks',
    description:
      'Sample video lecture resource introducing perceptrons, activation functions (ReLU, Sigmoid), forward propagation, and backpropagation.',
    subjectSlug: 'artificial-intelligence',
    topic: 'Deep Learning Basics',
    resourceType: 'Video',
    fileName: 'neural-networks-lecture-sample.mp4',
    mimeType: 'video/mp4',
    tags: ['neural-networks', 'deep-learning', 'backpropagation', 'video'],
    downloadCount: 175,
    daysAgo: 21,
    isSampleVideo: true,
  },
  {
    title: 'Data Visualization Fundamentals',
    description:
      'Slide deck on choosing effective charts, avoiding visual distortion, color accessibility, and exploratory data storytelling.',
    subjectSlug: 'data-science',
    topic: 'Exploratory Visualization',
    resourceType: 'PPT',
    fileName: 'data-visualization-fundamentals-sample.pptx',
    mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    tags: ['visualization', 'charts', 'data-science', 'slides'],
    downloadCount: 88,
    daysAgo: 24,
    bullets: [
      'Match visual encoding to data type: bar charts for categories, line charts for time series.',
      'Keep scatter plots uncluttered and annotate key outliers clearly.',
      'Start numeric axes at zero for bar comparisons to prevent misleading ratios.',
      'Verify color contrast and avoid relying solely on red-green distinctions.',
    ],
  },
  {
    title: 'HTML and CSS Fundamentals',
    description:
      'Clean reference handbook covering semantic HTML5 tags, CSS box model, Flexbox, CSS Grid, and responsive media queries.',
    subjectSlug: 'web-development',
    topic: 'Frontend Foundations',
    resourceType: 'PDF',
    fileName: 'html-and-css-fundamentals-sample.pdf',
    mimeType: 'application/pdf',
    tags: ['html5', 'css3', 'flexbox', 'grid', 'responsive'],
    downloadCount: 197,
    daysAgo: 26,
    sections: [
      {
        heading: '1. Semantic HTML5 Structure',
        paragraphs: [
          'Elements like <header>, <nav>, <main>, <article>, and <footer> communicate document landmarks to screen readers and search engines.',
        ],
      },
      {
        heading: '2. Modern Layout with Flexbox & Grid',
        paragraphs: [
          'Use Flexbox for one-dimensional row or column alignment and CSS Grid for two-dimensional page and bento card layouts.',
        ],
      },
    ],
  },
  {
    title: 'JavaScript Fundamentals',
    description:
      'Modern ES6+ JavaScript guide covering closures, promises, async/await, array higher-order methods, and DOM event handling.',
    subjectSlug: 'web-development',
    topic: 'Modern ES6+ JavaScript',
    resourceType: 'PDF',
    fileName: 'javascript-fundamentals-sample.pdf',
    mimeType: 'application/pdf',
    tags: ['javascript', 'es6', 'async', 'dom', 'web'],
    downloadCount: 243,
    daysAgo: 28,
    sections: [
      {
        heading: '1. Scope, Closures & ES6 Syntax',
        paragraphs: [
          'Block-scoped let/const prevent unintended hoisting bugs. Closures let inner functions retain access to outer lexical variables after the outer call returns.',
        ],
      },
      {
        heading: '2. Asynchronous JavaScript',
        paragraphs: [
          'Promises represent eventual completion of async tasks. async/await provides sequential readability over promise chains while handling errors with try/catch.',
        ],
      },
    ],
  },
  {
    title: 'Process Scheduling and Deadlocks',
    description:
      'Operating systems study notes on FCFS, SJF, Round Robin scheduling, mutex locks, and Banker algorithm deadlock avoidance.',
    subjectSlug: 'operating-systems',
    topic: 'CPU Scheduling & Concurrency',
    resourceType: 'PDF',
    fileName: 'process-scheduling-and-deadlocks-sample.pdf',
    mimeType: 'application/pdf',
    tags: ['os', 'scheduling', 'deadlock', 'concurrency'],
    downloadCount: 79,
    daysAgo: 32,
    sections: [
      {
        heading: '1. Scheduling Criteria',
        paragraphs: [
          'Schedulers balance CPU utilization, throughput, turnaround time, waiting time, and response time across batch and interactive workloads.',
        ],
      },
      {
        heading: '2. Coffman Deadlock Conditions',
        paragraphs: [
          'Deadlock requires mutual exclusion, hold and wait, no preemption, and circular wait simultaneously. Breaking any one condition prevents deadlock.',
        ],
      },
    ],
  },
  {
    title: 'CPU Pipelining and Cache Memory',
    description:
      'Computer organization summary on 5-stage RISC instruction pipelines, data/control hazards, and direct-mapped vs. set-associative caches.',
    subjectSlug: 'computer-organization',
    topic: 'Processor & Memory Hierarchy',
    resourceType: 'PDF',
    fileName: 'cpu-pipelining-and-cache-sample.pdf',
    mimeType: 'application/pdf',
    tags: ['architecture', 'pipelining', 'cache', 'cpu'],
    downloadCount: 68,
    daysAgo: 35,
    sections: [
      {
        heading: '1. Five-Stage Instruction Pipeline',
        paragraphs: [
          'IF, ID, EX, MEM, and WB stages overlap execution of consecutive instructions, boosting throughput while requiring forwarding to resolve data hazards.',
        ],
      },
      {
        heading: '2. Principle of Locality & Cache Mapping',
        paragraphs: [
          'Temporal and spatial locality make small SRAM caches effective. Set-associative caches reduce conflict misses compared to direct-mapped designs.',
        ],
      },
    ],
  },
];

// Minimal valid ISO Base Media File Header + Track placeholder so sample file is non-empty and clearly labelled
const buildSampleVideoPlaceholder = () =>
  Buffer.from(
    '00000018667479706d703432000000006d70343269736f6d0000000866726565',
    'hex'
  );

const seed = async () => {
  try {
    await connectDB();

    const adminName = process.env.ADMIN_NAME || 'EduVault Admin';
    const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || '';

    if (!adminEmail || !adminPassword) {
      throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be configured in server/.env');
    }

    // 1. Ensure initial admin account
    let adminUser = await User.findOne({ email: adminEmail });
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    if (!adminUser) {
      adminUser = await User.create({
        name: adminName,
        email: adminEmail,
        passwordHash,
        role: 'admin',
        isActive: true,
      });
      console.log(`Created initial admin account: ${adminEmail}`);
    } else {
      adminUser.name = adminName;
      adminUser.passwordHash = passwordHash;
      adminUser.role = 'admin';
      adminUser.isActive = true;
      await adminUser.save();
      console.log(`Updated existing admin account: ${adminEmail}`);
    }

    // 2. Ensure sample student demo account for testing if not present
    const demoStudentEmail = 'student@eduvault.edu';
    const existingStudent = await User.findOne({ email: demoStudentEmail });
    if (!existingStudent) {
      const studentHash = await bcrypt.hash('Student123', 12);
      await User.create({
        name: 'Aarav Sharma',
        email: demoStudentEmail,
        passwordHash: studentHash,
        role: 'student',
        isActive: true,
      });
      console.log(`Created sample student account: ${demoStudentEmail}`);
    }

    // 3. Upsert all 10 Subjects
    const subjectMap = new Map();
    for (const sub of SUBJECTS) {
      const doc = await Subject.findOneAndUpdate(
        { slug: sub.slug },
        { $set: sub },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      subjectMap.set(sub.slug, doc);
    }
    console.log(`Seeded ${subjectMap.size} subjects.`);

    // 4. Generate real sample files and upsert sample resources
    const samplesDir = path.resolve(__dirname, '..', 'uploads', 'samples');
    let seededCount = 0;

    for (const item of SAMPLE_RESOURCES) {
      const subjectDoc = subjectMap.get(item.subjectSlug);
      if (!subjectDoc) continue;

      let buffer;
      if (item.resourceType === 'PDF') {
        buffer = buildSamplePdfBuffer({
          title: item.title,
          subjectName: subjectDoc.name,
          topic: item.topic,
          sections: item.sections,
        });
      } else if (item.resourceType === 'PPT') {
        buffer = buildSamplePptxBuffer({
          title: item.title,
          subtitle: `${subjectDoc.name} — ${item.topic} (EduVault Sample Deck)`,
          bullets: item.bullets,
        });
      } else {
        buffer = buildSampleVideoPlaceholder();
      }

      const fileInfo = await writeSampleFile(samplesDir, item.fileName, buffer);
      const createdAt = new Date(Date.now() - item.daysAgo * 24 * 60 * 60 * 1000);

      const existingResource = await Resource.findOne({
        title: item.title,
        subject: subjectDoc._id,
      });

      if (!existingResource) {
        await Resource.create({
          title: item.title,
          description: item.description,
          subject: subjectDoc._id,
          topic: item.topic,
          resourceType: item.resourceType,
          fileUrl: fileInfo.fileUrl,
          publicId: `samples/${item.fileName}`,
          storageProvider: 'local',
          fileName: fileInfo.fileName,
          fileSize: fileInfo.fileSize,
          mimeType: item.mimeType,
          tags: item.tags,
          uploadedBy: adminUser._id,
          status: 'approved',
          reviewedBy: adminUser._id,
          reviewedAt: createdAt,
          downloadCount: item.downloadCount,
          isPublished: true,
          createdAt,
          updatedAt: createdAt,
        });
      } else if (!existingResource.status) {
        existingResource.status = 'approved';
        existingResource.isPublished = true;
        existingResource.reviewedBy = adminUser._id;
        existingResource.reviewedAt = existingResource.createdAt || new Date();
        await existingResource.save();
      }
      seededCount += 1;
    }

    console.log(`Seeded ${seededCount} sample learning resources.`);
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
};

seed();
