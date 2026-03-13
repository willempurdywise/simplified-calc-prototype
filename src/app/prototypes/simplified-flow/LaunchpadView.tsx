import React from 'react';
import { UserRound, Eye, ChartColumnIncreasing, Home, CreditCard, Users, Repeat } from 'lucide-react';
import Button from '@/app/components/Button';
import Footer from '@/app/components/Footer';
import Image from 'next/image';

interface LaunchpadViewProps {
  onStartSend: () => void;
  direction?: 'forward' | 'backward';
  onSwitchToNewCustomer?: () => void;
}

export function LaunchpadView({ onStartSend, direction = 'forward', onSwitchToNewCustomer }: LaunchpadViewProps) {
  return (
    <div
      className="h-full bg-wise-background-screen flex flex-col overflow-hidden absolute inset-0"
    >
      {/* Header */}
      <div className="px-4 py-4 flex justify-between items-center flex-shrink-0">
        <div className="flex items-center">
          <Button variant="neutral-grey" size="medium" iconOnly>
            <UserRound className="h-5 w-5" />
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="primary" size="small">
            Earn $115
          </Button>
          <Button variant="neutral-grey" size="medium" iconOnly>
            <Eye className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 px-4 py-2 overflow-y-auto">
        {/* Balance Section */}
        <div className="mb-6">
          <h6 className="text-base font-normal text-wise-content-tertiary text-left">Total balance</h6>
          <div className="flex items-center gap-3 mt-2">
            <h3 className="text-wise-content-primary font-semibold" style={{ fontSize: '1.75rem', lineHeight: '1.75rem' }}>
              13,893.86 GBP
            </h3>
            <Button variant="neutral-grey" size="medium" iconOnly>
              <ChartColumnIncreasing className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 mb-6">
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

        {/* Wallet Cards Carousel */}
        <div className="mb-6 -mx-4">
          <div className="flex gap-4 overflow-x-visible pl-4">
            {/* Account Card */}
            <div className="flex-shrink-0">
              <Image
                src="/wallets/Account-card@2x.png"
                alt="Account"
                width={336}
                height={211}
                className="rounded-2xl"
              />
            </div>

            {/* Savings Card */}
            <div className="flex-shrink-0">
              <Image
                src="/wallets/Savings-card@2x.png"
                alt="Savings"
                width={336}
                height={211}
                className="rounded-2xl"
              />
            </div>
          </div>
        </div>

        {/* Tasks Section */}
        <div className="mt-6">
          <h3 className="text-wise-content-primary font-semibold text-xl mb-4 text-left">Tasks</h3>
          <div className="bg-wise-interactive-neutral-grey-mid rounded-2xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-wise-background-screen rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-wise-content-secondary">
                  <path d="M12 19V5M5 12l7-7 7 7" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-base font-semibold text-wise-content-primary mb-1 text-left">
                  Still need to send 200,000 GBP?
                </p>
                <p className="text-sm text-wise-content-secondary text-left">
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

        {/* Switch to New Customer Button */}
        <div className="pb-32 flex justify-center">
          <Button variant="secondary-neutral" size="medium" onClick={onSwitchToNewCustomer || (() => console.log('clicked'))} className="bg-wise-background-neutral">
            Switch to new customer
          </Button>
        </div>
      </div>

      <Footer
        buttons={[
          {
            id: 'home',
            icon: <Home className="h-6 w-6" />,
            label: 'Home',
            children: 'Home',
            isActive: true
          },
          {
            id: 'card',
            icon: <CreditCard className="h-6 w-6" />,
            label: 'Card',
            children: 'Card',
            isActive: false
          },
          {
            id: 'recipients',
            icon: <Users className="h-6 w-6" />,
            label: 'Recipients',
            children: 'Recipients',
            isActive: false
          },
          {
            id: 'payments',
            icon: <Repeat className="h-6 w-6" />,
            label: 'Payments',
            children: 'Payments',
            isActive: false
          }
        ]}
        layout="navigation"
      />
    </div>
  );
}
