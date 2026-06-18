export interface Service {
  service: string;
  tools: string[];
  result: string;
  starting_at: string;
  accent: string;
}

export const services: Service[] = [
  {
    service: 'Workflow Automation',
    tools: ['n8n', 'Zapier', 'custom APIs'],
    result: '15-20 hrs/week saved',
    starting_at: '€500',
    accent: '#00ffd5',
  },
  {
    service: 'Full-Stack Development',
    tools: ['Next.js', 'React', 'Node.js', 'PostgreSQL', 'Supabase'],
    result: 'Production-ready apps',
    starting_at: '€1,500',
    accent: '#39ff14',
  },
  {
    service: 'AI Integration',
    tools: ['Claude API', 'LangChain', 'RAG systems', 'intelligent agents'],
    result: 'Smart automation pipelines',
    starting_at: '€800',
    accent: '#a855f7',
  },
];
