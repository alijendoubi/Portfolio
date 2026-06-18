'use client';

import { motion } from 'framer-motion';
import SectionTitle from '@/components/shared/SectionTitle';

const posts = [
  { date: '2026-06-10', title: 'Building Motion Design Videos with Remotion + ElevenLabs' },
  { date: '2026-05-30', title: 'LLM Feedback Loop Architecture — Continuous Improvement at Inference Time' },
  { date: '2026-05-18', title: 'Building a Sensory Array in Rust for Real-Time Market Data' },
];

export default function Blog() {
  return (
    <section id="blog" className="py-20 md:py-32 px-4">
      <div className="max-w-6xl mx-auto">
        <SectionTitle command='ls blog/ | head -3' />
        <div className="space-y-3">
          {posts.map((post, i) => (
            <motion.div
              key={post.date}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.3 }}
              className="font-mono text-sm md:text-base cursor-pointer hover:text-cyan transition-colors"
            >
              <span className="text-dim">-rw-r--r--  </span>
              <span className="text-dim">{post.date}  </span>
              <span className="text-primary">&quot;{post.title}&quot;</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
