'use client';

import { useState } from 'react';
import SectionTitle from '@/components/shared/SectionTitle';
import ProjectCard from './ProjectCard';
import { projects } from '@/data/projects';

export default function Projects() {
  const [showAll, setShowAll] = useState(false);
  const featured = projects.filter((p) => p.featured);
  const displayed = showAll ? projects : featured;

  return (
    <section id="projects" className="py-20 md:py-32 px-4">
      <div className="max-w-6xl mx-auto">
        <SectionTitle command={showAll ? 'ls projects/' : 'ls projects/ --featured'} />
        <div className="grid md:grid-cols-2 gap-6">
          {displayed.map((project, i) => (
            <ProjectCard key={project.id} project={project} index={i} />
          ))}
        </div>
        <div className="text-center mt-8">
          <button
            onClick={() => setShowAll(!showAll)}
            className="px-6 py-2 border border-cyan/40 text-cyan font-mono text-sm hover:bg-cyan/10 transition-colors"
          >
            {showAll ? '> ls --featured' : `> ls -a  (${projects.length - featured.length} more)`}
          </button>
        </div>
      </div>
    </section>
  );
}
