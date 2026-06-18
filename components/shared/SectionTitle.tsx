'use client';

import { motion } from 'framer-motion';

interface SectionTitleProps {
  command: string;
  id?: string;
}

export default function SectionTitle({ command, id }: SectionTitleProps) {
  return (
    <motion.h2
      id={id}
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.5 }}
      className="text-2xl md:text-3xl font-mono mb-8 md:mb-12"
    >
      <span className="text-cyan">{'> '}</span>
      <span className="text-primary">{command}</span>
      <span className="animate-pulse text-cyan">_</span>
    </motion.h2>
  );
}
