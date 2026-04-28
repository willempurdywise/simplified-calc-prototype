import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserRound, Eye, Home, CreditCard, Users, Repeat, Globe, Landmark } from 'lucide-react';
import Button from '../../components/Button';
import Footer from '../../components/Footer';
import PurposeCard from '../../components/PurposeCard';
import AccountCarousel from './AccountCarousel';
import { metaResearchService } from '../../utils/metaResearchService';
import { CountrySelectorView } from '../../components/CountrySelectorView';
import YoungExplorerCard from '../../components/YoungExplorerCard';

interface HomeMainViewProps {
  onShowTransactions?: () => void;
  onNavigateTo?: (route: string) => void;
  animationDirection: 'left' | 'right';
  isExiting?: boolean;
  disableInternalCountrySelector?: boolean;
  onSwitchToExistingCustomer?: () => void;
  newCustomerOption?: 1 | 2;
  onNewCustomerOptionChange?: (option: 1 | 2) => void;
}

export const HomeMainView = React.memo(function HomeMainView({
  onShowTransactions,
  onNavigateTo,
  animationDirection,
  isExiting = false,
  disableInternalCountrySelector = false,
  onSwitchToExistingCustomer,
  newCustomerOption = 1,
  onNewCustomerOptionChange
}: HomeMainViewProps) {
  const researchConfig = metaResearchService.getConfiguration();
  const balanceConfig = metaResearchService.getBalanceConfiguration();
  const earnConfig = metaResearchService.getEarnAmountConfiguration();

  // Initialize balances from current stored data or config
  const getInitialBalance = () => {
    if (typeof window !== 'undefined') {
      const storedHomeData = window.sessionStorage.getItem('homeData');
      if (storedHomeData) {
        try {
          const homeData = JSON.parse(storedHomeData);
          return parseFloat(homeData.totalBalance || '0');
        } catch (e) {
          console.warn('Could not parse home data:', e);
        }
      }
    }
    return researchConfig.isFromResearch ? balanceConfig.amount : 0;
  };

  const [totalBalance, setTotalBalance] = useState(getInitialBalance());
  const [displayBalance, setDisplayBalance] = useState(getInitialBalance());
  const [mainCurrency, setMainCurrency] = useState(() => {
    if (typeof window !== 'undefined') {
      const storedHomeData = window.sessionStorage.getItem('homeData');
      if (storedHomeData) {
        try {
          const homeData = JSON.parse(storedHomeData);
          // If there's a pending update, use the config currency initially
          if (homeData.lastAddedAmount) {
            return researchConfig.isFromResearch ? balanceConfig.currency : 'GBP';
          }
          return homeData.mainAccountCurrency || (researchConfig.isFromResearch ? balanceConfig.currency : 'GBP');
        } catch (e) {
          console.warn('Could not parse home data:', e);
        }
      }
    }
    return researchConfig.isFromResearch ? balanceConfig.currency : 'GBP';
  });
  const [showCountrySelector, setShowCountrySelector] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Get existing home data to preserve added amounts
      const existingHomeData = window.sessionStorage.getItem('homeData');
      let existingData: {
        mainAccountBalance?: string;
        mainAccountCurrency?: string;
        lastAddedAmount?: string;
        lastAddedCurrency?: string;
      } = {};
      if (existingHomeData) {
        try {
          existingData = JSON.parse(existingHomeData);
        } catch (e) {
          console.warn('Could not parse existing home data:', e);
        }
      }

      // Only update if not already set or if totalBalance changed
      const homeData = {
        ...existingData,
        totalBalance,
        // Set main account balance if not already set
        mainAccountBalance: existingData.mainAccountBalance ||
          (mainCurrency === 'USD' ? '5500' : '4218'),
        mainAccountCurrency: existingData.mainAccountCurrency || mainCurrency
      };

      try {
        window.sessionStorage.setItem('homeData', JSON.stringify(homeData));
      } catch (e) {
        console.warn('Could not save home data:', e);
      }
    }
  }, [totalBalance, mainCurrency]);

  // Check for pending balance additions when navigating to home
  useEffect(() => {
    console.log('HomeMainView checking for pending balance additions...');

    const checkForPendingAddition = () => {
      if (typeof window !== 'undefined') {
        const storedHomeData = window.sessionStorage.getItem('homeData');
        if (storedHomeData) {
          try {
            const homeData = JSON.parse(storedHomeData);

            // Check if there's a pending amount to add
            if (homeData.pendingAddAmount && homeData.pendingAddCurrency) {
              const amountToAdd = parseFloat(homeData.pendingAddAmount);
              const currency = homeData.pendingAddCurrency;

              console.log('Found pending addition:', amountToAdd, currency);
              console.log('Current display balance:', displayBalance);

              // After 2 seconds, add the amount to current balances
              setTimeout(() => {
                console.log('Adding amount to balances...');
                const newTotalBalance = displayBalance + amountToAdd;
                const newMainAccountBalance = parseFloat(homeData.mainAccountBalance || (currency === 'USD' ? '5500' : '4218')) + amountToAdd;

                console.log('New total balance:', newTotalBalance);
                console.log('New main account balance:', newMainAccountBalance);

                // Update the display
                setDisplayBalance(newTotalBalance);
                setTotalBalance(newTotalBalance);
                setMainCurrency(currency);

                // Save the updated balances to storage
                const updatedHomeData = {
                  ...homeData,
                  totalBalance: newTotalBalance.toString(),
                  mainAccountBalance: newMainAccountBalance.toString(),
                  mainAccountCurrency: currency,
                  // Add a flag to trigger carousel update
                  carouselUpdateTrigger: Date.now().toString()
                };

                // Clear the pending addition
                delete updatedHomeData.pendingAddAmount;
                delete updatedHomeData.pendingAddCurrency;

                window.sessionStorage.setItem('homeData', JSON.stringify(updatedHomeData));
                console.log('Updated home data saved:', updatedHomeData);

                // Trigger a storage event manually to notify AccountCarousel
                window.dispatchEvent(new StorageEvent('storage', {
                  key: 'homeData',
                  newValue: JSON.stringify(updatedHomeData),
                  storageArea: window.sessionStorage
                }));
              }, 2000);
            }
          } catch (e) {
            console.warn('Could not parse home data:', e);
          }
        }
      }
    };

    // Small delay to ensure the component has fully loaded
    const timeoutId = setTimeout(checkForPendingAddition, 100);

    return () => clearTimeout(timeoutId);
  }, [animationDirection, displayBalance]); // Run when navigating


  const springTransition = {
    type: "spring" as const,
    stiffness: 400,
    damping: 40,
    mass: 0.8
  };

  const slideVariants = {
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

  const getInitialVariant = () => {
    if (isExiting) return 'visible';
    return animationDirection === 'left' ? 'hiddenLeft' : 'hiddenRight';
  };

  const getExitVariant = () => {
    return animationDirection === 'left' ? 'exitLeft' : 'exitRight';
  };

  const formatBalance = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const handleSend = () => {
    if (disableInternalCountrySelector && onNavigateTo) {
      onNavigateTo('/prototypes/calculator');
    } else {
      setShowCountrySelector(true);
    }
  };
  const handleCountrySelect = (country: { code: string; name: string; flag: string }) => {
    console.log('Selected country:', country);
    setShowCountrySelector(false);
    if (onNavigateTo) {
      onNavigateTo('/prototypes/calculator');
    }
  };

  const handleCloseCountrySelector = () => {
    setShowCountrySelector(false);
  };

  const handleAddMoney = () => {
    if (onNavigateTo) {
      onNavigateTo('/prototypes/addmoney');
    }
  };

  const handleRecipients = () => {
    if (onNavigateTo) {
      onNavigateTo('/prototypes/recipient');
    }
  };

  // Check if this is a new user (zero balance)
  const isNewUser = displayBalance === 0;

  return (
    <>
    <motion.div
      key="home-main"
      className="h-full bg-wise-background-screen flex flex-col overflow-hidden"
      variants={slideVariants}
      initial={getInitialVariant()}
      animate="visible"
      exit={getExitVariant()}
    >
      <div className="px-4 py-4 flex justify-between items-center flex-shrink-0">
        <div className="flex items-center">
          <Button
            variant="neutral-grey"
            size="medium"
            iconOnly
          >
            <UserRound className="h-5 w-5" />
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="primary" size="small">
            {earnConfig.display}
          </Button>
          <Button
            variant="neutral-grey"
            size="small"
            iconOnly
          >
            <Eye className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-2">
        <div className="space-y-6">
          <div className="mb-6">
            {!isNewUser && (
              <h6 className="text-base font-normal">Total balance</h6>
            )}
            <div className="flex items-center gap-3 mt-2">
              <motion.h3
                key={displayBalance}
                className="text-wise-content-primary font-semibold"
                style={{ fontSize: '1.75rem', lineHeight: '1.75rem', letterSpacing: '-0.021em' }}
                initial={{ opacity: 0.8 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
              >
                {isNewUser ? 'Welcome to Wise' : `${formatBalance(displayBalance)} ${mainCurrency}`}
              </motion.h3>
            </div>
          </div>

          <div className="flex gap-2 mb-6">
            <Button variant="primary" size="small" onClick={handleSend}>
              Send
            </Button>
            <Button variant="neutral" size="small" onClick={handleAddMoney}>
              Add money
            </Button>
            <Button variant="neutral" size="small">
              Request
            </Button>
          </div>

          {isNewUser ? (
            <>
              {/* Purpose cards for new users */}
              <div className="space-y-3">
                <PurposeCard
                  icon={<Globe className="h-6 w-6 text-wise-interactive-primary" />}
                  text="Add a currency to your account"
                  onClick={() => console.log('Add currency clicked')}
                />
                <PurposeCard
                  icon={<CreditCard className="h-6 w-6 text-wise-interactive-primary" />}
                  text="Spend and withdraw abroad"
                  onClick={() => console.log('Spend abroad clicked')}
                />
                <PurposeCard
                  icon={<Landmark className="h-6 w-6 text-wise-interactive-primary" />}
                  text="Get account details to get paid"
                  onClick={() => console.log('Get account details clicked')}
                />
              </div>

              {/* Explore section */}
              <div className="pb-8 pt-4">
                <h2
                  className="text-wise-content-primary font-semibold mb-4"
                  style={{
                    fontSize: '26px',
                    lineHeight: '26px',
                    letterSpacing: '-0.021em',
                    fontFamily: 'Inter, sans-serif',
                    textTransform: 'none'
                  }}
                >
                  Explore
                </h2>
                <YoungExplorerCard
                  onDismiss={() => console.log('Young Explorer card dismissed')}
                  onGetCard={() => console.log('Get a card clicked')}
                />
              </div>
            </>
          ) : (
            // Account carousel for existing users
            <AccountCarousel
              onTotalBalanceChange={(total) => {
                // Only update total balance if we don't have a stored balance already
                if (typeof window !== 'undefined') {
                  const storedHomeData = window.sessionStorage.getItem('homeData');
                  if (storedHomeData) {
                    try {
                      const homeData = JSON.parse(storedHomeData);
                      // If we have a stored total balance, don't let carousel override it
                      if (homeData.totalBalance && parseFloat(homeData.totalBalance) > 0) {
                        console.log('Ignoring carousel total balance update - using stored balance');
                        return;
                      }
                    } catch (e) {
                      console.warn('Could not parse home data for balance check:', e);
                    }
                  }
                }
                // Only update if no stored balance exists
                setTotalBalance(total);
              }}
              animationDirection={animationDirection}
            />
          )}

          {/* Switch to Existing Customer Button */}
          <div className="pb-32 flex flex-col items-center gap-3">
            <Button variant="secondary-neutral" size="medium" onClick={onSwitchToExistingCustomer || (() => console.log('clicked'))} className="bg-wise-background-neutral">
              Switch to existing customer
            </Button>

            {/* Option 1 / Option 2 Toggle */}
            <div className="flex rounded-full overflow-hidden border" style={{ borderColor: 'rgba(14, 15, 12, 0.12)' }}>
              <button
                onClick={() => onNewCustomerOptionChange?.(1)}
                className="px-4 py-1.5 text-sm font-medium transition-colors"
                style={{
                  backgroundColor: newCustomerOption === 1 ? '#163300' : 'transparent',
                  color: newCustomerOption === 1 ? '#FFFFFF' : '#454745',
                }}
              >
                Option 1
              </button>
              <button
                onClick={() => onNewCustomerOptionChange?.(2)}
                className="px-4 py-1.5 text-sm font-medium transition-colors"
                style={{
                  backgroundColor: newCustomerOption === 2 ? '#163300' : 'transparent',
                  color: newCustomerOption === 2 ? '#FFFFFF' : '#454745',
                }}
              >
                Option 2
              </button>
            </div>
          </div>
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
            isActive: false,
            onClick: handleRecipients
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
    </motion.div>

      <AnimatePresence mode="wait">
        {showCountrySelector && !disableInternalCountrySelector && (
          <CountrySelectorView
            onCountrySelect={handleCountrySelect}
            onClose={handleCloseCountrySelector}
          />
        )}
      </AnimatePresence>
    </>
  );
});
