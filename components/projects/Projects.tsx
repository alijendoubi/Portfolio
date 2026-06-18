'use client';

import SectionTitle from '@/components/shared/SectionTitle';
import ProjectCard from './ProjectCard';
import { projects } from '@/data/projects';

export default function Projects() {
  return (
    <section id="projects" className="py-20 md:py-32 px-4">
      <div className="max-w-6xl mx-auto">
        <SectionTitle command='ls projects/ --featured' />
        <div className="grid md:grid-cols-2 gap-6">
          {projects.map((project, i) => (
            <ProjectCard key={project.id} project={project} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
