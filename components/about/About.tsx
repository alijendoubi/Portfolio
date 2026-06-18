'use client';

import { motion } from 'framer-motion';
import SectionTitle from '@/components/shared/SectionTitle';
import TerminalWindow from '@/components/shared/TerminalWindow';

const bioLines = [
  'Full-stack developer and automation engineer based in Italy.',
  'I build hospitality SaaS, AI-powered data pipelines, and',
  'workflow automation systems with n8n.',
  '',
  'Currently: building Bedly (hospitality platform in live pilot),',
  'freelance automation engineering, and hunting for the right',
  'full-time role.',
  '',
  'I believe every repetitive task is a bug waiting to be automated.',
];

const languages = [
  { lang: 'AR', level: 'native', color: 'text-cyan' },
  { lang: 'EN', level: 'C1', color: 'text-green' },
  { lang: 'FR', level: 'B2', color: 'text-accent-purple' },
  { lang: 'IT', level: 'learning', color: 'text-dim' },
];

export default function About() {
  return (
    <section id="about" className="py-20 md:py-32 px-4">
      <div className="max-w-6xl mx-auto">
        <SectionTitle command="cat about.md" />

        <div className="grid md:grid-cols-2 gap-8 md:gap-12">
          <TerminalWindow title="about.md">
            <div className="font-mono text-sm md:text-base leading-relaxed">
              {bioLines.map((line, i) => (
                <motion.p
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.3 }}
                  className={line === '' ? 'h-4' : 'text-primary/90'}
                >
                  {line}
                </motion.p>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 mt-6 pt-4 border-t border-card-border">
              {languages.map((l) => (
                <span
                  key={l.lang}
                  className={`font-mono text-xs px-3 py-1 border border-card-border rounded ${l.color}`}
                >
                  {l.lang} <span className="text-dim">— {l.level}</span>
                </span>
              ))}
            </div>
          </TerminalWindow>

          <div className="flex items-center justify-center">
            <div className="w-full max-w-sm aspect-square rounded-lg border border-card-border bg-card-bg flex items-center justify-center font-mono text-dim text-center p-8">
              <pre className="text-xs md:text-sm leading-tight text-green/60">
{`    ╔══════════╗
    ║  ali.j   ║
    ║  ┌────┐  ║
    ║  │ >_ │  ║
    ║  └────┘  ║
    ╚══════════╝`}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
