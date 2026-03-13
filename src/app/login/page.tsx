'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Button from '../components/Button';

export default function LoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Call API route to verify password
    const response = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });

    if (response.ok) {
      router.push('/');
      router.refresh();
    } else {
      setError('Incorrect password. Please try again.');
      setPassword('');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-6 w-full max-w-[452px] px-4">
        {/* Logo and Title */}
        <div className="flex flex-col items-center gap-[18px]">
          {/* Wise Fast Flag Logo */}
          <div className="w-[100px] h-[100px] bg-wise-green-bright rounded-[25px] flex items-center justify-center">
            <Image
              src="/wise.svg"
              alt="Wise"
              width={68}
              height={68}
              priority
              style={{ filter: 'brightness(0) saturate(100%) invert(11%) sepia(17%) saturate(4208%) hue-rotate(78deg) brightness(95%) contrast(102%)' }}
            />
          </div>

          {/* Title */}
          <h1
            className="font-wise font-extrabold text-wise-content-primary uppercase text-center pb-4"
            style={{
              fontSize: '52px',
              lineHeight: '0.85',
              fontFamily: 'WiseSans, Inter, system-ui, sans-serif'
            }}
          >
            SEND EXPERIENCE
          </h1>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-6 w-full">
          {/* Password Input */}
          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-wise-content-primary mb-2">
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-wise-border-neutral rounded-lg text-wise-content-primary text-base focus:outline-none focus:border-wise-interactive-primary transition-colors"
              placeholder="Enter password"
              autoFocus
              disabled={isLoading}
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {/* Enter Button */}
          <Button
            variant="primary"
            size="large"
            disabled={isLoading || !password}
            onClick={handleSubmit}
            className="w-full"
          >
            {isLoading ? 'Verifying...' : 'Enter'}
          </Button>
        </form>
      </div>
    </div>
  );
}
