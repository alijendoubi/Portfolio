export interface SkillCategory {
  category: string;
  items: { name: string; icon: string }[];
}

export const skills: SkillCategory[] = [
  {
    category: 'Frontend',
    items: [
      { name: 'React', icon: '/icons/react.svg' },
      { name: 'Next.js', icon: '/icons/nextjs.svg' },
      { name: 'TypeScript', icon: '/icons/typescript.svg' },
      { name: 'Tailwind CSS', icon: '/icons/tailwind.svg' },
    ],
  },
  {
    category: 'Backend',
    items: [
      { name: 'Node.js', icon: '/icons/nodejs.svg' },
      { name: 'Python', icon: '/icons/python.svg' },
      { name: 'Express', icon: '/icons/express.svg' },
      { name: 'PostgreSQL', icon: '/icons/postgresql.svg' },
    ],
  },
  {
    category: 'AI/Automation',
    items: [
      { name: 'n8n', icon: '/icons/n8n.svg' },
      { name: 'Claude API', icon: '/icons/claude.svg' },
      { name: 'LangChain', icon: '/icons/langchain.svg' },
      { name: 'LangGraph', icon: '/icons/langgraph.svg' },
    ],
  },
  {
    category: 'DevOps',
    items: [
      { name: 'Docker', icon: '/icons/docker.svg' },
      { name: 'Vercel', icon: '/icons/vercel.svg' },
      { name: 'Supabase', icon: '/icons/supabase.svg' },
      { name: 'Git', icon: '/icons/git.svg' },
    ],
  },
];
