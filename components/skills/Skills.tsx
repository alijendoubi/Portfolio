'use client';

import { motion } from 'framer-motion';
import SectionTitle from '@/components/shared/SectionTitle';
import { skills } from '@/data/skills';

export default function Skills() {
  return (
    <section id="skills" className="py-20 md:py-32 px-4">
      <div className="max-w-6xl mx-auto">
        <SectionTitle command="ls skills/" />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {skills.map((category, ci) => (
            <div key={category.category}>
              <h3 className="font-mono text-cyan text-sm mb-4">{category.category}/</h3>
              <div className="grid grid-cols-2 gap-3">
                {category.items.map((item, ii) => (
                  <motion.div
                    key={item.name}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: (ci * 4 + ii) * 0.05, duration: 0.3 }}
                    className="group relative p-3 rounded-lg border border-card-border bg-card-bg hover:border-cyan/30 transition-colors text-center"
                  >
                    <div className="w-10 h-10 mx-auto mb-2 rounded bg-bg flex items-center justify-center group-hover:brightness-150 transition-all">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.icon} alt={item.name} width={24} height={24} className="opacity-70 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <span className="text-xs font-mono text-primary">{item.name}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
