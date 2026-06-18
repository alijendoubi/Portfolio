'use client';

import { motion } from 'framer-motion';
import SectionTitle from '@/components/shared/SectionTitle';
import { services } from '@/data/services';

export default function Services() {
  return (
    <section id="services" className="py-20 md:py-32 px-4">
      <div className="max-w-6xl mx-auto">
        <SectionTitle command="cat services.json" />
        <div className="grid md:grid-cols-3 gap-6">
          {services.map((svc, i) => (
            <motion.div
              key={svc.service}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.4 }}
              className="rounded-lg bg-card-bg border border-card-border p-6 hover:border-opacity-50 transition-colors"
              style={{ borderColor: svc.accent + '40' }}
            >
              <div className="font-mono text-sm leading-relaxed whitespace-pre-wrap break-words">
                <span className="text-dim">{'{\n'}</span>
                <span className="text-dim">{'  "service": '}</span>
                <span style={{ color: svc.accent }}>&quot;{svc.service}&quot;</span>
                <span className="text-dim">{',\n'}</span>
                <span className="text-dim">{'  "tools": '}</span>
                <span className="text-primary">{'[\n'}{svc.tools.map((t) => `    "${t}"`).join(',\n')}{'\n  ]'}</span>
                <span className="text-dim">{',\n'}</span>
                <span className="text-dim">{'  "result": '}</span>
                <span className="text-green">&quot;{svc.result}&quot;</span>
                <span className="text-dim">{',\n'}</span>
                <span className="text-dim">{'  "starting_at": '}</span>
                <span className="text-cyan">&quot;{svc.starting_at}&quot;</span>
                <span className="text-dim">{'\n}'}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
