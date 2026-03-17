import React, { useState, useRef, useEffect, useCallback } from 'react';
import AccountCard from './AccountCard';
import { metaResearchService } from '../../utils/metaResearchService';
import { motion } from 'motion/react';

interface CurrencyBalance {
  code: string;
  flag: string;
  name: string;
  amount: number;
}

interface Account {
  id: string;
  type: 'main' | 'savings' | 'investment';
  title: string;
  currencies: CurrencyBalance[];
}

const getBaseAccounts = (): Account[] => {
  const researchConfig = metaResearchService.getConfiguration();
  const currencyOrder = metaResearchService.getCurrencyDisplayOrder();

  const baseCurrencies = [
    { code: 'GBP', flag: '/flags/United Kingdom.svg', name: 'British pound' },
    { code: 'USD', flag: '/flags/United States.svg', name: 'US dollar' },
    { code: 'EUR', flag: '/flags/Euro.svg', name: 'Euro' }
  ];

  // Sort currencies based on research configuration
  const sortedCurrencies = baseCurrencies.sort((a, b) => {
    const aIndex = currencyOrder.includes(a.code as 'USD' | 'GBP') ? currencyOrder.indexOf(a.code as 'USD' | 'GBP') : 999;
    const bIndex = currencyOrder.includes(b.code as 'USD' | 'GBP') ? currencyOrder.indexOf(b.code as 'USD' | 'GBP') : 999;
    return aIndex - bIndex;
  });

  // Set amounts - always return 0 for all accounts
  const getAmount = (currencyCode: string, accountType: string): number => {
    return 0;
  };

  return [
    {
      id: 'main',
      type: 'main',
      title: 'Main account',
      currencies: sortedCurrencies.map(curr => ({
        ...curr,
        amount: getAmount(curr.code, 'main')
      }))
    },
    {
      id: 'savings',
      type: 'savings',
      title: 'Savings account',
      currencies: sortedCurrencies.map(curr => ({
        ...curr,
        amount: getAmount(curr.code, 'savings')
      }))
    },
    {
      id: 'investment',
      type: 'investment',
      title: 'Investment account',
      currencies: sortedCurrencies.map(curr => ({
        ...curr,
        amount: getAmount(curr.code, 'investment')
      }))
    }
  ];
};

const USD_RATES: Record<string, number> = {
  USD: 1.000,
  GBP: 0.730,
  EUR: 0.850
};

interface AccountCarouselProps {
  onTotalBalanceChange?: (total: number) => void;
  animationDirection?: 'left' | 'right';
}

export default function AccountCarousel({ onTotalBalanceChange, animationDirection }: AccountCarouselProps) {
  const [cardWidth, setCardWidth] = useState(0);
  const [accounts, setAccounts] = useState<Account[]>(getBaseAccounts());
  const [isUpdating, setIsUpdating] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const researchConfig = metaResearchService.getConfiguration();
  const balanceConfig = metaResearchService.getBalanceConfiguration();

  const calculateAccountTotal = useCallback((currencies: CurrencyBalance[]): number => {
    return currencies.reduce((total, currency) => {
      if (researchConfig.isFromResearch && researchConfig.country === 'US') {
        // For US research, calculate in USD
        const usdAmount = currency.amount / USD_RATES[currency.code];
        return total + usdAmount;
      } else {
        // Default behavior - calculate in GBP
        const usdAmount = currency.amount / USD_RATES[currency.code];
        const gbpAmount = usdAmount * USD_RATES.GBP;
        return total + gbpAmount;
      }
    }, 0);
  }, [researchConfig]);

  const calculateGrandTotal = useCallback((): number => {
    return accounts.reduce((grandTotal, account) => {
      return grandTotal + calculateAccountTotal(account.currencies);
    }, 0);
  }, [calculateAccountTotal, accounts]);

  useEffect(() => {
    const grandTotal = calculateGrandTotal();
    if (onTotalBalanceChange) {
      onTotalBalanceChange(grandTotal);
    }
  }, [onTotalBalanceChange, calculateGrandTotal]);

  // Check for pending balance additions to sync with HomeMainView
  useEffect(() => {
    const checkForPendingAddition = () => {
      if (typeof window !== 'undefined') {
        const storedHomeData = window.sessionStorage.getItem('homeData');
        if (storedHomeData) {
          try {
            const homeData = JSON.parse(storedHomeData);

            // Check if there's a pending amount to add
            if (homeData.pendingAddAmount) {
              console.log('AccountCarousel: Found pending addition, scheduling sync update...');
              // Wait exactly 2 seconds to sync with HomeMainView
              setTimeout(() => {
                console.log('AccountCarousel: Executing synchronized balance update');
                setIsUpdating(true);
                // Refresh accounts with updated data from storage
                const newAccounts = getBaseAccounts();
                setAccounts(newAccounts);
                // Clear updating flag after transition
                setTimeout(() => setIsUpdating(false), 300);
              }, 2000);
            }
          } catch (e) {
            console.warn('Could not parse home data:', e);
          }
        }
      }
    };

    // Listen for storage events from HomeMainView
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'homeData' && e.newValue) {
        try {
          const homeData = JSON.parse(e.newValue);
          console.log('AccountCarousel: Storage event received', homeData);

          // If there's a carousel update trigger, update immediately
          if (homeData.carouselUpdateTrigger) {
            console.log('AccountCarousel: Updating from storage event');
            setIsUpdating(true);
            const newAccounts = getBaseAccounts();
            setAccounts(newAccounts);
            setTimeout(() => setIsUpdating(false), 300);

            // Clear the trigger to avoid repeated updates
            const cleanedData = { ...homeData };
            delete cleanedData.carouselUpdateTrigger;
            window.sessionStorage.setItem('homeData', JSON.stringify(cleanedData));
          }
        } catch (e) {
          console.warn('AccountCarousel: Could not parse storage event data:', e);
        }
      }
    };

    // Check on mount with small delay to ensure component is ready
    const timeoutId = setTimeout(checkForPendingAddition, 100);

    // Listen for storage events
    window.addEventListener('storage', handleStorageChange);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [animationDirection]);

  useEffect(() => {
    const updateCardWidth = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.offsetWidth;
        const cardWidth = containerWidth * 0.9;
        setCardWidth(cardWidth);
      }
    };

    updateCardWidth();
    window.addEventListener('resize', updateCardWidth);
    return () => window.removeEventListener('resize', updateCardWidth);
  }, []);

  // Track scroll position to update active dot
  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    const handleScroll = () => {
      const scrollLeft = scrollContainer.scrollLeft;
      const cardWidthWithGap = cardWidth + 16; // 16px gap between cards
      const index = Math.round(scrollLeft / cardWidthWithGap);
      setActiveIndex(Math.max(0, Math.min(index, accounts.length - 1)));
    };

    scrollContainer.addEventListener('scroll', handleScroll);
    return () => scrollContainer.removeEventListener('scroll', handleScroll);
  }, [cardWidth, accounts.length]);

  return (
    <div ref={containerRef} className="relative w-full mb-6">
      <div ref={scrollContainerRef} className="overflow-x-auto scrollbar-hide">
        <div className="flex gap-4 pb-2">
          {accounts.map((account, index) => {
            const accountTotal = calculateAccountTotal(account.currencies);
            const isFirst = index === 0;

            return (
              <motion.div
                key={`${account.id}-${accounts.length}`}
                ref={index === 0 ? cardRef : undefined}
                className="flex-shrink-0"
                style={{
                  width: `${cardWidth}px`,
                  marginLeft: isFirst ? '0' : undefined
                }}
                initial={{ opacity: 1 }}
                animate={{ opacity: isUpdating ? [1, 0.8, 1] : 1 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
              >
                <AccountCard
                  type={account.type}
                  title={account.title}
                  totalBalance={accountTotal}
                  currency={balanceConfig.currency}
                  currencies={account.currencies}
                />
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Pagination Dots */}
      <div className="flex justify-center gap-2 mt-4">
        {accounts.map((_, index) => (
          <div
            key={index}
            className="transition-all duration-200"
            style={{
              width: activeIndex === index ? '8px' : '6px',
              height: activeIndex === index ? '8px' : '6px',
              borderRadius: '50%',
              backgroundColor: activeIndex === index ? '#37383A' : '#C4C8CC'
            }}
          />
        ))}
      </div>
    </div>
  );
}
