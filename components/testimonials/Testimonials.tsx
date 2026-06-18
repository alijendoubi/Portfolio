'use client';

import { motion } from 'framer-motion';
import SectionTitle from '@/components/shared/SectionTitle';

const testimonials = [
  {
    hash: 'a3f7c2d',
    quote: 'Ali delivered exactly what we needed for the pilot',
    author: 'Giuseppe Galati',
    role: 'Co-founder @ Bedly',
  },
  {
    hash: 'b91e4a1',
    quote: 'Most complete continuous learning proposal across all candidates',
    author: 'Jo\u00e3o Cunha',
    role: 'CTO @ Vertalis',
  },
];

export default function Testimonials() {
  return (
    <section id="testimonials" className="py-20 md:py-32 px-4">
      <div className="max-w-6xl mx-auto">
        <SectionTitle command='git log --oneline reviews/' />
        <div className="space-y-4">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.hash}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.2, duration: 0.4 }}
              className="font-mono text-sm md:text-base"
            >
              <span className="text-green">{t.hash}</span>
              <span className="text-dim"> — </span>
              <span className="text-primary">&quot;{t.quote}&quot;</span>
              <span className="text-dim"> — {t.author}, {t.role}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
