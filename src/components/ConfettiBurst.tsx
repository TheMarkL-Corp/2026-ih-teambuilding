import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface ConfettiBurstProps {
  triggerKey: number;
}

const COLORS = ['#F5C542', '#D9383A', '#34D399', '#FDE68A', '#FB7185'];

/**
 * Triggerable festive gold/crimson/emerald particle burst using Framer Motion.
 */
export function ConfettiBurst({ triggerKey }: ConfettiBurstProps) {
  const prefersReducedMotion = useReducedMotion();

  const particles = useMemo(() => {
    if (triggerKey <= 0) return [];
    return Array.from({ length: 42 }, (_, i) => {
      const angle = (i / 42) * Math.PI * 2 + (i % 3) * 0.12;
      const distance = 120 + (i % 6) * 48;
      return {
        id: `${triggerKey}-${i}`,
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance - 40,
        rotate: (i % 2 === 0 ? 1 : -1) * (180 + (i % 5) * 75),
        size: 6 + (i % 4) * 2.5,
        color: COLORS[i % COLORS.length],
        delay: (i % 4) * 0.02,
      };
    });
  }, [triggerKey]);

  if (prefersReducedMotion || triggerKey <= 0) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
    >
      {particles.map((particle) => (
        <motion.span
          key={particle.id}
          className="absolute rounded-sm"
          style={{
            width: particle.size,
            height: particle.size * 0.65,
            backgroundColor: particle.color,
          }}
          initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }}
          animate={{
            x: particle.x,
            y: particle.y + 90,
            scale: [0.6, 1.15, 0.85],
            opacity: [1, 1, 0],
            rotate: particle.rotate,
          }}
          transition={{
            duration: 1.35,
            delay: particle.delay,
            ease: [0.16, 1, 0.3, 1],
          }}
        />
      ))}
    </div>
  );
}
