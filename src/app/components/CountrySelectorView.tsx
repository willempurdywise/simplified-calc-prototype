import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, ArrowLeft } from 'lucide-react';
import Image from 'next/image';
import Button from './Button';
import SearchInput from './SearchInput';

interface Country {
  code: string;
  name: string;
  flag: string;
}

interface CountrySelectorViewProps {
  onCountrySelect: (country: Country) => void;
  onClose: () => void;
  animationDirection?: 'left' | 'right' | 'up' | 'down';
  useBackIcon?: boolean;
  disableAnimations?: boolean;
}

const POPULAR_COUNTRIES: Country[] = [
  { code: 'GB', name: 'United Kingdom', flag: '/flags/United Kingdom.svg' },
  { code: 'US', name: 'United States', flag: '/flags/United States.svg' },
  { code: 'FR', name: 'France', flag: '/flags/France.svg' },
  { code: 'DE', name: 'Germany', flag: '/flags/Germany.svg' },
];

const ALL_COUNTRIES: Country[] = [
  { code: 'AU', name: 'Australia', flag: '/flags/Australia.svg' },
  { code: 'AT', name: 'Austria', flag: '/flags/Austria.svg' },
  { code: 'BE', name: 'Belgium', flag: '/flags/Belgium.svg' },
  { code: 'BR', name: 'Brazil', flag: '/flags/Brazil.svg' },
  { code: 'CA', name: 'Canada', flag: '/flags/Canada.svg' },
  { code: 'CN', name: 'China', flag: '/flags/China.svg' },
  { code: 'DK', name: 'Denmark', flag: '/flags/Denmark.svg' },
  { code: 'FI', name: 'Finland', flag: '/flags/Finland.svg' },
  { code: 'FR', name: 'France', flag: '/flags/France.svg' },
  { code: 'DE', name: 'Germany', flag: '/flags/Germany.svg' },
  { code: 'HK', name: 'Hong Kong', flag: '/flags/Hong Kong.svg' },
  { code: 'HU', name: 'Hungary', flag: '/flags/Hungary.svg' },
  { code: 'IN', name: 'India', flag: '/flags/India.svg' },
  { code: 'ID', name: 'Indonesia', flag: '/flags/Indonesia.svg' },
  { code: 'IE', name: 'Ireland', flag: '/flags/Ireland.svg' },
  { code: 'IT', name: 'Italy', flag: '/flags/Italy.svg' },
  { code: 'JP', name: 'Japan', flag: '/flags/Japan.svg' },
  { code: 'MY', name: 'Malaysia', flag: '/flags/Malaysia.svg' },
  { code: 'MX', name: 'Mexico', flag: '/flags/Mexico.svg' },
  { code: 'NL', name: 'Netherlands', flag: '/flags/Netherlands.svg' },
  { code: 'NZ', name: 'New Zealand', flag: '/flags/New Zealand.svg' },
  { code: 'NO', name: 'Norway', flag: '/flags/Norway.svg' },
  { code: 'PH', name: 'Philippines', flag: '/flags/Philippines.svg' },
  { code: 'PL', name: 'Poland', flag: '/flags/Poland.svg' },
  { code: 'PT', name: 'Portugal', flag: '/flags/Portugal.svg' },
  { code: 'RO', name: 'Romania', flag: '/flags/Romania.svg' },
  { code: 'SG', name: 'Singapore', flag: '/flags/Singapore.svg' },
  { code: 'ZA', name: 'South Africa', flag: '/flags/South Africa.svg' },
  { code: 'KR', name: 'South Korea', flag: '/flags/South Korea.svg' },
  { code: 'ES', name: 'Spain', flag: '/flags/Spain.svg' },
  { code: 'SE', name: 'Sweden', flag: '/flags/Sweden.svg' },
  { code: 'CH', name: 'Switzerland', flag: '/flags/Switzerland.svg' },
  { code: 'TH', name: 'Thailand', flag: '/flags/Thailand.svg' },
  { code: 'TR', name: 'Turkey', flag: '/flags/Turkey.svg' },
  { code: 'AE', name: 'United Arab Emirates', flag: '/flags/United Arab Emirates.svg' },
  { code: 'GB', name: 'United Kingdom', flag: '/flags/United Kingdom.svg' },
  { code: 'US', name: 'United States', flag: '/flags/United States.svg' },
];

export const CountrySelectorView: React.FC<CountrySelectorViewProps> = ({
  onCountrySelect,
  onClose,
  animationDirection = 'up',
  useBackIcon = false,
  disableAnimations = false
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const springTransition = {
    type: "spring" as const,
    stiffness: 400,
    damping: 40,
    mass: 0.8
  };

  // Different animation variants based on direction
  const getSlideVariants = () => {
    if (animationDirection === 'left' || animationDirection === 'right') {
      // Horizontal slide
      return {
        hidden: {
          x: animationDirection === 'left' ? '-100%' : '100%',
          transition: springTransition
        },
        visible: {
          x: 0,
          transition: springTransition
        },
        exit: {
          x: animationDirection === 'left' ? '-100%' : '100%',
          transition: springTransition
        }
      };
    } else {
      // Vertical slide (default)
      return {
        hidden: {
          y: animationDirection === 'up' ? '100%' : '-100%',
          transition: springTransition
        },
        visible: {
          y: 0,
          transition: springTransition
        },
        exit: {
          y: animationDirection === 'up' ? '-100%' : '100%',
          transition: springTransition
        }
      };
    }
  };

  const slideVariants = getSlideVariants();

  const filteredCountries = ALL_COUNTRIES.filter(country =>
    country.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    country.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderCountryButton = (country: Country, isPopular: boolean = false) => {
    // All countries are now tappable since we auto-map to currency
    const isTappable = true;

    return (
      <motion.button
        key={country.code}
        onClick={() => isTappable && onCountrySelect(country)}
        className={`w-full flex items-center gap-4 px-1 py-4 rounded-xl transition-colors ${
          isTappable ? 'hover:bg-wise-background-neutral cursor-pointer' : 'cursor-default'
        }`}
        whileHover={isTappable ? { scale: 1.02, transition: { duration: 0.2 } } : {}}
        whileTap={isTappable ? { scale: 0.98, transition: { duration: 0.1 } } : {}}
      >
        <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center bg-wise-background-neutral">
          <Image
            src={country.flag}
            alt={country.name}
            width={40}
            height={40}
            className="object-cover"
          />
        </div>
        <div className="flex-1 text-left">
          <p className="font-semibold text-wise-content-primary">{country.name}</p>
        </div>
      </motion.button>
    );
  };

  return (
    <motion.div
      key="country-selector"
      className="absolute inset-0 bg-wise-background-screen flex flex-col z-50"
      style={{ borderTopLeftRadius: '2.5rem', borderTopRightRadius: '2.5rem' }}
      variants={disableAnimations ? {} : slideVariants}
      initial={disableAnimations ? false : "hidden"}
      animate={disableAnimations ? false : "visible"}
      exit={disableAnimations ? false : "exit"}
    >
      {/* Header - Close/Back Button */}
      <div className="px-4 py-4 flex justify-start items-center flex-shrink-0">
        <Button variant="neutral-grey" size="medium" iconOnly onClick={onClose}>
          {useBackIcon ? (
            <ArrowLeft className="h-5 w-5" />
          ) : (
            <X className="h-6 w-6" />
          )}
        </Button>
      </div>

      {/* Title - Left aligned */}
      <div className="px-4 pt-2 pb-4 text-left">
        <h1 className="text-wise-content-primary font-semibold" style={{ fontFamily: 'Inter, sans-serif', fontSize: '1.75rem', lineHeight: '2rem', letterSpacing: '-0.021em', textTransform: 'none' }}>
          Where do you want to send?
        </h1>
      </div>

      {/* Search bar */}
      <div className="px-4 pt-2 pb-4">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search for a country / region"
        />
      </div>

      {/* Country list */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {!searchQuery && (
          <>
            {/* Popular section */}
          {/* Wise Recipient Banner */}
          <div className="mb-4">
            <button
              className="w-full flex items-center gap-4 p-4 rounded-xl border-[1.5px] border-wise-border-neutral border-dashed transition-all"
              style={{ backgroundColor: 'rgba(22, 51, 0, 0.04)' }}
              onClick={() => console.log('Wise recipient clicked')}
            >
              <div className="w-10 h-10 rounded-full bg-wise-interactive-accent flex items-center justify-center flex-shrink-0">
                <Image
                  src="/wise.svg"
                  alt="Wise"
                  width={24}
                  height={24}
                />
              </div>
              <div className="flex-1 text-left">
                <p className="text-base font-semibold text-wise-content-primary leading-[1.5] tracking-[-0.011em]">
                  Recipient on Wise?
                </p>
                <p className="text-sm text-wise-content-secondary leading-[1.55] tracking-[-0.006em]">
                  Send to their international account
                </p>
              </div>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="flex-shrink-0">
                <path d="M6 12L10 8L6 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-wise-content-primary"/>
              </svg>
            </button>
          </div>

            <div className="mb-4">
              <h3 className="text-xs font-semibold text-wise-content-tertiary uppercase tracking-wider mb-3">
                Popular
              </h3>
              <div className="space-y-1">
                {POPULAR_COUNTRIES.map(country => renderCountryButton(country, true))}
              </div>
            </div>

            {/* All countries section */}
            <div>
              <h3 className="text-xs font-semibold text-wise-content-tertiary uppercase tracking-wider mb-3">
                All countries
              </h3>
              <div className="space-y-1">
                {ALL_COUNTRIES.map(country => renderCountryButton(country, true))}
              </div>
            </div>
          </>
        )}

        {searchQuery && (
          <div className="space-y-1">
            {filteredCountries.length > 0 ? (
              filteredCountries.map(country => renderCountryButton(country, true))
            ) : (
              <div className="text-center py-8 text-wise-content-tertiary">
                No countries found
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};
