import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ArrowLeft } from 'lucide-react';
import Image from 'next/image';
import Button from './Button';
import SearchInput from './SearchInput';

interface Currency {
  code: string;
  name: string;
  country: string;
  flag: string;
}

interface Country {
  code: string;
  name: string;
  flag: string;
  currency: string;
}

interface CurrencySelectorProps {
  onCurrencySelect: (currency: Currency) => void;
  onClose: () => void;
  animationDirection?: 'up' | 'down';
  title?: string;
  onlyPopularTappable?: boolean;
  disableAnimations?: boolean;
  showCountrySelector?: boolean;
  selectedCountry?: Country | null;
  onCountryChange?: (country: Country) => void;
  useBackIcon?: boolean;
  hideAllCurrencies?: boolean;
  hideSearch?: boolean;
  popularSectionTitle?: string;
  overlayMode?: boolean;
  hideHeader?: boolean;
}

const ALL_POPULAR_CURRENCIES: Currency[] = [
  { code: 'GBP', name: 'British Pound', country: 'United Kingdom', flag: '/flags/United Kingdom.svg' },
  { code: 'USD', name: 'US Dollar', country: 'United States', flag: '/flags/United States.svg' },
  { code: 'EUR', name: 'Euro', country: 'Euro', flag: '/flags/Euro.svg' },
];

const getPopularCurrenciesForCountry = (countryCode: string | undefined): Currency[] => {
  if (!countryCode) {
    return ALL_POPULAR_CURRENCIES;
  }

  const currencyMap: { [key: string]: Currency } = {
    'GBP': ALL_POPULAR_CURRENCIES.find(c => c.code === 'GBP')!,
    'USD': ALL_POPULAR_CURRENCIES.find(c => c.code === 'USD')!,
    'EUR': ALL_POPULAR_CURRENCIES.find(c => c.code === 'EUR')!,
  };

  switch (countryCode) {
    case 'US':
      return [currencyMap['USD'], currencyMap['EUR'], currencyMap['GBP']];
    case 'GB':
      return [currencyMap['GBP'], currencyMap['USD'], currencyMap['EUR']];
    case 'FR':
    case 'DE':
    case 'AT':
    case 'BE':
    case 'ES':
    case 'FI':
    case 'IE':
    case 'IT':
    case 'NL':
    case 'PT':
      return [currencyMap['EUR'], currencyMap['USD'], currencyMap['GBP']];
    default:
      return ALL_POPULAR_CURRENCIES;
  }
};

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

const COUNTRY_SELECTOR_COUNTRIES: Country[] = [
  { code: 'GB', name: 'United Kingdom', flag: '/flags/United Kingdom.svg', currency: 'GBP' },
  { code: 'US', name: 'United States', flag: '/flags/United States.svg', currency: 'USD' },
  { code: 'FR', name: 'France', flag: '/flags/France.svg', currency: 'EUR' },
  { code: 'DE', name: 'Germany', flag: '/flags/Germany.svg', currency: 'EUR' },
];

const ALL_COUNTRY_SELECTOR_COUNTRIES: Country[] = [
  { code: 'AU', name: 'Australia', flag: '/flags/Australia.svg', currency: 'AUD' },
  { code: 'AT', name: 'Austria', flag: '/flags/Austria.svg', currency: 'EUR' },
  { code: 'BE', name: 'Belgium', flag: '/flags/Belgium.svg', currency: 'EUR' },
  { code: 'BR', name: 'Brazil', flag: '/flags/Brazil.svg', currency: 'BRL' },
  { code: 'CA', name: 'Canada', flag: '/flags/Canada.svg', currency: 'CAD' },
  { code: 'CN', name: 'China', flag: '/flags/China.svg', currency: 'CNY' },
  { code: 'DK', name: 'Denmark', flag: '/flags/Denmark.svg', currency: 'DKK' },
  { code: 'FI', name: 'Finland', flag: '/flags/Finland.svg', currency: 'EUR' },
  { code: 'FR', name: 'France', flag: '/flags/France.svg', currency: 'EUR' },
  { code: 'DE', name: 'Germany', flag: '/flags/Germany.svg', currency: 'EUR' },
  { code: 'HK', name: 'Hong Kong', flag: '/flags/Hong Kong.svg', currency: 'HKD' },
  { code: 'HU', name: 'Hungary', flag: '/flags/Hungary.svg', currency: 'HUF' },
  { code: 'IN', name: 'India', flag: '/flags/India.svg', currency: 'INR' },
  { code: 'ID', name: 'Indonesia', flag: '/flags/Indonesia.svg', currency: 'IDR' },
  { code: 'IE', name: 'Ireland', flag: '/flags/Ireland.svg', currency: 'EUR' },
  { code: 'IT', name: 'Italy', flag: '/flags/Italy.svg', currency: 'EUR' },
  { code: 'JP', name: 'Japan', flag: '/flags/Japan.svg', currency: 'JPY' },
  { code: 'MY', name: 'Malaysia', flag: '/flags/Malaysia.svg', currency: 'MYR' },
  { code: 'MX', name: 'Mexico', flag: '/flags/Mexico.svg', currency: 'MXN' },
  { code: 'NL', name: 'Netherlands', flag: '/flags/Netherlands.svg', currency: 'EUR' },
  { code: 'NZ', name: 'New Zealand', flag: '/flags/New Zealand.svg', currency: 'NZD' },
  { code: 'NO', name: 'Norway', flag: '/flags/Norway.svg', currency: 'NOK' },
  { code: 'PH', name: 'Philippines', flag: '/flags/Philippines.svg', currency: 'PHP' },
  { code: 'PL', name: 'Poland', flag: '/flags/Poland.svg', currency: 'PLN' },
  { code: 'PT', name: 'Portugal', flag: '/flags/Portugal.svg', currency: 'EUR' },
  { code: 'RO', name: 'Romania', flag: '/flags/Romania.svg', currency: 'RON' },
  { code: 'SG', name: 'Singapore', flag: '/flags/Singapore.svg', currency: 'SGD' },
  { code: 'ZA', name: 'South Africa', flag: '/flags/South Africa.svg', currency: 'ZAR' },
  { code: 'KR', name: 'South Korea', flag: '/flags/South Korea.svg', currency: 'KRW' },
  { code: 'ES', name: 'Spain', flag: '/flags/Spain.svg', currency: 'EUR' },
  { code: 'SE', name: 'Sweden', flag: '/flags/Sweden.svg', currency: 'SEK' },
  { code: 'CH', name: 'Switzerland', flag: '/flags/Switzerland.svg', currency: 'CHF' },
  { code: 'TH', name: 'Thailand', flag: '/flags/Thailand.svg', currency: 'THB' },
  { code: 'TR', name: 'Turkey', flag: '/flags/Turkey.svg', currency: 'TRY' },
  { code: 'AE', name: 'United Arab Emirates', flag: '/flags/United Arab Emirates.svg', currency: 'AED' },
  { code: 'GB', name: 'United Kingdom', flag: '/flags/United Kingdom.svg', currency: 'GBP' },
  { code: 'US', name: 'United States', flag: '/flags/United States.svg', currency: 'USD' },
];

export const CurrencySelector: React.FC<CurrencySelectorProps> = ({
  onCurrencySelect,
  onClose,
  animationDirection = 'up',
  title = 'Choose a currency',
  onlyPopularTappable = false,
  disableAnimations = false,
  showCountrySelector = false,
  selectedCountry = null,
  onCountryChange,
  useBackIcon = false,
  hideAllCurrencies = false,
  hideSearch = false,
  popularSectionTitle = 'Popular',
  overlayMode = false,
  hideHeader = false
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showCountryModal, setShowCountryModal] = useState(false);
  const [modalDirection, setModalDirection] = useState<'forward' | 'backward'>('forward');

  const popularCurrencies = getPopularCurrenciesForCountry(selectedCountry?.code);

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

  const handleCountrySelect = (country: Country) => {
    setModalDirection('backward');
    setShowCountryModal(false);
    if (onCountryChange) {
      onCountryChange(country);
    }
  };

  const handleOpenCountryModal = () => {
    setModalDirection('forward');
    setShowCountryModal(true);
  };

  const handleCloseCountryModal = () => {
    setModalDirection('backward');
    setShowCountryModal(false);
  };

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

  const horizontalSlideVariants = {
    hiddenRight: {
      x: "100%",
      transition: springTransition
    },
    hiddenLeft: {
      x: "-100%",
      transition: springTransition
    },
    visible: {
      x: 0,
      transition: springTransition
    },
    exitRight: {
      x: "100%",
      transition: springTransition
    },
    exitLeft: {
      x: "-100%",
      transition: springTransition
    }
  };

  return (
    <motion.div
      key="currency-selector-container"
      className={overlayMode ? "absolute left-0 right-0 bottom-0 bg-wise-background-screen flex flex-col z-50 overflow-hidden" : "absolute inset-0 bg-wise-background-screen flex flex-col z-50 overflow-hidden"}
      style={overlayMode ? { top: '44px', borderTopLeftRadius: '2.5rem', borderTopRightRadius: '2.5rem' } : { borderTopLeftRadius: '2.5rem', borderTopRightRadius: '2.5rem' }}
      variants={disableAnimations ? {} : slideVariants}
      initial={disableAnimations ? false : "hidden"}
      animate={disableAnimations ? false : "visible"}
      exit={disableAnimations ? false : "exit"}
    >
      <div className="relative flex-1 overflow-hidden">
        <AnimatePresence mode="wait" initial={false} custom={modalDirection}>
          {!showCountryModal ? (
            <motion.div
              key="currency-view"
              custom={modalDirection}
              variants={horizontalSlideVariants}
              initial={modalDirection === 'backward' ? 'hiddenLeft' : 'visible'}
              animate="visible"
              exit="exitLeft"
              className="absolute inset-0 bg-wise-background-screen flex flex-col"
            >
      {/* Header - Close/Back Button */}
      {!hideHeader && (
        <>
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
              {title}
            </h1>
          </div>
        </>
      )}

      {/* Search bar - hide if hideSearch is true */}
      {!hideSearch && (
        <div className="px-4 pt-2 pb-4">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search for a currency / country"
          />
        </div>
      )}

      {/* Currency list */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {!searchQuery && (
          <>
            {/* Popular section */}
            <div className="mb-4">
              <h3 className="text-xs font-semibold text-wise-content-tertiary uppercase tracking-wider mb-3">
                {popularSectionTitle}
              </h3>
              <div className="space-y-0">
                {popularCurrencies.map(currency => renderCurrencyButton(currency, true))}
              </div>
            </div>

            {/* Country Selector Section - Only show when showCountrySelector is true */}
            {showCountrySelector && selectedCountry && (
              <div className="pb-4 pt-2">
                <p className="text-xs font-semibold text-wise-content-tertiary uppercase tracking-wider mb-3">
                  Country sending to
                </p>
                <div className="w-full flex items-center gap-4 px-1 py-4 rounded-xl">
                  <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center bg-wise-background-neutral">
                    <Image
                      src={selectedCountry.flag}
                      alt={selectedCountry.name}
                      width={40}
                      height={40}
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-semibold text-wise-content-primary">{selectedCountry.name}</p>
                  </div>
                  <Button variant="neutral" size="small" onClick={handleOpenCountryModal}>
                    Change
                  </Button>
                </div>
              </div>
            )}

            {/* All currencies section - hide if hideAllCurrencies is true */}
            {!hideAllCurrencies && (
              <div>
                <h3 className="text-xs font-semibold text-wise-content-tertiary uppercase tracking-wider mb-3">
                  All currencies
                </h3>
                <div className="space-y-0">
                  {ALL_CURRENCIES.map(currency => renderCurrencyButton(currency, !onlyPopularTappable))}
                </div>
              </div>
            )}
          </>
        )}

        {searchQuery && (
          <div className="space-y-0">
            {filteredCurrencies.length > 0 ? (
              filteredCurrencies.map(currency => {
                const isPopular = popularCurrencies.some(p => p.code === currency.code);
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
          ) : (
            <motion.div
              key="country-view"
              custom={modalDirection}
              variants={horizontalSlideVariants}
              initial="hiddenRight"
              animate="visible"
              exit="exitRight"
              className="absolute inset-0 bg-wise-background-screen flex flex-col"
            >
              {/* Header */}
              <div className="px-4 py-4 flex justify-start items-center flex-shrink-0">
                <Button variant="neutral-grey" size="medium" iconOnly onClick={handleCloseCountryModal}>
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </div>

              {/* Title */}
              <div className="px-4 pt-2 pb-4 text-left">
                <h1 className="text-wise-content-primary font-semibold" style={{ fontFamily: 'Inter, sans-serif', fontSize: '1.75rem', lineHeight: '2rem', letterSpacing: '-0.021em', textTransform: 'none' }}>
                  Where do you want to send?
                </h1>
              </div>

              {/* Country list */}
              <div className="flex-1 overflow-y-auto px-4 pb-4">
                {/* Popular section */}
                <div className="mb-4">
                  <h3 className="text-xs font-semibold text-wise-content-tertiary uppercase tracking-wider mb-3">
                    Popular
                  </h3>
                  <div className="space-y-0">
                    {COUNTRY_SELECTOR_COUNTRIES.map(country => (
                      <motion.button
                        key={country.code}
                        onClick={() => handleCountrySelect(country)}
                        className="w-full flex items-center gap-4 px-1 py-4 rounded-xl hover:bg-wise-background-neutral transition-colors cursor-pointer"
                        whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
                        whileTap={{ scale: 0.98, transition: { duration: 0.1 } }}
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
                    ))}
                  </div>
                </div>

                {/* All countries section - not tappable */}
                <div>
                  <h3 className="text-xs font-semibold text-wise-content-tertiary uppercase tracking-wider mb-3">
                    All countries
                  </h3>
                  <div className="space-y-0">
                    {ALL_COUNTRY_SELECTOR_COUNTRIES.map(country => (
                      <div
                        key={country.code}
                        className="w-full flex items-center gap-4 px-1 py-4 rounded-xl cursor-default"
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
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
