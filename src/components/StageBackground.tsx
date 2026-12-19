import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface StageBackgroundProps {
  children?: React.ReactNode;
}

const FAIRY_LIGHTS = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  delay: (i % 5) * 0.45,
  duration: 2.2 + (i % 4) * 0.4,
}));

const SNOWFLAKES = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  left: `${(i * 4.3 + (i % 3) * 1.7) % 100}%`,
  size: 4 + (i % 4) * 2,
  delay: (i % 7) * 1.1,
  duration: 10 + (i % 5) * 2.5,
  drift: (i % 2 === 0 ? 1 : -1) * (14 + (i % 3) * 8),
  opacity: 0.18 + (i % 4) * 0.08,
}));

/**
 * Festive Midnight Pine stage backdrop with warm gold fairy lights and ambient falling snowflakes.
 * Respects `prefers-reduced-motion`.
 */
export function StageBackground({ children }: StageBackgroundProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden text-white select-none"
      style={{
        background: 'linear-gradient(160deg, #071A14 0%, #0A231B 48%, #0D2B20 100%)',
      }}
    >
      {/* Subtle radial festive glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 15%, rgba(245, 197, 66, 0.10) 0%, rgba(217, 56, 58, 0.05) 38%, transparent 70%)',
        }}
      />

      {/* Top warm gold fairy lights strip */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-4 pt-2"
      >
        <div className="absolute top-2.5 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#F5C542]/30 to-transparent" />
        {FAIRY_LIGHTS.map((light) => (
          <motion.span
            key={light.id}
            className="relative h-2 w-2 rounded-full bg-[#F5C542]"
            style={{
              boxShadow: '0 0 10px 2px rgba(245, 197, 66, 0.65)',
            }}
            animate={
              prefersReducedMotion
                ? { opacity: 0.75 }
                : {
                    opacity: [0.35, 1, 0.45],
                    scale: [0.9, 1.15, 0.95],
                  }
            }
            transition={
              prefersReducedMotion
                ? undefined
                : {
                    duration: light.duration,
                    delay: light.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }
            }
          />
        ))}
      </div>

      {/* Ambient falling snowflakes */}
      {!prefersReducedMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          {SNOWFLAKES.map((flake) => (
            <motion.span
              key={flake.id}
              className="absolute -top-4 rounded-full bg-white"
              style={{
                left: flake.left,
                width: flake.size,
                height: flake.size,
                opacity: flake.opacity,
              }}
              animate={{
                y: ['0vh', '106vh'],
                x: [0, flake.drift, 0],
              }}
              transition={{
                duration: flake.duration,
                delay: flake.delay,
                repeat: Infinity,
                ease: 'linear',
              }}
            />
          ))}
        </div>
      )}

      {/* Stage content */}
      <div className="relative z-10 min-h-screen w-full">{children}</div>
    </div>
  );
}
