// The five letters of the name that hold a project, in reading order. Text lives in messages/, under `projects`.
export type Section = 'problem' | 'built' | 'decision' | 'result' | 'limits';

export type Project = {
  slug: 'rental-automation' | 'bedly' | 'equilibrium' | 'makhzen' | 'agentic-fintech';
  letter: 'J' | 'E' | 'O' | 'B' | 'I';
  stack: string[];
  /** Only where a source gives one. */
  year?: number;
  links: { kind: 'site' | 'demo' | 'code' | 'prices'; href: string }[];
  image?: { src: string; width: number; height: number };
  /** `decision` appears only where the reasoning is written down in the project. */
  sections: Section[];
  /** How many separate points the "built" section lists. */
  points: number;
  /** Numbers that the messages refer to. */
  facts: Record<string, number>;
};

export const PROJECTS: Project[] = [
  {
    slug: 'rental-automation',
    letter: 'J',
    stack: ['n8n'],
    links: [{ kind: 'prices', href: '/services' }],
    sections: ['problem', 'built', 'result', 'limits'],
    points: 3,
    facts: { hoursMin: 15, hoursMax: 20 },
  },
  {
    slug: 'bedly',
    letter: 'E',
    stack: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'Stripe'],
    links: [{ kind: 'site', href: 'https://bedly.io' }],
    image: { src: '/work/bedly.jpg', width: 1600, height: 1000 },
    sections: ['problem', 'built', 'result', 'limits'],
    points: 4,
    facts: { properties: 15, share: 70 },
  },
  {
    slug: 'equilibrium',
    letter: 'O',
    stack: ['Python', 'FastAPI', 'Next.js', 'TypeScript', 'Docker'],
    year: 2026,
    links: [
      { kind: 'demo', href: 'https://frontend-iota-eight-14.vercel.app' },
      { kind: 'code', href: 'https://github.com/alijendoubi/equilibrium' },
    ],
    image: { src: '/work/equilibrium.jpg', width: 1696, height: 1192 },
    sections: ['problem', 'built', 'decision', 'result', 'limits'],
    points: 0,
    facts: { tests: 554, coverage: 98.5, nodes: 832, edges: 1498, trial: 330, edition: 7 },
  },
  {
    slug: 'makhzen',
    letter: 'B',
    stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Playwright'],
    year: 2026,
    links: [],
    image: { src: '/work/stock-dashboard.png', width: 1520, height: 840 },
    sections: ['problem', 'built', 'decision', 'result', 'limits'],
    points: 4,
    facts: {},
  },
  {
    slug: 'agentic-fintech',
    letter: 'I',
    stack: ['LangGraph', 'Python', 'Rust', 'PostgreSQL', 'Redis', 'QuestDB', 'Next.js'],
    year: 2026,
    links: [{ kind: 'code', href: 'https://github.com/alijendoubi/agentic-fintech-ecosystem' }],
    sections: ['problem', 'built', 'decision', 'result', 'limits'],
    points: 0,
    facts: {},
  },
];

export const OTHER_PROJECTS = [
  { id: 'inboxpilot', name: 'InboxPilot', href: 'https://github.com/alijendoubi/AllAI', stack: ['Next.js', 'Supabase', 'BullMQ', 'OpenAI'] },
  { id: 'invict', name: 'Invict Academy', href: 'https://github.com/alijendoubi/Invict-Academy', stack: ['Next.js', 'NestJS', 'PostgreSQL', 'Redis'] },
  { id: 'capacity', name: 'Care Capacity Map', href: 'https://github.com/JendoubiDev/Vermed-Test', stack: ['React', 'Fastify', 'WebSocket', 'Canvas'] },
  { id: 'crm', name: null, href: 'https://github.com/alijendoubi/CRM-1.1', stack: ['Laravel', 'React', 'PostgreSQL'] },
  { id: 'memory', name: 'unified-memory', href: 'https://github.com/alijendoubi/unified-memory', stack: ['TypeScript', 'SQLite'] },
  { id: 'auralis', name: 'Auralis', href: 'https://github.com/alijendoubi/Auralis', stack: ['Angular', 'Firebase', 'Stripe', 'Twilio'] },
] as const;
