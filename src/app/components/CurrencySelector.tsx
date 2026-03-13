import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
import Image from 'next/image';
import Button from './Button';
import SearchInput from './SearchInput';

interface Currency {
  code: string;
  name: string;
  country: string;
  flag: string;
}

interface CurrencySelectorProps {
  onCurrencySelect: (currency: Currency) => void;
  onClose: () => void;
  animationDirection?: 'up' | 'down';
  title?: string;
  onlyPopularTappable?: boolean;
  disableAnimations?: boolean;
}

const POPULAR_CURRENCIES: Currency[] = [
  { code: 'GBP', name: 'British Pound', country: 'United Kingdom', flag: '/flags/United Kingdom.svg' },
  { code: 'USD', name: 'US Dollar', country: 'United States', flag: '/flags/United States.svg' },
  { code: 'EUR', name: 'Euro', country: 'Euro', flag: '/flags/Euro.svg' },
];

const ALL_CURRENCIES: Currency[] = [
  { code: 'AUD', name: 'Australian Dollar', country: 'Australia', flag: '/flags/Australia.svg' },
  { code: 'CAD', name: 'Canadian Dollar', country: 'Canada', flag: '/flags/Canada.svg' },
  { code: 'CHF', name: 'Swiss Franc', country: 'Switzerland', flag: '/flags/Switzerland.svg' },
  { code: 'EUR', name: 'Euro', country: 'Euro', flag: '/flags/Euro.svg' },
  { code: 'GBP', name: 'British Pound', country: 'United Kingdom', flag: '/flags/United Kingdom.svg' },
  { code: 'HKD', name: 'Hong Kong Dollar', country: 'Hong Kong', flag: '/flags/Hong Kong.svg' },
  { code: 'JPY', name: 'Japanese Yen', country: 'Japan', flag: '/flags/Japan.svg' },
  { code: 'NZD', name: 'New Zealand Dollar', country: 'New Zealand', flag: '/flags/New Zealand.svg' },
  { code: 'SGD', name: 'Singapore Dollar', country: 'Singapore', flag: '/flags/Singapore.svg' },
  { code: 'USD', name: 'US Dollar', country: 'United States', flag: '/flags/United States.svg' },
];

export const CurrencySelector: React.FC<CurrencySelectorProps> = ({
  onCurrencySelect,
  onClose,
  animationDirection = 'up',
  title = 'Choose a currency',
  onlyPopularTappable = false,
  disableAnimations = false
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const springTransition = {
    type: "spring" as const,
    stiffness: 400,
    damping: 40,
    mass: 0.8
  };

  const slideVariants = {
    hidden: {
      y: animationDirection === 'up' ? '100%' : '-100%',
      transition: springTransition
    },
    visible: {
      y: 0,
      transition: springTransition
    },
    exit: {
      y: animationDirection === 'up' ? '100%' : '-100%',
      transition: springTransition
    }
  };

  const filteredCurrencies = ALL_CURRENCIES.filter(currency =>
    currency.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    currency.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    currency.country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderCurrencyButton = (currency: Currency, isTappable: boolean = false) => {
    return (
      <motion.button
        key={currency.code}
        onClick={() => isTappable && onCurrencySelect(currency)}
        className={`w-full flex items-center gap-4 px-1 py-4 rounded-xl transition-colors ${
          isTappable ? 'hover:bg-wise-background-neutral cursor-pointer' : 'cursor-default'
        }`}
        whileHover={isTappable ? { scale: 1.02, transition: { duration: 0.2 } } : {}}
        whileTap={isTappable ? { scale: 0.98, transition: { duration: 0.1 } } : {}}
      >
        <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center bg-wise-background-neutral">
          <Image
            src={currency.flag}
            alt={currency.name}
            width={40}
            height={40}
            className="object-cover"
          />
        </div>
        <div className="flex-1 text-left">
          <p className="font-semibold text-wise-content-primary">{currency.code}</p>
          <p className="text-sm text-wise-content-secondary font-normal">{currency.country}</p>
        </div>
      </motion.button>
    );
  };

  return (
    <motion.div
      key="currency-selector"
      className="absolute inset-0 bg-wise-background-screen flex flex-col z-50"
      style={{ borderTopLeftRadius: '2.5rem', borderTopRightRadius: '2.5rem' }}
      variants={disableAnimations ? {} : slideVariants}
      initial={disableAnimations ? false : "hidden"}
      animate={disableAnimations ? false : "visible"}
      exit={disableAnimations ? false : "exit"}
    >
      {/* Header - Close Button */}
      <div className="px-4 py-4 flex justify-start items-center flex-shrink-0">
        <Button variant="neutral-grey" size="medium" iconOnly onClick={onClose}>
          <X className="h-6 w-6" />
        </Button>
      </div>

      {/* Title - Left aligned */}
      <div className="px-4 pt-2 pb-4 text-left">
        <h1 className="text-wise-content-primary font-semibold" style={{ fontFamily: 'Inter, sans-serif', fontSize: '1.75rem', lineHeight: '2rem', letterSpacing: '-0.021em', textTransform: 'none' }}>
          {title}
        </h1>
      </div>

      {/* Search bar */}
      <div className="px-4 pt-2 pb-4">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search for a currency / country"
        />
      </div>

      {/* Currency list */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {!searchQuery && (
          <>
            {/* Popular section */}
            <div className="mb-4">
              <h3 className="text-xs font-semibold text-wise-content-tertiary uppercase tracking-wider mb-3">
                Popular
              </h3>
              <div className="space-y-0">
                {POPULAR_CURRENCIES.map(currency => renderCurrencyButton(currency, true))}
              </div>
            </div>

            {/* All currencies section */}
            <div>
              <h3 className="text-xs font-semibold text-wise-content-tertiary uppercase tracking-wider mb-3">
                All currencies
              </h3>
              <div className="space-y-0">
                {ALL_CURRENCIES.map(currency => renderCurrencyButton(currency, !onlyPopularTappable))}
              </div>
            </div>
          </>
        )}

        {searchQuery && (
          <div className="space-y-0">
            {filteredCurrencies.length > 0 ? (
              filteredCurrencies.map(currency => {
                const isPopular = POPULAR_CURRENCIES.some(p => p.code === currency.code);
                return renderCurrencyButton(currency, onlyPopularTappable ? isPopular : true);
              })
            ) : (
              <div className="text-center py-8 text-wise-content-tertiary">
                No currencies found
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};
