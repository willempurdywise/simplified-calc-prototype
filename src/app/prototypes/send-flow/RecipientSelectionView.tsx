import React, { useState } from 'react';
import { X, Search } from 'lucide-react';
import Button from '@/app/components/Button';
import { getRecentRecipients, getAllRecipients, RecipientProfile } from '@/app/utils/recipientData';
import Image from 'next/image';

interface RecipientSelectionViewProps {
  onSelectRecipient: (recipient: RecipientProfile) => void;
  onBack: () => void;
}

export function RecipientSelectionView({ onSelectRecipient, onBack }: RecipientSelectionViewProps) {
  const [filter, setFilter] = useState<'all' | 'my-accounts'>('all');
  const recentRecipients = getRecentRecipients();
  const allRecipients = getAllRecipients();

  const renderRecipient = (recipient: RecipientProfile) => {
    const hasImage = recipient.avatar;
    const flagBadge = recipient.badges?.find(b => b.flag);

    return (
      <button
        key={recipient.id}
        onClick={() => onSelectRecipient(recipient)}
        className="flex items-center gap-3 py-3 w-full hover:bg-wise-background-neutral rounded-lg transition-colors"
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
          {flagBadge && (
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full overflow-hidden border-2 border-white">
              <Image
                src={flagBadge.flag!}
                alt="Flag"
                width={20}
                height={20}
                className="object-cover"
              />
            </div>
          )}
        </div>
        <div className="flex-1 text-left min-w-0">
          <p className="font-semibold text-wise-content-primary truncate">
            {recipient.name}
          </p>
          <p className="text-sm text-wise-content-tertiary truncate">
            {recipient.handle || recipient.accountNumber || recipient.email}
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

  return (
    <div className="h-full bg-wise-background-screen flex flex-col">
      {/* Header */}
      <div className="px-4 py-4 flex justify-between items-center">
        <Button variant="neutral-grey" size="large" iconOnly onClick={onBack}>
          <X className="h-6 w-6" />
        </Button>

        <Button variant="primary" size="small">
          Add recipient
        </Button>
      </div>

      {/* Title */}
      <div className="px-4 py-6">
        <h1 className="font-wise text-4xl uppercase font-extrabold text-wise-content-primary leading-none">
          WHO ARE YOU<br />SENDING TO?
        </h1>
      </div>

      {/* Recents Grid */}
      <div className="px-4 mb-6">
        <h3 className="text-lg font-semibold text-wise-content-primary mb-4">Recents</h3>
        <div className="grid grid-cols-3 gap-4">
          {recentRecipients.map((recipient) => {
            const hasImage = recipient.avatar;
            const flagBadge = recipient.badges?.find(b => b.flag);

            return (
              <button
                key={recipient.id}
                onClick={() => onSelectRecipient(recipient)}
                className="flex flex-col items-center gap-2 hover:opacity-80 transition-opacity"
              >
                <div className="relative">
                  {hasImage ? (
                    <div className="w-16 h-16 rounded-full overflow-hidden bg-wise-background-neutral">
                      <Image
                        src={recipient.avatar!}
                        alt={recipient.name}
                        width={64}
                        height={64}
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-wise-background-neutral flex items-center justify-center">
                      <span className="text-xl font-semibold text-wise-content-primary">
                        {recipient.initials || recipient.name.substring(0, 2).toUpperCase()}
                      </span>
                    </div>
                  )}
                  {flagBadge && (
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full overflow-hidden border-2 border-white">
                      <Image
                        src={flagBadge.flag!}
                        alt="Flag"
                        width={24}
                        height={24}
                        className="object-cover"
                      />
                    </div>
                  )}
                </div>
                <span className="text-sm font-medium text-wise-content-primary text-center truncate w-full">
                  {recipient.name}
                </span>
                <span className="text-xs text-wise-content-tertiary truncate w-full text-center">
                  {recipient.handle || recipient.accountNumber?.replace(/(.+)/, '...') || ''}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="px-4 mb-4 flex gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-full font-semibold text-sm transition-colors ${
            filter === 'all'
              ? 'bg-wise-interactive-primary text-wise-base-light'
              : 'bg-white border border-wise-border-neutral text-wise-content-primary'
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilter('my-accounts')}
          className={`px-4 py-2 rounded-full font-semibold text-sm transition-colors ${
            filter === 'my-accounts'
              ? 'bg-wise-interactive-primary text-wise-base-light'
              : 'bg-white border border-wise-border-neutral text-wise-content-primary'
          }`}
        >
          My accounts
        </button>
        <button className="ml-auto px-4 py-2 rounded-full bg-wise-interactive-neutral-grey-mid flex items-center gap-2">
          <Search className="h-4 w-4 text-wise-content-tertiary" />
          <span className="text-sm font-medium text-wise-content-tertiary">Search</span>
        </button>
      </div>

      {/* All Recipients List */}
      <div className="flex-1 overflow-y-auto px-4 pb-6">
        {allRecipients.map(renderRecipient)}
      </div>
    </div>
  );
}
