"use client";

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Delete } from 'lucide-react';
import Button from './Button';
import { verifyPin, obfuscateClientCode } from '../utils/pinSecurity';

interface PinProtectionProps {
  children: React.ReactNode;
  onAuthenticated: () => void;
}

export default function PinProtection({ children, onAuthenticated }: PinProtectionProps) {
  const [pin, setPin] = useState('');
  const [isShaking, setIsShaking] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [isBlocked, setIsBlocked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState('');

  const MAX_ATTEMPTS = 7;
  const BLOCK_DURATION = 30 * 60 * 1000;

  useEffect(() => {
    obfuscateClientCode();

    const pinHash = process.env.NEXT_PUBLIC_PIN_HASH;
    console.log('Environment check:', {
      hasHash: !!pinHash,
      nodeEnv: process.env.NODE_ENV,
      hashLength: pinHash?.length || 0
    });

    if (!pinHash) {
      setError('PIN system not configured. Please contact administrator.');
      return;
    }

    if (typeof window === 'undefined') return;

    const stored = sessionStorage.getItem('pin_auth_token');
    const timestamp = sessionStorage.getItem('pin_auth_time');
    
    if (stored && timestamp) {
      const authTime = parseInt(timestamp);
      const currentTime = Date.now();
      const sessionDuration = 60 * 60 * 1000;
      
      if (currentTime - authTime < sessionDuration) {
        setIsAuthenticated(true);
        onAuthenticated();
        return;
      } else {
        sessionStorage.removeItem('pin_auth_token');
        sessionStorage.removeItem('pin_auth_time');
      }
    }

    const storedAttempts = localStorage.getItem('pin_fail_count');
    const storedBlockTime = localStorage.getItem('pin_block_until');
    
    if (storedAttempts) {
      setAttempts(parseInt(storedAttempts));
    }
    
    if (storedBlockTime) {
      const blockUntil = parseInt(storedBlockTime);
      if (Date.now() < blockUntil) {
        setIsBlocked(true);
      } else {
        localStorage.removeItem('pin_fail_count');
        localStorage.removeItem('pin_block_until');
        setAttempts(0);
      }
    }
  }, [onAuthenticated]);

  const handleNumberPress = (number: string) => {
    if (isBlocked || pin.length >= 4 || isVerifying) return;
    
    setError('');
    const newPin = pin + number;
    setPin(newPin);
    
    if (newPin.length === 4) {
      setTimeout(() => handleSubmit(newPin), 200);
    }
  };

  const handleSubmit = async (pinToVerify?: string) => {
    const currentPin = pinToVerify || pin;
    if (isBlocked || currentPin.length === 0 || isVerifying) return;

    setIsVerifying(true);
    setError('');

    try {
      const isValid = await verifyPin(currentPin);
      
      if (isValid) {
        const authToken = btoa(Date.now().toString() + Math.random().toString(36));
        sessionStorage.setItem('pin_auth_token', authToken);
        sessionStorage.setItem('pin_auth_time', Date.now().toString());
        
        localStorage.removeItem('pin_fail_count');
        localStorage.removeItem('pin_block_until');
        
        setIsAuthenticated(true);
        onAuthenticated();
      } else {
        handleFailedAttempt();
      }
    } catch (err) {
      console.error('PIN verification error:', err);
      setError('Verification failed');
      handleFailedAttempt();
    } finally {
      setIsVerifying(false);
    }
  };

  const handleFailedAttempt = () => {
    const newAttempts = attempts + 1;
    setAttempts(newAttempts);
    if (typeof window !== 'undefined') {
      localStorage.setItem('pin_fail_count', newAttempts.toString());
    }

    if (newAttempts >= MAX_ATTEMPTS) {
      const blockUntil = Date.now() + BLOCK_DURATION;
      setIsBlocked(true);
      if (typeof window !== 'undefined') {
        localStorage.setItem('pin_block_until', blockUntil.toString());
      }
    }

    setIsShaking(true);
    setPin('');
    
    setTimeout(() => {
      setIsShaking(false);
    }, 500);
  };

  const handleBackspace = () => {
    if (isBlocked || isVerifying) return;
    setPin(prev => prev.slice(0, -1));
    setError('');
  };

  if (error && !process.env.NEXT_PUBLIC_PIN_HASH) {
    return (
      <div className="min-h-screen bg-wise-background-screen flex items-center justify-center px-6">
        <div className="text-center">
          <h1 className="font-wise text-wise-content-primary mb-4">CONFIGURATION ERROR</h1>
          <p className="text-wise-content-secondary mb-2">PIN system not configured</p>
          <p className="text-wise-content-tertiary text-sm">
            Environment variable NEXT_PUBLIC_PIN_HASH not found
          </p>
          <p className="text-wise-content-tertiary text-xs mt-2">
            Contact administrator to configure PIN access
          </p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <>{children}</>;
  }

  if (isBlocked) {
    const blockTime = typeof window !== 'undefined' ? localStorage.getItem('pin_block_until') : null;
    const remainingTime = blockTime ? Math.ceil((parseInt(blockTime) - Date.now()) / 1000 / 60) : 0;
    
    return (
      <div className="min-h-screen bg-wise-background-screen flex items-center justify-center px-6">
        <div className="text-center">
          <h1 className="font-wise text-wise-content-primary mb-4">ACCESS BLOCKED</h1>
          <p className="text-wise-content-secondary mb-2">Too many failed attempts</p>
          <p className="text-wise-content-tertiary text-sm">
            Try again in {remainingTime} minutes
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-wise-background-screen flex items-center justify-center px-6">
      <div className="w-full flex flex-col items-center">


        <motion.div 
          className="flex justify-center gap-4 mb-12"
          animate={isShaking ? { x: [-10, 10, -10, 10, 0] } : {}}
          transition={{ duration: 0.5 }}
        >
          {[0, 1, 2, 3].map((index) => (
            <div
              key={index}
              className={`w-4 h-4 rounded-full border-2 transition-all duration-200 ${
                isVerifying ? 'animate-pulse' : ''
              }`}
              style={{
                backgroundColor: index < pin.length ? 'var(--wise-interactive-primary)' : 'transparent',
                borderColor: 'var(--wise-interactive-primary)'
              }}
            />
          ))}
        </motion.div>

        <div className="grid grid-cols-3 gap-3">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => (
            <Button
              key={number}
              variant="neutral-grey"
              size="large"
              onClick={() => handleNumberPress(number.toString())}
              className="w-16 h-16 rounded-full text-xl font-semibold"
              disabled={isVerifying}
            >
              {number}
            </Button>
          ))}
          
          <div className="w-16 h-16" />
          
          <Button
            variant="neutral-grey"
            size="large"
            onClick={() => handleNumberPress('0')}
            className="w-16 h-16 rounded-full text-xl font-semibold"
            disabled={isVerifying}
          >
            0
          </Button>
          
          <Button
            variant="neutral-grey"
            size="large"
            onClick={handleBackspace}
            className="w-16 h-16 rounded-full"
            iconOnly
            disabled={isVerifying}
          >
            <Delete className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}