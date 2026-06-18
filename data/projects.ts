export interface Project {
  id: string;
  name: string;
  description: string;
  tags: string[];
  metric: string;
  screenshot: string;
  github?: string;
  link?: string;
  featured?: boolean;
}

export const projects: Project[] = [
  {
    id: 'bedly',
    name: 'Bedly',
    description: 'Hospitality SaaS — guest management, automated check-in, push notifications',
    tags: ['React', 'Node.js', 'Supabase', 'REST API'],
    metric: 'Live pilot — 15+ properties',
    screenshot: '/screenshots/bedly.svg',
    link: 'https://bedly.io',
    featured: true,
  },
  {
    id: 'tradinghub',
    name: 'TradingHub',
    description: 'Autonomous trading system with 3-zone architecture, multi-agent AI debate, and MiFID II compliance',
    tags: ['Rust', 'Python', 'LangGraph', 'QuestDB', 'Redis'],
    metric: 'Real-time ingestion + 5-state regime detection',
    screenshot: '/screenshots/tradinghub.svg',
    github: 'https://github.com/alijendoubi/agentic-fintech-ecosystem',
    featured: true,
  },
  {
    id: 'str-automation',
    name: 'STR Automation Engine',
    description: 'Done-for-you workflow automation for short-term rental operators',
    tags: ['n8n', 'WhatsApp API', 'REST', 'Webhooks'],
    metric: '15-20 hrs/week saved per client',
    screenshot: '/screenshots/str-automation.svg',
    featured: true,
  },
  {
    id: 'job-intel',
    name: 'Job Intel Pipeline',
    description: 'AI-powered job scraping → scoring → structured Obsidian reports',
    tags: ['Node.js', 'Claude API', 'Apify', 'Markdown'],
    metric: '196 jobs analyzed in minutes',
    screenshot: '/screenshots/job-intel.svg',
    featured: true,
  },
  {
    id: 'invict-academy',
    name: 'Invict Academy',
    description: 'End-to-end platform for international students targeting Italian universities',
    tags: ['Next.js', 'TypeScript', 'REST API', 'Tailwind'],
    metric: 'Full enrollment pipeline',
    screenshot: '/screenshots/invict-academy.svg',
    github: 'https://github.com/alijendoubi/Invict-Academy',
  },
  {
    id: 'inbox-pilot',
    name: 'InboxPilot (AllAI)',
    description: 'AI-powered email assistant — triages Gmail, surfaces priorities, drafts replies in your voice',
    tags: ['TypeScript', 'Gmail API', 'Claude API', 'AI'],
    metric: 'Intelligent email triage',
    screenshot: '/screenshots/inbox-pilot.svg',
    github: 'https://github.com/alijendoubi/AllAI',
  },
  {
    id: 'agritech-sicily',
    name: 'Agritech Sicily',
    description: 'IoT + AI irrigation platform — sensor data pipelines, weather forecasting, smart water management',
    tags: ['Next.js', 'TypeScript', 'PostgreSQL', 'Docker', 'IoT'],
    metric: 'Production-ready with AI irrigation',
    screenshot: '/screenshots/agritech.svg',
    github: 'https://github.com/alijendoubi/Agritech-Sicily',
  },
  {
    id: 'auralis',
    name: 'Auralis',
    description: 'Therapist workflow SaaS — appointment scheduling, intake forms, reminders, billing, client management',
    tags: ['SCSS', 'JavaScript', 'SaaS', 'Automation'],
    metric: 'Full clinic management suite',
    screenshot: '/screenshots/auralis.svg',
    github: 'https://github.com/alijendoubi/Auralis',
  },
  {
    id: 'visa-way',
    name: 'VisaWay',
    description: 'Smart visa application platform — automation, case management, document tracking',
    tags: ['TypeScript', 'Next.js', 'Automation'],
    metric: 'Application → approval pipeline',
    screenshot: '/screenshots/visa-way.svg',
    github: 'https://github.com/alijendoubi/VisaWay',
  },
  {
    id: 'crm',
    name: 'Renovation CRM',
    description: 'Custom CRM for energy renovation projects — heat pumps, insulation, project tracking',
    tags: ['PHP', 'MySQL', 'CRM', 'Dashboard'],
    metric: 'End-to-end project management',
    screenshot: '/screenshots/crm.svg',
    github: 'https://github.com/alijendoubi/CRM-1.1',
  },
];
