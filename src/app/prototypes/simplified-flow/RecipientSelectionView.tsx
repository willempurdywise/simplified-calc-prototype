import React, { useState } from 'react';
import { X, Search, Plus, Upload } from 'lucide-react';
import { motion } from 'framer-motion';
import Button from '@/app/components/Button';
import { getRecentRecipients, getAllRecipients, getMyAccounts, RecipientProfile, isWiseRecipient } from '@/app/utils/recipientData';
import Image from 'next/image';

interface RecipientSelectionViewProps {
  direction: 'forward' | 'backward';
  onSelectRecipient: (recipient: RecipientProfile) => void;
  onBack: () => void;
}

export function RecipientSelectionView({ direction, onSelectRecipient, onBack }: RecipientSelectionViewProps) {
  const [filter, setFilter] = useState<'all' | 'my-accounts' | 'recent'>('recent');
  const recentRecipients = getRecentRecipients();
  const allRecipients = getAllRecipients();

  // Get filtered recipients based on selected filter
  const getFilteredRecipients = () => {
    if (filter === 'recent') {
      return recentRecipients;
    } else if (filter === 'my-accounts') {
      return getMyAccounts();
    }
    return allRecipients;
  };

  const filteredRecipients = getFilteredRecipients();

  const renderRecipient = (recipient: RecipientProfile) => {
    const hasImage = recipient.avatar;
    const flagBadge = recipient.badges?.find(b => b.flag);
    const isWise = isWiseRecipient(recipient);

    return (
      <button
        key={recipient.id}
        onClick={() => onSelectRecipient(recipient)}
        className="flex items-center gap-3 py-3 w-full rounded-lg"
      >
        <div className="relative flex-shrink-0">
          {hasImage ? (
            <div className="w-12 h-12 rounded-full overflow-hidden bg-wise-background-neutral">
              <Image
                src={recipient.avatar!}
                alt={recipient.name}
                width={48}
                height={48}
                className="object-cover"
              />
            </div>
          ) : (
            <div className="w-12 h-12 rounded-full bg-wise-background-neutral flex items-center justify-center">
              <span className="text-lg font-semibold text-wise-content-primary">
                {recipient.initials || recipient.name.substring(0, 2).toUpperCase()}
              </span>
            </div>
          )}
          {(flagBadge || isWise) && (
            <div
              className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white bg-white flex items-center justify-center overflow-hidden"
              style={isWise ? { backgroundColor: '#9FE870' } : undefined}
            >
              {isWise ? (
                <div className="w-3 h-3 flex items-center justify-center">
                  <svg width="12" height="12" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M16.6875 35.9137L24.9669 26.1742H24.9645L19.9316 17.3438H47.3125L36.7144 46.6453H30.7088L39.4858 22.3349H28.1638L30.6815 26.6952L30.669 26.8153L26.798 31.3208H33.132L31.4701 35.9137H16.6875Z" fill="#163300"/>
                  </svg>
                </div>
              ) : (
                <div className="w-full h-full rounded-full border border-wise-border-neutral overflow-hidden bg-white">
                  <Image
                    src={flagBadge!.flag!}
                    alt="Flag"
                    width={20}
                    height={20}
                    className="object-cover w-full h-full"
                  />
                </div>
              )}
            </div>
          )}
        </div>
        <div className="flex-1 text-left min-w-0">
          <p className="font-semibold text-wise-content-primary truncate">
            {recipient.name}
          </p>
          <p className="text-xs text-wise-content-tertiary truncate flex items-center">
            {isWise ? (
              recipient.handle
            ) : (
              <>
                {recipient.bankName && recipient.accountNumber ? (
                  <>
                    {recipient.bankName} <span className="text-[3px] leading-none mx-1">•</span> Ends {recipient.accountNumber.slice(-4)}
                  </>
                ) : (
                  recipient.email
                )}
              </>
            )}
          </p>
        </div>
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="text-wise-content-tertiary flex-shrink-0"
        >
          <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    );
  };

  const variants = {
    enter: (direction: 'forward' | 'backward') => ({
      x: direction === 'forward' ? 0 : 0,
      y: direction === 'forward' ? '100%' : 0,
    }),
    center: {
      x: 0,
      y: 0,
    },
    exit: (direction: 'forward' | 'backward') => ({
      x: direction === 'forward' ? '-100%' : '100%',
      y: 0,
    }),
  };

  return (
    <motion.div
      className="absolute inset-0 h-full bg-wise-background-screen flex flex-col"
      custom={direction}
      variants={variants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
    >
      {/* Header - Close Button and Add/Upload Buttons */}
      <div className="px-4 py-4 flex justify-between items-center">
        <Button variant="neutral-grey" size="medium" iconOnly onClick={onBack}>
          <X className="h-6 w-6" />
        </Button>

        <div className="flex gap-2">
          <Button variant="primary" size="small">
            <Plus className="h-4 w-4" />
            Add
          </Button>
          <Button variant="neutral-grey" size="small">
            <Upload className="h-4 w-4" />
            Upload
          </Button>
        </div>
      </div>

      {/* Title - Centered */}
      <div className="px-4 pt-6 pb-6 text-center">
        <h1 className="font-wise text-4xl uppercase font-extrabold text-wise-content-primary leading-none">
          WHO ARE YOU<br />SENDING TO?
        </h1>
      </div>


      {/* Filter Tabs */}
      <div className="px-4 mt-4 mb-4 flex gap-2 flex-nowrap">
        <button
          onClick={() => setFilter('recent')}
          className={`px-4 py-1 rounded-full font-semibold text-sm transition-colors whitespace-nowrap border ${
            filter === 'recent'
              ? 'bg-wise-interactive-primary border-transparent'
              : 'bg-white border-wise-border-neutral text-wise-content-primary'
          }`}
          style={filter === 'recent' ? { color: 'rgb(159, 232, 112)' } : {}}
        >
          Recent
        </button>
        <button
          onClick={() => setFilter('my-accounts')}
          className={`px-4 py-1 rounded-full font-semibold text-sm transition-colors whitespace-nowrap border ${
            filter === 'my-accounts'
              ? 'bg-wise-interactive-primary border-transparent'
              : 'bg-white border-wise-border-neutral text-wise-content-primary'
          }`}
          style={filter === 'my-accounts' ? { color: 'rgb(159, 232, 112)' } : {}}
        >
          My accounts
        </button>
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-1 rounded-full font-semibold text-sm transition-colors whitespace-nowrap border ${
            filter === 'all'
              ? 'bg-wise-interactive-primary border-transparent'
              : 'bg-white border-wise-border-neutral text-wise-content-primary'
          }`}
          style={filter === 'all' ? { color: 'rgb(159, 232, 112)' } : {}}
        >
          All
        </button>
        <button className="ml-auto px-4 py-2 rounded-full bg-wise-interactive-neutral-grey-mid flex items-center gap-2">
          <Search className="h-4 w-4 text-wise-content-tertiary" />
          <span className="text-sm font-medium text-wise-content-tertiary">Search</span>
        </button>
      </div>

      {/* Recipients List */}
      <div className="flex-1 overflow-y-auto px-4 pt-6 pb-6">
        {filteredRecipients.map(renderRecipient)}
      </div>
    </motion.div>
  );
}
