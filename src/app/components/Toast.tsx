import React from 'react';
import { motion } from 'motion/react';

interface ToastProps {
  text: string;
  isVisible: boolean;
}

export function Toast({ text, isVisible }: ToastProps) {
  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={isVisible ? { y: 0, opacity: 1 } : { y: 100, opacity: 0 }}
      transition={{
        type: "spring",
        stiffness: 400,
        damping: 40,
        mass: 0.8
      }}
      className="px-4 pb-4 pointer-events-none"
    >
      <div
        className="bg-wise-content-primary rounded-2xl px-4 py-3 shadow-lg"
        style={{
          minHeight: '48px',
          display: 'flex',
          alignItems: 'center'
        }}
      >
        <p
          className="text-white text-base font-normal leading-[1.55] tracking-[-0.006em]"
          style={{
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}
        >
          {text}
        </p>
      </div>
    </motion.div>
  );
}
