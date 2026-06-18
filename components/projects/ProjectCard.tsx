'use client';

import { motion } from 'framer-motion';
import type { Project } from '@/data/projects';

interface ProjectCardProps {
  project: Project;
  index: number;
}

export default function ProjectCard({ project, index }: ProjectCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
      className="group rounded-lg border border-card-border bg-card-bg overflow-hidden hover:border-cyan/30 transition-colors"
    >
      <div className="aspect-video bg-bg flex items-center justify-center border-b border-card-border">
        <span className="font-mono text-dim text-sm">{project.name}</span>
      </div>
      <div className="p-5">
        <h3 className="font-mono text-lg text-primary mb-2">{project.name}</h3>
        <p className="text-sm text-dim font-sans mb-3">{project.description}</p>
        <div className="flex flex-wrap gap-2 mb-3">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="text-xs font-mono px-2 py-0.5 border border-cyan/30 text-cyan rounded"
            >
              {tag}
            </span>
          ))}
        </div>
        <p className="text-sm font-mono text-green font-bold">{project.metric}</p>
      </div>
    </motion.div>
  );
}
