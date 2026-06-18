export interface Project {
  id: string;
  name: string;
  description: string;
  tags: string[];
  metric: string;
  screenshot: string;
  link?: string;
}

export const projects: Project[] = [
  {
    id: 'bedly',
    name: 'Bedly',
    description: 'Hospitality SaaS — guest management, automated check-in, push notifications',
    tags: ['React', 'Node.js', 'Supabase', 'REST API'],
    metric: 'Live pilot — 15+ properties',
    screenshot: '/screenshots/bedly.png',
    link: 'https://bedly.io',
  },
  {
    id: 'str-automation',
    name: 'STR Automation Engine',
    description: 'Done-for-you workflow automation for short-term rental operators',
    tags: ['n8n', 'WhatsApp API', 'REST', 'Webhooks'],
    metric: '15-20 hrs/week saved per client',
    screenshot: '/screenshots/str-automation.png',
  },
  {
    id: 'job-intel',
    name: 'Job Intel Pipeline',
    description: 'AI-powered job scraping → scoring → structured Obsidian reports',
    tags: ['Node.js', 'Claude API', 'Apify', 'Markdown'],
    metric: '196 jobs analyzed in minutes',
    screenshot: '/screenshots/job-intel.png',
  },
  {
    id: 'tradinghub',
    name: 'TradingHub',
    description: 'Autonomous trading system with multi-agent AI debate architecture',
    tags: ['Rust', 'Python', 'LangGraph', 'QuestDB', 'Redis'],
    metric: 'Real-time ingestion + 5-state regime detection',
    screenshot: '/screenshots/tradinghub.png',
  },
];
