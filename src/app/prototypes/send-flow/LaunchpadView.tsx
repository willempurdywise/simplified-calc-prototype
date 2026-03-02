import React from 'react';
import { UserRound, Eye, ChartColumnIncreasing } from 'lucide-react';
import Button from '@/app/components/Button';
import Image from 'next/image';

interface LaunchpadViewProps {
  onStartSend: () => void;
}

export function LaunchpadView({ onStartSend }: LaunchpadViewProps) {
  return (
    <div className="h-full bg-wise-background-screen flex flex-col overflow-y-auto">
      {/* Header */}
      <div className="px-4 py-4 flex justify-between items-center">
        <div className="flex items-center">
          <Button variant="neutral-grey" size="medium" iconOnly>
            <UserRound className="h-5 w-5" />
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="primary" size="small">
            Earn $115
          </Button>
          <Button variant="neutral-grey" size="small" iconOnly>
            <Eye className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 px-4 py-2">
        {/* Balance Section */}
        <div className="mb-6">
          <h6 className="text-base font-normal text-wise-content-tertiary">Total balance</h6>
          <div className="flex items-center gap-3 mt-2">
            <h3 className="text-wise-content-primary font-semibold" style={{ fontSize: '1.75rem', lineHeight: '1.75rem' }}>
              82.00 USD
            </h3>
            <Button variant="neutral-grey" size="small" iconOnly>
              <ChartColumnIncreasing className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 mb-6">
          <Button variant="primary" size="small" onClick={onStartSend}>
            Send
          </Button>
          <Button variant="neutral" size="small">
            Add money
          </Button>
          <Button variant="neutral" size="small">
            Request
          </Button>
        </div>

        {/* Currency Accounts */}
        <div className="flex gap-3 mb-6 overflow-x-auto scrollbar-hide pb-2">
          {/* GBP Account */}
          <div className="bg-wise-interactive-neutral-grey-mid rounded-2xl p-5 flex-shrink-0" style={{ width: '280px' }}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0">
                <Image
                  src="/flags/United Kingdom.svg"
                  alt="GBP"
                  width={48}
                  height={48}
                  className="object-cover"
                />
              </div>
              <span className="text-xl font-semibold text-wise-content-primary">GBP</span>
            </div>

            <div className="flex items-center gap-2 text-sm text-wise-content-tertiary mb-3">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-wise-content-tertiary">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span>·· 41119</span>
            </div>

            <div className="text-4xl font-bold text-wise-content-primary">
              45.75
            </div>
          </div>

          {/* USD Account */}
          <div className="bg-wise-interactive-neutral-grey-mid rounded-2xl p-5 flex-shrink-0" style={{ width: '280px' }}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0">
                <Image
                  src="/flags/United States.svg"
                  alt="USD"
                  width={48}
                  height={48}
                  className="object-cover"
                />
              </div>
              <span className="text-xl font-semibold text-wise-content-primary">USD</span>
            </div>

            <div className="flex items-center gap-2 text-sm text-wise-content-tertiary mb-3">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-wise-content-tertiary">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span>·· 38454</span>
            </div>

            <div className="text-4xl font-bold text-wise-content-primary">
              11.84
            </div>
          </div>
        </div>

        {/* Tasks Section */}
        <div className="mt-6">
          <h3 className="text-wise-content-primary font-semibold text-xl mb-4">Tasks</h3>
          <div className="bg-wise-interactive-neutral-grey-mid rounded-2xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-wise-background-screen rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-wise-content-secondary">
                  <path d="M12 19V5M5 12l7-7 7 7" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-base font-semibold text-wise-content-primary mb-1">
                  Still need to send 200,000 GBP?
                </p>
                <p className="text-sm text-wise-content-secondary">
                  You&apos;re almost done — check the details and we&apos;ll handle the rest.
                </p>
                <div className="flex gap-2 mt-3">
                  <Button variant="primary" size="small">
                    Check details
                  </Button>
                  <Button variant="neutral-grey" size="small">
                    Dismiss
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Transactions Section */}
        <div className="mt-6 pb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-wise-content-primary font-semibold text-xl">Transactions</h3>
            <button className="text-wise-link-content font-semibold text-sm underline">
              See all
            </button>
          </div>
          <div className="text-wise-content-tertiary text-sm">
            <div className="flex items-center justify-between py-3 border-b border-wise-border-neutral">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-wise-background-neutral rounded-full flex items-center justify-center">
                  <span className="text-sm">📤</span>
                </div>
                <div>
                  <p className="text-wise-content-primary font-medium">Sent • Jan 8</p>
                  <p className="text-sm text-wise-content-tertiary">To recipient</p>
                </div>
              </div>
              <span className="text-wise-content-primary font-semibold">675.69 USD</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
