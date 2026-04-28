'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { LaunchpadView } from './LaunchpadView';
import { RecipientSelectionView } from './RecipientSelectionView';
import { CalculatorReviewView } from './CalculatorReviewView';
import { PaymentReviewView } from './PaymentReviewView';
import { PaymentSuccessView } from './PaymentSuccessView';
import { FlowVisualization } from './FlowVisualization';
import { HomeMainView } from '../home/HomeMainView';
import { RecipientProfile, getRecipientCurrency } from '@/app/utils/recipientData';
import { getBestPaymentMethodForRecipient } from '@/app/utils/paymentMethodData';
import { CountrySelectorView } from '@/app/components/CountrySelectorView';
import { CurrencySelector } from '@/app/components/CurrencySelector';
import { AddRecipientMultiStepView } from './AddRecipientMultiStepView';
import { PayByCardView } from './PayByCardView';
import { NewCustomerSetupView } from './NewCustomerSetupView';
import { getCurrencyForCountry } from '@/app/utils/countryToCurrency';

export type SendFlowStep = 'home' | 'launchpad' | 'recipient' | 'country-selector' | 'calculator' | 'review' | 'success';
export type AddRecipientStep = 'add-recipient' | 'recipient-type' | 'recipient-details' | null;

function SendFlowContent() {
  const searchParams = useSearchParams();
  const urlSkipTooltips = searchParams.get('skipTooltips') === 'true';

  const urlStartAt = searchParams.get('start');
  const [currentStep, setCurrentStep] = useState<SendFlowStep>(urlStartAt === 'home' ? 'home' : 'launchpad');
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  const [previousStep, setPreviousStep] = useState<SendFlowStep | null>(null);
  const [selectedRecipient, setSelectedRecipient] = useState<RecipientProfile | null>(null);
  const [fromAmount, setFromAmount] = useState('0');
  const [toAmount, setToAmount] = useState('0');
  const [fromCurrency, setFromCurrency] = useState('GBP');
  const [toCurrency, setToCurrency] = useState('USD');
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState<string>('wise-main-gbp');
  const [showFlowVisualization, setShowFlowVisualization] = useState(false);
  const [referenceText, setReferenceText] = useState('');
  const [referenceText2, setReferenceText2] = useState('');
  const [newCustomerMode, setNewCustomerMode] = useState(urlStartAt === 'home');
  const [addRecipientStep, setAddRecipientStep] = useState<AddRecipientStep>(null);
  const [addRecipientDirection, setAddRecipientDirection] = useState<'forward' | 'backward'>('forward');
  const [skipTooltips, setSkipTooltips] = useState(false);
  const [showTooltipToggleNotification, setShowTooltipToggleNotification] = useState(false);
  const [tooltipToggleMessage, setTooltipToggleMessage] = useState('');

  const [showCurrencySelectorOverlay, setShowCurrencySelectorOverlay] = useState(false);
  const [currencySelectorContext, setCurrencySelectorContext] = useState<'from' | 'to'>('to');
  const [showCountrySelectorOverlay, setShowCountrySelectorOverlay] = useState(false);
  const [tempSelectedCurrency, setTempSelectedCurrency] = useState<string>(fromCurrency);
  const [shouldReopenPaymentSelector, setShouldReopenPaymentSelector] = useState(false);
  const [totalFees, setTotalFees] = useState<number>(0);
  const [isNewCustomerReview, setIsNewCustomerReview] = useState(false);
  const [showLoadingCoin, setShowLoadingCoin] = useState(false);
  const [showPayByCardModal, setShowPayByCardModal] = useState(false);
  const [payByCardDirection, setPayByCardDirection] = useState<'forward' | 'backward'>('forward');
  const [showNewCustomerSetup, setShowNewCustomerSetup] = useState(false);
  const [selectedCountryForCalculator, setSelectedCountryForCalculator] = useState<{ code: string; name: string; flag: string; currency: string } | null>(null);
  const [autoPopulatePaymentMethod, setAutoPopulatePaymentMethod] = useState(false);
  const [newCustomerOption, setNewCustomerOption] = useState<1 | 2>(1);

  // Preload success screen image on mount
  useEffect(() => {
    const img = new Image();
    img.src = '/illos/confetti-personal.png';
  }, []);

  const handleStartSend = () => {
    setDirection('forward');
    setCurrentStep('recipient');
  };

  const handleSelectRecipient = (recipient: RecipientProfile) => {
    console.log('=== Selecting recipient:', recipient.name);
    setSelectedRecipient(recipient);

    // Reset amounts to 0
    setFromAmount('0');
    setToAmount('0');

    // Set the recipient's currency if available
    const recipientCurrency = getRecipientCurrency(recipient);
    console.log('Recipient currency:', recipientCurrency);

    if (recipientCurrency) {
      setToCurrency(recipientCurrency);

      // Select the best (cheapest) payment method for this recipient
      // Prioritizes same-currency Wise accounts for domestic transfers
      const bestPaymentMethod = getBestPaymentMethodForRecipient(recipientCurrency);
      console.log('Best payment method:', bestPaymentMethod);

      if (bestPaymentMethod) {
        setSelectedPaymentMethodId(bestPaymentMethod.id);
        console.log('Setting payment method:', bestPaymentMethod.id);

        // Also set the fromCurrency to match the payment method's currency
        if (bestPaymentMethod.currencies.length > 0) {
          const pmCurrency = bestPaymentMethod.currencies[0];
          console.log('Setting fromCurrency to:', pmCurrency);
          setFromCurrency(pmCurrency);
        }

        // Enable auto-populate so payment method shows immediately in the From pill
        setAutoPopulatePaymentMethod(true);
      }
    }

    setDirection('forward');
    setCurrentStep('calculator');
  };


  const handleAddRecipient = (fee: number) => {
    setTotalFees(fee);
    setAddRecipientStep('add-recipient');
  };

  const handleAddRecipientClose = () => {
    setAddRecipientStep(null);
  };

  const handleRecipientDetailsSave = (recipientName: string) => {
    // Create a recipient object with initials for display
    const initials = recipientName
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .join('')
      .substring(0, 2);

    const newRecipient: RecipientProfile = {
      id: 'new-recipient',
      name: recipientName,
      initials: initials,
      accountType: 'bank',
      currencies: [toCurrency],
      tags: [],
    };

    console.log('Creating new recipient:', newRecipient);
    setSelectedRecipient(newRecipient);
    setAddRecipientStep(null);
    setIsNewCustomerReview(true);
    setDirection('forward');
    setCurrentStep('review');
  };

  const handleCalculatorComplete = (quote: any) => {
    // Store the fee from the quote
    if (quote && quote.fee) {
      setTotalFees(quote.fee);
    }
    setIsNewCustomerReview(false); // Existing customer review - show "Paying with" and "Send now"
    setDirection('forward');
    setCurrentStep('review');
  };
  const handleConfirmPayment = () => {
    // For new customer review, show loading coin then open pay by card modal
    if (isNewCustomerReview) {
      setShowLoadingCoin(true);
      setTimeout(() => {
        setShowLoadingCoin(false);
        setPayByCardDirection('forward');
        setShowPayByCardModal(true);
      }, 2000);
    } else {
      // Existing customer flow - show loading coin then success
      setShowLoadingCoin(true);
      setTimeout(() => {
        setShowLoadingCoin(false);
        setDirection('forward');
        setCurrentStep('success');
      }, 4000);
    }
  };

  const handlePayByCardBack = () => {
    setPayByCardDirection('backward');
    setShowPayByCardModal(false);
  };

  const handlePayByCardPay = () => {
    // Process payment and show success (PayByCardView already handled the delay)
    setShowPayByCardModal(false);
    setDirection('forward');
    setCurrentStep('success');
  };

  const handleNewCustomerSetupClose = () => {
    setShowNewCustomerSetup(false);
  };

  const handleNewCustomerSetupComplete = (currency: string, country: { code: string; name: string; flag: string; currency: string }) => {
    console.log('Setup complete with currency:', currency, 'and country:', country);
    setShowNewCustomerSetup(false);
    setNewCustomerMode(true);
    setSelectedRecipient(null); // Clear any existing recipient for new customer flow
    setSelectedCountryForCalculator(country); // Store the country for calculator
    setToCurrency(currency);
    setFromCurrency('GBP');
    setFromAmount('0');
    setToAmount('0');
    setSelectedPaymentMethodId('barclays-debit-gbp');
    setDirection('forward');
    setPreviousStep('home');
    setCurrentStep('calculator');
  };

  const handleBack = () => {
    // If coming from new customer review after adding recipient details, go back to calculator
    if (currentStep === 'review' && isNewCustomerReview) {
      setDirection('backward');
      setPreviousStep('review');
      setCurrentStep('calculator');
      setIsNewCustomerReview(false);
      return;
    }

    const stepOrder: SendFlowStep[] = newCustomerMode ? ['home', 'calculator', 'review', 'success'] : ['launchpad', 'recipient', 'calculator', 'review', 'success'];
    const currentIndex = stepOrder.indexOf(currentStep);
    if (currentIndex > 0) {
      const newPreviousStep = stepOrder[currentIndex - 1];
      setDirection('backward');
      setPreviousStep(currentStep);
      setCurrentStep(newPreviousStep);

      // Reset calculator state when going back to launchpad
      if (newPreviousStep === 'launchpad') {
        setSelectedRecipient(null);
        setFromAmount('0');
        setToAmount('0');
        setFromCurrency('GBP');
        setToCurrency('USD');
        setSelectedPaymentMethodId('wise-main-gbp');
      }

      // Reset calculator state when going back to home (new customer)
      if (newPreviousStep === 'home') {
        setSelectedRecipient(null);
        setFromAmount('0');
        setToAmount('0');
        setFromCurrency('GBP');
        setToCurrency('USD');
        setSelectedPaymentMethodId('barclays-debit-gbp');
      }
    }
  };

  // Sync skipTooltips with URL parameter and sessionStorage
  useEffect(() => {
    console.log('skipTooltips useEffect running, urlSkipTooltips:', urlSkipTooltips);
    if (urlSkipTooltips) {
      // URL parameter takes precedence
      console.log('Setting skipTooltips to TRUE from URL parameter');
      setSkipTooltips(true);
      sessionStorage.setItem('skipTooltips', 'true');
    } else {
      // Check sessionStorage
      const stored = sessionStorage.getItem('skipTooltips');
      console.log('Checking sessionStorage, stored value:', stored);
      setSkipTooltips(stored === 'true');
    }
  }, [urlSkipTooltips]);

  // Keyboard shortcuts: Shift+F for flow visualization, Shift+T for tooltip toggle
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      console.log('Key pressed:', event.key, 'Shift:', event.shiftKey);

      if (event.shiftKey && event.key === 'F') {
        event.preventDefault();
        setShowFlowVisualization(prev => !prev);
      }

      if (event.shiftKey && (event.key === 'T' || event.key === 't')) {
        event.preventDefault();
        console.log('Shift+T detected!');
        setSkipTooltips(prev => {
          const newValue = !prev;
          sessionStorage.setItem('skipTooltips', newValue.toString());
          console.log('Tooltips toggle:', newValue ? 'DISABLED' : 'ENABLED');

          // Show notification
          setTooltipToggleMessage(newValue ? 'Tooltips disabled' : 'Tooltips enabled');
          setShowTooltipToggleNotification(true);
          setTimeout(() => setShowTooltipToggleNotification(false), 2000);

          return newValue;
        });
      }
    };

    console.log('Keyboard event listener attached');
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Set zero balance when entering home in new customer mode
  useEffect(() => {
    if (currentStep === 'home' && newCustomerMode) {
      if (typeof window !== 'undefined') {
        const zeroBalanceHomeData = {
          totalBalance: 0,
          mainAccountBalance: '0',
          mainAccountCurrency: 'GBP'
        };
        window.sessionStorage.setItem('homeData', JSON.stringify(zeroBalanceHomeData));
      }
    }
  }, [currentStep, newCustomerMode]);

  // Scroll to top when navigating to home or launchpad
  useEffect(() => {
    if (currentStep === 'home' || currentStep === 'launchpad') {
      const scrollToTop = () => {
        // Find all scrollable containers and reset them all
        const scrollContainers = document.querySelectorAll('.overflow-y-auto, [style*="overflow-y: auto"]');

        scrollContainers.forEach(container => {
          if (container instanceof HTMLElement) {
            container.scrollTop = 0;
          }
        });

        // Also scroll window/body just in case
        window.scrollTo(0, 0);
        document.body.scrollTop = 0;
        document.documentElement.scrollTop = 0;
      };

      // Run once immediately, then once after AnimatePresence completes
      scrollToTop();
      const timeoutId = setTimeout(scrollToTop, 200);

      return () => clearTimeout(timeoutId);
    }
  }, [currentStep]);

  return (
    <>
      <div className="min-h-screen bg-[#ECEFEB] flex items-center justify-center p-4">
        <div className="relative w-full max-w-[390px] mx-auto" style={{ aspectRatio: '9/19.5', height: '96vh', maxHeight: '844px' }}>
          <div className="absolute inset-0 bg-black rounded-[3rem] shadow-2xl overflow-hidden">
            <div className="absolute inset-2 bg-white rounded-[2.5rem] overflow-hidden">
              <AnimatePresence mode="wait" initial={false} custom={direction}>
                {currentStep === 'home' && (
                  <div key="home" className="h-full">
                    <HomeMainView
                      onNavigateTo={(route) => {
                        if (route === '/prototypes/calculator') {
                          // Open new customer setup modal
                          setShowNewCustomerSetup(true);
                        }
                      }}
                      disableInternalCountrySelector={newCustomerMode}
                      animationDirection="left"
                      onSwitchToExistingCustomer={() => {
                        setNewCustomerMode(false);
                        setDirection('backward');
                        setCurrentStep('launchpad');
                      }}
                      newCustomerOption={newCustomerOption}
                      onNewCustomerOptionChange={setNewCustomerOption}
                    />
                  </div>
                )}
                {currentStep === 'launchpad' && (
                  <LaunchpadView
                    key="launchpad"
                    onStartSend={handleStartSend}
                    direction={direction}
                    onSwitchToNewCustomer={() => {
                      setNewCustomerMode(true);
                      setSelectedRecipient(null); // Clear any existing recipient
                      setDirection('forward');
                      setCurrentStep('home');
                    }}
                    autoPopulatePaymentMethod={autoPopulatePaymentMethod}
                    onAutoPopulateToggle={() => setAutoPopulatePaymentMethod(!autoPopulatePaymentMethod)}
                  />
                )}
                {currentStep === 'recipient' && (
                  <RecipientSelectionView
                    key="recipient"
                    direction={direction}
                    onSelectRecipient={handleSelectRecipient}
                    onBack={handleBack}
                  />
                )}

                {currentStep === 'calculator' && (
                  <CalculatorReviewView
                    key="calculator"
                    direction={direction}
                    recipient={selectedRecipient}
                    fromAmount={fromAmount}
                    toAmount={toAmount}
                    fromCurrency={fromCurrency}
                    toCurrency={toCurrency}
                    selectedPaymentMethodId={selectedPaymentMethodId}
                    referenceText={referenceText}
                    referenceText2={referenceText2}
                    onFromAmountChange={setFromAmount}
                    onToAmountChange={setToAmount}
                    onFromCurrencyChange={setFromCurrency}
                    onToCurrencyChange={setToCurrency}
                    onPaymentMethodChange={setSelectedPaymentMethodId}
                    onReferenceTextChange={setReferenceText}
                    onReferenceText2Change={setReferenceText2}
                    onContinue={handleCalculatorComplete}
                    onSelectRecipientCurrency={(context) => {
                      setCurrencySelectorContext(context);
                      setShowCurrencySelectorOverlay(true);
                    }}
                    onOtherCurrencyClick={() => {
                      setShowCurrencySelectorOverlay(true);
                      setShouldReopenPaymentSelector(true);
                      setCurrencySelectorContext('from');
                    }}
                    onAddRecipient={handleAddRecipient}
                    onBack={handleBack}
                    newCustomerMode={newCustomerMode}
                    initialShowKeyboard={true}
                    skipTooltips={skipTooltips}
                    selectedCurrencyFromSelector={tempSelectedCurrency}
                    shouldReopenPaymentSelector={shouldReopenPaymentSelector}
                    onPaymentSelectorReopened={() => setShouldReopenPaymentSelector(false)}
                    autoPopulatePaymentMethod={autoPopulatePaymentMethod}
                    selectedCountry={selectedCountryForCalculator}
                    newCustomerOption={newCustomerOption}
                  />
                )}
                {currentStep === 'review' && (
                  <PaymentReviewView
                    key="review"
                    recipient={selectedRecipient}
                    fromAmount={fromAmount}
                    toAmount={toAmount}
                    fromCurrency={fromCurrency}
                    toCurrency={toCurrency}
                    paymentMethodName={selectedPaymentMethodId.includes('wise') ? 'Main account' : selectedPaymentMethodId.includes('barclays') ? 'Barclays debit' : 'Bank account'}
                    totalFees={totalFees.toFixed(2)}
                    exchangeRate={`1 ${fromCurrency} = 1.3351 ${toCurrency}`}
                    direction={direction}
                    onBack={handleBack}
                    onConfirm={handleConfirmPayment}
                    hidePayingWith={isNewCustomerReview}
                    confirmButtonText={isNewCustomerReview ? 'Continue to payment method' : 'Send now'}
                    showLoadingCoin={showLoadingCoin}
                  />
                )}
                {currentStep === 'success' && (
                  <PaymentSuccessView
                    key="success"
                    recipient={selectedRecipient}
                    onDone={() => {
                      if (newCustomerMode) {
                        setCurrentStep('home');
                      } else {
                        setDirection('backward');
                        setCurrentStep('launchpad');
                      }
                    }}
                  />
                )}
              </AnimatePresence>

              {/* Country Selector Overlay */}
              <AnimatePresence>
                {(currentStep === 'country-selector' || showCountrySelectorOverlay) && (
                  <CountrySelectorView
                    animationDirection={showCountrySelectorOverlay || previousStep === 'calculator' || previousStep === 'home' ? 'up' : 'down'}
                    onCountrySelect={(country) => {
                      console.log('Selected country:', country);

                      // Automatically map country to its local currency
                      const recipientCurrency = getCurrencyForCountry(country.code);
                      console.log('Auto-mapped currency:', recipientCurrency);

                      if (showCountrySelectorOverlay) {
                        // Coming from calculator overlay - just update recipient currency and close overlay
                        setToCurrency(recipientCurrency);
                        setShowCountrySelectorOverlay(false);
                      } else if (previousStep === 'calculator') {
                        // Coming from calculator via currentStep - update currency and return
                        setToCurrency(recipientCurrency);
                        setDirection('forward');
                        setCurrentStep('calculator');
                      } else {
                        // Coming from home - set up new customer flow
                        setFromCurrency('GBP');
                        setToCurrency(recipientCurrency);
                        setFromAmount('0');
                        setToAmount('0');
                        setSelectedPaymentMethodId('');
                        setPreviousStep('country-selector');
                        setDirection('forward');
                        setCurrentStep('calculator');
                      }
                    }}
                    onClose={() => {
                      if (showCountrySelectorOverlay) {
                        setShowCountrySelectorOverlay(false);
                      } else {
                        setDirection('backward');
                        setPreviousStep('country-selector');
                        setCurrentStep('home');
                      }
                    }}
                  />
                )}
              </AnimatePresence>

              {/* Currency Selector Overlay - For new customers and existing customer "Other" */}
              <AnimatePresence>
                {showCurrencySelectorOverlay && (
                  <>
                    {/* Backdrop overlay */}
                    <motion.div
                      className="absolute inset-0 bg-black z-40"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.5 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      onClick={() => setShowCurrencySelectorOverlay(false)}
                    />
                    <CurrencySelector
                      animationDirection="up"
                        onCurrencySelect={(currency) => {
                        console.log('Selected currency:', currency, 'context:', currencySelectorContext, 'shouldReopen:', shouldReopenPaymentSelector);
                        if (currencySelectorContext === 'from') {
                          setFromCurrency(currency.code);
                          setTempSelectedCurrency(currency.code);

                          // If we should reopen the payment selector (came from "View all"), keep the flag
                          // so it reopens with the new currency
                        } else {
                          setToCurrency(currency.code);
                        }
                        setShowCurrencySelectorOverlay(false);
                      }}
                      onClose={() => {
                        setShowCurrencySelectorOverlay(false);
                      }}
                      showCountrySelector={newCustomerMode && currencySelectorContext === 'to'}
                      selectedCountry={selectedCountryForCalculator}
                      onCountryChange={(country) => {
                        console.log('Country changed in calculator:', country);
                        setSelectedCountryForCalculator(country);
                        setToCurrency(country.currency);
                      }}
                      hideAllCurrencies={newCustomerMode && currencySelectorContext === 'to'}
                      hideSearch={newCustomerMode && currencySelectorContext === 'to'}
                      popularSectionTitle={newCustomerMode && currencySelectorContext === 'to' ? "Available for country / region" : "Popular"}
                      overlayMode={true}
                    />
                  </>
                )}
              </AnimatePresence>

              {/* Add Recipient Multi-Step Modal */}
              <AnimatePresence mode="wait">
                {addRecipientStep !== null && (
                  <>
                    {/* Overlay background */}
                    <div
                      className="absolute inset-0 bg-black bg-opacity-50 transition-opacity duration-300"
                      style={{ zIndex: 40 }}
                      onClick={handleAddRecipientClose}
                    />
                    <AddRecipientMultiStepView
                      onClose={handleAddRecipientClose}
                      onSave={handleRecipientDetailsSave}
                      fromCurrency={fromCurrency}
                      toCurrency={toCurrency}
                    />
                  </>
                )}
              </AnimatePresence>

              {/* Pay By Card Modal */}
              <AnimatePresence mode="wait">
                {showPayByCardModal && (
                  <>
                    {/* Overlay background */}
                    <div
                      className="absolute inset-0 bg-black bg-opacity-50 transition-opacity duration-300"
                      style={{ zIndex: 40 }}
                      onClick={handlePayByCardBack}
                    />
                    <PayByCardView
                      onBack={handlePayByCardBack}
                      onPay={handlePayByCardPay}
                      totalAmount={`${fromCurrency} ${(parseFloat(fromAmount) + totalFees).toFixed(2)}`}
                      direction={payByCardDirection}
                    />
                  </>
                )}
              </AnimatePresence>

              {/* New Customer Setup Modal */}
              <AnimatePresence mode="wait">
                {showNewCustomerSetup && (
                  <>
                    {/* Overlay background */}
                    <div
                      className="absolute inset-0 bg-black bg-opacity-50 transition-opacity duration-300"
                      style={{ zIndex: 40 }}
                      onClick={handleNewCustomerSetupClose}
                    />
                    <NewCustomerSetupView
                      onClose={handleNewCustomerSetupClose}
                      onComplete={handleNewCustomerSetupComplete}
                    />
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
      {showFlowVisualization && (
        <FlowVisualization
          referenceText={referenceText}
          referenceText2={referenceText2}
          onClose={() => setShowFlowVisualization(false)}
          onNavigateToStep={(stepId, isNewCustomer) => {
            // Set new customer mode
            setNewCustomerMode(isNewCustomer);

            // Map stepId to actual step and navigate
            if (stepId === 'launchpad') {
              setCurrentStep('launchpad');
              setSelectedRecipient(null);
            } else if (stepId === 'new-customer-home') {
              // Set zero balance for new customer home
              if (typeof window !== 'undefined') {
                const zeroBalanceHomeData = {
                  totalBalance: 0,
                  mainAccountBalance: '0',
                  mainAccountCurrency: 'GBP'
                };
                window.sessionStorage.setItem('homeData', JSON.stringify(zeroBalanceHomeData));
              }
              setCurrentStep('home');
              setSelectedRecipient(null);
              setFromAmount('0');
              setToAmount('0');
              setSelectedPaymentMethodId('barclays-debit-gbp');
            } else if (stepId === 'recipient') {
              setCurrentStep('recipient');
            } else if (stepId === 'calculator-empty' || stepId === 'calculator-input' || stepId === 'calculator-review' || stepId === 'payment-method' || stepId === 'recipient-details' || stepId === 'new-customer-empty' || stepId === 'new-customer-input' || stepId === 'new-customer-review' || stepId === 'new-customer-payment') {
              // For any calculator variant, go to calculator
              setCurrentStep('calculator');

              // For new customer flow, set recipient to null
              if (isNewCustomer) {
                setSelectedRecipient(null);
                setSelectedPaymentMethodId('barclays-debit-gbp');
              }

              // Set appropriate amounts based on variant
              if (stepId === 'calculator-empty' || stepId === 'new-customer-empty') {
                setFromAmount('0');
                setToAmount('0');
              } else if (stepId === 'calculator-input' || stepId === 'calculator-review' || stepId === 'payment-method' || stepId === 'recipient-details' || stepId === 'new-customer-input' || stepId === 'new-customer-review' || stepId === 'new-customer-payment') {
                setFromAmount('250');
                setToAmount('339.70');
              }
            } else if (stepId === 'review') {
              setCurrentStep('review');
            }
          }}
        />
      )}

    </>
  );
}

export default function SendFlowPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#ECEFEB] flex items-center justify-center"><div>Loading...</div></div>}>
      <SendFlowContent />
    </Suspense>
  );
}
