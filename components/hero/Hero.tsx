'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { GlitchText } from '@/effects/GlitchText';
import { MovingGrid } from '@/effects/MovingGrid';
import { FloatingOrbs } from '@/effects/FloatingOrbs';
import { ScanLine } from '@/effects/ScanLine';
import { TypedText } from '@/effects/TypedText';
import ScrollIndicator from './ScrollIndicator';

export default function Hero() {
  const [typingDone, setTypingDone] = useState(false);

  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden">
      {/* Background effects */}
      <MovingGrid color="#00ffd5" opacity={0.05} />
      <FloatingOrbs opacity={0.15} />
      <ScanLine opacity={0.1} />

      {/* Content */}
      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
        <div className="mb-6">
          <TypedText
            text="> ali.init()"
            speed={40}
            className="text-green font-mono text-lg md:text-xl"
            onComplete={() => setTypingDone(true)}
          />
        </div>

        {typingDone && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <GlitchText
                text="Ali Jendoubi"
                className="text-4xl md:text-6xl lg:text-7xl font-mono font-bold text-primary"
              />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="text-lg md:text-xl text-dim mt-4 font-sans"
            >
              Full-Stack Developer &amp; Automation Engineer
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.5 }}
              className="text-base md:text-lg text-primary/80 mt-2 font-sans"
            >
              I build systems that save businesses 15-20 hours/week.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.5 }}
              className="flex gap-4 justify-center mt-8"
            >
              <a
                href="#projects"
                className="px-6 py-3 border border-cyan text-cyan font-mono text-sm hover:bg-cyan/10 transition-colors"
              >
                View Work
              </a>
              <a
                href="#contact"
                className="px-6 py-3 border border-green text-green font-mono text-sm hover:bg-green/10 transition-colors"
              >
                Hire Me
              </a>
            </motion.div>
          </>
        )}
      </div>

      <ScrollIndicator />
    </section>
  );
}
