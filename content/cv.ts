// Dates, names and tools from the CV. Descriptions live in messages/, under `hire`.
export const JOBS = [
  { id: 'autoflowos', company: 'AutoFlowOS', from: '2025-11', to: null, points: 3 },
  { id: 'designforward', company: 'DesignForward', from: '2025-12', to: '2026-08', points: 1 },
  { id: 'peakpulse', company: 'PeakPulse Solutions', from: '2025-04', to: '2025-10', points: 1 },
  { id: 'tunwic', company: 'Tunwic', from: '2022-03', to: '2024-12', points: 2 },
  { id: 'irobots', company: 'iRobots', from: '2023-07', to: '2024-11', points: 1 },
  { id: 'highway', company: 'International Highway', from: '2021-05', to: '2024-04', points: 1 },
] as const;

export const SKILLS = {
  agents: ['LangChain', 'LangGraph', 'MCP servers', 'Vercel AI SDK', 'RAG', 'pgvector', 'OpenAI', 'Anthropic'],
  automation: ['n8n', 'GoHighLevel', 'HubSpot', 'webhooks'],
  backend: ['Python (FastAPI)', 'Node.js (NestJS, Express)', 'TypeScript', 'PHP (Laravel)', 'C#/.NET', 'Rust'],
  frontend: ['React', 'Next.js', 'Angular', 'Vue.js', 'Tailwind CSS'],
  data: ['PostgreSQL', 'SQL Server', 'MySQL', 'Supabase', 'Redis', 'SQLite'],
  cloud: ['Docker', 'Kubernetes', 'AWS CDK', 'Azure', 'GitHub Actions', 'Linux'],
} as const;

export const SPOKEN = [
  { code: 'ar', level: null },
  { code: 'en', level: 'C1' },
  { code: 'fr', level: 'B2' },
  { code: 'it', level: 'B1' },
  { code: 'de', level: 'B1' },
] as const;

export const STUDY = { from: 2024, to: 2028, certificateFrom: 2020, certificateTo: 2021 };
export const AWARDS = [
  { id: 'robotics', year: 2025 },
  { id: 'mentornations', year: 2024 },
  { id: 'embassy', year: null },
] as const;
