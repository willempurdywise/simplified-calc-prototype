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
import { AddRecipientView } from './AddRecipientView';
import { CurrencySelector } from '@/app/components/CurrencySelector';
import { RecipientTypeView } from './RecipientTypeView';
import { RecipientDetailsView } from './RecipientDetailsView';
import { PageSheet } from '@/app/components/PageSheet';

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
  const [isConfirmingPayment, setIsConfirmingPayment] = useState(false);
  const [isNewCustomerReview, setIsNewCustomerReview] = useState(false);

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
      }
    }

    setDirection('forward');
    setCurrentStep('calculator');
  };


  const handleAddRecipient = () => {
    setAddRecipientDirection('forward');
    setAddRecipientStep('add-recipient');
  };

  const handleAddRecipientClose = () => {
    setAddRecipientStep(null);
  };

  const handleAddRecipientSelectBankDetails = () => {
    setAddRecipientDirection('forward');
    setAddRecipientStep('recipient-type');
  };

  const handleRecipientTypeBack = () => {
    setAddRecipientDirection('backward');
    setAddRecipientStep('add-recipient');
  };

  const handleRecipientTypeSelectSomeoneElse = () => {
    setAddRecipientDirection('forward');
    setAddRecipientStep('recipient-details');
  };

  const handleRecipientDetailsBack = () => {
    setAddRecipientDirection('backward');
    setAddRecipientStep('recipient-type');
  };

  const handleRecipientDetailsSave = () => {
    setAddRecipientDirection('forward'); // Modal exits down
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
    setIsConfirmingPayment(true);

    // Simulate payment processing for 2.5 seconds
    setTimeout(() => {
      setIsConfirmingPayment(false);
      setDirection('forward');
      setCurrentStep('success');
    }, 2500);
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
                          // Entering from home means new customer flow
                          setNewCustomerMode(true);
                          setDirection('forward');
                          setPreviousStep('home');
                          setCurrentStep('country-selector');
                        }
                      }}
                      disableInternalCountrySelector={newCustomerMode}
                      animationDirection="left"
                      onSwitchToExistingCustomer={() => {
                        setNewCustomerMode(false);
                        setDirection('backward');
                        setCurrentStep('launchpad');
                      }}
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
                      setDirection('forward');
                      setCurrentStep('home');
                    }}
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
                    isConfirming={isConfirmingPayment}
                    hidePayingWith={isNewCustomerReview}
                    confirmButtonText={isNewCustomerReview ? 'Continue to payment method' : 'Send now'}
                  />
                )}
                {currentStep === 'success' && (
                  <PaymentSuccessView
                    key="success"
                    recipient={selectedRecipient}
                    onDone={() => {
                      setDirection('backward');
                      setCurrentStep('launchpad');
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

                      // Map country to currency
                      const countryToCurrency: Record<string, string> = {
                        'GB': 'GBP',
                        'FR': 'EUR',
                        'DE': 'EUR',
                        'US': 'USD'
                      };

                      const recipientCurrency = countryToCurrency[country.code];

                      if (recipientCurrency) {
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
                  <CurrencySelector
                    animationDirection="up"
                      onCurrencySelect={(currency) => {
                      console.log('Selected currency:', currency, 'context:', currencySelectorContext);
                      if (currencySelectorContext === 'from') {
                        setFromCurrency(currency.code);
                        setTempSelectedCurrency(currency.code);
                      } else {
                        setToCurrency(currency.code);
                      }
                      setShowCurrencySelectorOverlay(false);
                    }}
                    onClose={() => {
                      setShowCurrencySelectorOverlay(false);
                    }}
                  />
                )}
              </AnimatePresence>

              {/* Overlay background - persists across all modal steps */}
              {addRecipientStep && (
                <div
                  className="absolute inset-0 bg-black bg-opacity-50 transition-opacity duration-300"
                  style={{ zIndex: 40 }}
                  onClick={handleAddRecipientClose}
                />
              )}


              {/* Modal screens - Using PageSheet wrapper for proper stacking */}
              <PageSheet isOpen={addRecipientStep === 'add-recipient'} onClose={handleAddRecipientClose} level={0}>
                <AddRecipientView
                  onClose={handleAddRecipientClose}
                  onSelectBankDetails={handleAddRecipientSelectBankDetails}
                  direction={addRecipientDirection}
                />
              </PageSheet>
              <PageSheet isOpen={addRecipientStep === 'recipient-type'} onClose={handleRecipientTypeBack} level={1}>
                <RecipientTypeView
                  onBack={handleRecipientTypeBack}
                  onSelectSomeoneElse={handleRecipientTypeSelectSomeoneElse}
                  direction={addRecipientDirection}
                />
              </PageSheet>
              <PageSheet isOpen={addRecipientStep === 'recipient-details'} onClose={handleRecipientDetailsBack} level={2}>
                <RecipientDetailsView
                  onBack={handleRecipientDetailsBack}
                  onSave={handleRecipientDetailsSave}
                  direction={addRecipientDirection}
                />
              </PageSheet>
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
