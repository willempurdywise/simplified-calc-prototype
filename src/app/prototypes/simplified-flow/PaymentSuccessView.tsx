'use client';

import React from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
import Image from 'next/image';
import Button from '../../components/Button';
import { RecipientProfile } from '@/app/utils/recipientData';

interface PaymentSuccessViewProps {
  recipient: RecipientProfile | null;
  onDone: () => void;
}

export function PaymentSuccessView({
  recipient,
  onDone
}: PaymentSuccessViewProps) {
  const recipientName = recipient?.name || 'them';

  return (
    <motion.div
      key="payment-success"
      className="h-full bg-wise-green-forest flex flex-col"
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
    >
      {/* Header */}
      <div className="px-4 py-4 flex justify-start items-center flex-shrink-0">
        <button
          onClick={onDone}
          className="w-10 h-10 rounded-full flex items-center justify-center"
          style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
        >
          <X className="h-6 w-6 text-wise-green-bright" />
        </button>
      </div>

      {/* Main Content - Flexbox centered between header and button */}
      <div className="flex-1 flex items-center justify-center">
        <motion.div
          className="flex flex-col items-center gap-4 w-full px-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.4,
            ease: [0.4, 0, 0.2, 1],
            delay: 0.2
          }}
        >
          {/* Confetti Illustration */}
          <div className="w-[248px] h-[248px] flex items-center justify-center p-6 mx-auto">
            <div className="relative w-full h-full">
              <Image
                src="/illos/confetti-personal.png"
                alt="Success"
                fill
                className="object-contain"
                priority
              />
            </div>
          </div>

          {/* Text Content */}
          <div className="flex flex-col gap-4 items-center text-center w-full">
            <h1 className="font-wise font-extrabold text-wise-green-bright uppercase text-[64px] leading-[0.85] w-full">
              All sent
            </h1>
            <p className="text-base font-normal leading-6 tracking-[-0.08px] w-full" style={{ color: '#E8EBE6' }}>
              It's with {recipientName}. Lightning fast, just like that!
            </p>
          </div>
        </motion.div>
      </div>

      {/* Done Button */}
      <div className="px-4 pb-[34px] pt-4 flex-shrink-0">
        <Button variant="primary" size="large" onClick={onDone} className="w-full">
          Done
        </Button>
      </div>
    </motion.div>
  );
}
