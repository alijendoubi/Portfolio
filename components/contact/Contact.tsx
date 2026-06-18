'use client';

import { useState, FormEvent } from 'react';
import { motion } from 'framer-motion';
import SectionTitle from '@/components/shared/SectionTitle';
import TerminalWindow from '@/components/shared/TerminalWindow';

export default function Contact() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus('sending');
    const form = e.currentTarget;
    try {
      const res = await fetch('https://formspree.io/f/xpwdkjqo', {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      setStatus(res.ok ? 'sent' : 'error');
      if (res.ok) form.reset();
    } catch {
      setStatus('error');
    }
  };

  return (
    <section id="contact" className="py-20 md:py-32 px-4">
      <div className="max-w-6xl mx-auto">
        <SectionTitle command="./contact.sh" />
        <div className="grid md:grid-cols-2 gap-8">
          <TerminalWindow title="contact-form.sh">
            <form onSubmit={handleSubmit} className="space-y-4 font-mono text-sm">
              <div>
                <label className="text-green">$ name: </label>
                <input
                  name="name"
                  required
                  className="bg-transparent border-b border-card-border text-primary outline-none w-full mt-1 pb-1 focus:border-cyan transition-colors"
                />
              </div>
              <div>
                <label className="text-green">$ email: </label>
                <input
                  name="email"
                  type="email"
                  required
                  className="bg-transparent border-b border-card-border text-primary outline-none w-full mt-1 pb-1 focus:border-cyan transition-colors"
                />
              </div>
              <div>
                <label className="text-green">$ message: </label>
                <textarea
                  name="message"
                  required
                  rows={4}
                  className="bg-transparent border border-card-border text-primary outline-none w-full mt-1 p-2 focus:border-cyan transition-colors rounded"
                />
              </div>
              <button
                type="submit"
                disabled={status === 'sending'}
                className="px-6 py-2 border border-cyan text-cyan font-mono text-sm hover:bg-cyan/10 transition-colors disabled:opacity-50"
              >
                {status === 'sending' ? 'Executing...' : status === 'sent' ? 'Sent!' : 'Execute'}
              </button>
              {status === 'error' && (
                <p className="text-accent-red text-xs">Error sending message. Try again.</p>
              )}
            </form>
          </TerminalWindow>

          <div className="flex items-center">
            <div className="font-mono text-sm space-y-3">
              <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
                <span className="text-dim">→ </span>
                <a href="https://github.com/alijendoubi" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-cyan transition-colors">
                  github.com/alijendoubi
                </a>
              </motion.div>
              <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 }}>
                <span className="text-dim">→ </span>
                <a href="https://linkedin.com/in/ali-jendoubi-ab66b2213" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-cyan transition-colors">
                  linkedin.com/in/ali-jendoubi
                </a>
              </motion.div>
              <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.3 }}>
                <span className="text-dim">→ </span>
                <a href="https://github.com/alijendoubi" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-cyan transition-colors">
                  github.com/alijendoubi
                </a>
              </motion.div>
              <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.4 }}>
                <span className="text-dim">→ </span>
                <a href="mailto:alijendoubi070@gmail.com" className="text-primary hover:text-cyan transition-colors">
                  alijendoubi070@gmail.com
                </a>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
