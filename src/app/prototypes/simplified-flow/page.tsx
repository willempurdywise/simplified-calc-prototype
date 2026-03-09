'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence } from 'framer-motion';
import { LaunchpadView } from './LaunchpadView';
import { RecipientSelectionView } from './RecipientSelectionView';
import { CalculatorReviewView } from './CalculatorReviewView';
import { ScheduleView } from './ScheduleView';
import { FlowVisualization } from './FlowVisualization';
import { RecipientProfile, getRecipientCurrency } from '@/app/utils/recipientData';
import { getBestPaymentMethodForRecipient } from '@/app/utils/paymentMethodData';

export type SendFlowStep = 'launchpad' | 'recipient' | 'calculator' | 'schedule';

function SendFlowContent() {
  const searchParams = useSearchParams();
  const urlSkipTooltips = searchParams.get('skipTooltips') === 'true';

  const [currentStep, setCurrentStep] = useState<SendFlowStep>('launchpad');
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  const [selectedRecipient, setSelectedRecipient] = useState<RecipientProfile | null>(null);
  const [fromAmount, setFromAmount] = useState('0');
  const [toAmount, setToAmount] = useState('0');
  const [fromCurrency, setFromCurrency] = useState('GBP');
  const [toCurrency, setToCurrency] = useState('USD');
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState<string>('wise-main-gbp');
  const [showFlowVisualization, setShowFlowVisualization] = useState(false);
  const [referenceText, setReferenceText] = useState('');
  const [referenceText2, setReferenceText2] = useState('');
  const [newCustomerMode, setNewCustomerMode] = useState(false);
  const [skipTooltips, setSkipTooltips] = useState(false);
  const [showTooltipToggleNotification, setShowTooltipToggleNotification] = useState(false);
  const [tooltipToggleMessage, setTooltipToggleMessage] = useState('');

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

  const handleCalculatorComplete = () => {
    setDirection('forward');
    setCurrentStep('schedule');
  };

  const handleBack = () => {
    const stepOrder: SendFlowStep[] = ['launchpad', 'recipient', 'calculator', 'schedule'];
    const currentIndex = stepOrder.indexOf(currentStep);
    if (currentIndex > 0) {
      const newPreviousStep = stepOrder[currentIndex - 1];
      setDirection('backward');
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

  return (
    <>
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="relative w-full max-w-md mx-auto" style={{ aspectRatio: '9/19.5', maxHeight: '90vh' }}>
          <div className="absolute inset-0 bg-black rounded-[3rem] shadow-2xl overflow-hidden">
            <div className="absolute inset-2 bg-white rounded-[2.5rem] overflow-hidden">
              <AnimatePresence mode="wait" initial={false} custom={direction}>
                {currentStep === 'launchpad' && (
                  <LaunchpadView key="launchpad" onStartSend={handleStartSend} />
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
                    onBack={handleBack}
                    newCustomerMode={newCustomerMode}
                    initialShowKeyboard={true}
                    skipTooltips={skipTooltips}
                  />
                )}
                {currentStep === 'schedule' && (
                  <ScheduleView
                    key="schedule"
                    direction={direction}
                    onConfirm={() => setCurrentStep('launchpad')}
                    onSendNow={() => setCurrentStep('launchpad')}
                    onBack={handleBack}
                  />
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Flow Visualization Overlay */}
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
            } else if (stepId === 'schedule') {
              setCurrentStep('schedule');
            }
          }}
        />
      )}
    </>
  );
}

export default function SendFlowPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-100 flex items-center justify-center"><div>Loading...</div></div>}>
      <SendFlowContent />
    </Suspense>
  );
}
