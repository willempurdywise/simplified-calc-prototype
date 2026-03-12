import React, { useState, useEffect } from 'react';
import { LaunchpadView } from './LaunchpadView';
import { RecipientSelectionView } from './RecipientSelectionView';
import { CalculatorReviewView } from './CalculatorReviewView';
import { ScheduleView } from './ScheduleView';
import { PaymentMethodSelector } from '@/app/components/PaymentMethodSelector';
import { RecipientProfile } from '@/app/utils/recipientData';
import { HomeMainView } from '../home/HomeMainView';
interface FlowVisualizationProps {
  referenceText: string;
  referenceText2: string;
  onClose: () => void;
  onNavigateToStep?: (stepName: string, isNewCustomer: boolean) => void;
}
function NewCustomerHomeView() {
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const zeroBalanceHomeData = {
        totalBalance: 0,
        mainAccountBalance: '0',
        mainAccountCurrency: 'GBP'
      };
      window.sessionStorage.setItem('homeData', JSON.stringify(zeroBalanceHomeData));
      
      // Force a small re-render to ensure AccountCarousel picks up the change
      window.dispatchEvent(new Event('storage'));
    }
  }, []);

  return <HomeMainView onNavigateTo={() => {}} animationDirection="right" />;
}

export function FlowVisualization({
  referenceText,
  referenceText2,
  onClose,
  onNavigateToStep,
}: FlowVisualizationProps) {
  const [flowMode, setFlowMode] = useState<'existing' | 'new-customer'>('existing');

  // Mock recipient for visualization
  const selectedRecipient = {
    name: 'Jane Doe',
    avatar: '/avatars/jane-doe.jpg',
    accountNumber: '12345678',
    sortCode: '12-34-56',
  } as RecipientProfile;

  const [emptyState, setEmptyState] = useState({
    fromAmount: '0',
    toAmount: '0',
    fromCurrency: 'GBP',
    toCurrency: 'USD',
    selectedPaymentMethodId: 'wise-main-gbp',
  });

  const [inputState, setInputState] = useState({
    fromAmount: '250',
    toAmount: '339.70',
    fromCurrency: 'GBP',
    toCurrency: 'USD',
    selectedPaymentMethodId: 'wise-main-gbp',
  });

  const [reviewState, setReviewState] = useState({
    fromAmount: '250',
    toAmount: '339.70',
    fromCurrency: 'GBP',
    toCurrency: 'USD',
    selectedPaymentMethodId: 'wise-main-gbp',
  });

  // New customer flow states
  const [newCustomerEmptyState, setNewCustomerEmptyState] = useState({
    fromAmount: '0',
    toAmount: '0',
    fromCurrency: 'GBP',
    toCurrency: 'USD',
    selectedPaymentMethodId: 'barclays-debit-gbp',
  });

  const [newCustomerInputState, setNewCustomerInputState] = useState({
    fromAmount: '250',
    toAmount: '339.70',
    fromCurrency: 'GBP',
    toCurrency: 'USD',
    selectedPaymentMethodId: 'barclays-debit-gbp',
  });

  const [newCustomerReviewState, setNewCustomerReviewState] = useState({
    fromAmount: '250',
    toAmount: '339.70',
    fromCurrency: 'GBP',
    toCurrency: 'USD',
    selectedPaymentMethodId: 'barclays-debit-gbp',
  });

  // For flow visualization, show demo reference data on review screens
  // Don't pass empty strings - pass undefined so component uses demo data
  const displayReferenceText = referenceText || 'Invoice 12345';
  const displayReferenceText2 = referenceText2 || undefined;

  const existingFlowSteps = [
    {
      name: 'LaunchpadView',
      stepId: 'launchpad',
      description: 'Entry point with balance carousel',
      component: <LaunchpadView onStartSend={() => {}} />,
    },
    {
      name: 'RecipientSelectionView',
      stepId: 'recipient',
      description: 'Choose recipient from list',
      component: <RecipientSelectionView onSelectRecipient={() => {}} onBack={() => {}} />,
    },
    {
      name: 'Calculator (Empty state)',
      stepId: 'calculator-empty',
      description: 'Initial state with keyboard, no amount',
      component: (
        <CalculatorReviewView
          recipient={selectedRecipient}
          fromAmount={emptyState.fromAmount}
          toAmount={emptyState.toAmount}
          fromCurrency={emptyState.fromCurrency}
          toCurrency={emptyState.toCurrency}
          selectedPaymentMethodId={emptyState.selectedPaymentMethodId}
          referenceText={displayReferenceText}
          referenceText2={displayReferenceText2}
          onFromAmountChange={(val) => setEmptyState(s => ({ ...s, fromAmount: val }))}
          onToAmountChange={(val) => setEmptyState(s => ({ ...s, toAmount: val }))}
          onFromCurrencyChange={(val) => setEmptyState(s => ({ ...s, fromCurrency: val }))}
          onToCurrencyChange={(val) => setEmptyState(s => ({ ...s, toCurrency: val }))}
          onPaymentMethodChange={(val) => setEmptyState(s => ({ ...s, selectedPaymentMethodId: val }))}
          onContinue={() => {}}
          onBack={() => {}}
          initialReviewDetailsLoaded={true}
          skipTooltips={true}
        />
      ),
    },
    {
      name: 'Calculator (Keyboard visible)',
      stepId: 'calculator-input',
      description: 'Enter amount with keyboard',
      component: (
        <CalculatorReviewView
          recipient={selectedRecipient}
          fromAmount={inputState.fromAmount}
          toAmount={inputState.toAmount}
          fromCurrency={inputState.fromCurrency}
          toCurrency={inputState.toCurrency}
          selectedPaymentMethodId={inputState.selectedPaymentMethodId}
          referenceText={displayReferenceText}
          referenceText2={displayReferenceText2}
          onFromAmountChange={(val) => setInputState(s => ({ ...s, fromAmount: val }))}
          onToAmountChange={(val) => setInputState(s => ({ ...s, toAmount: val }))}
          onFromCurrencyChange={(val) => setInputState(s => ({ ...s, fromCurrency: val }))}
          onToCurrencyChange={(val) => setInputState(s => ({ ...s, toCurrency: val }))}
          onPaymentMethodChange={(val) => setInputState(s => ({ ...s, selectedPaymentMethodId: val }))}
          onContinue={() => {}}
          onBack={() => {}}
          initialReviewDetailsLoaded={true}
          skipTooltips={true}
        />
      ),
    },
    {
      name: 'Calculator (Review details)',
      stepId: 'calculator-review',
      description: 'Review details with fees and schedule',
      component: (
        <CalculatorReviewView
          recipient={selectedRecipient}
          fromAmount={reviewState.fromAmount}
          toAmount={reviewState.toAmount}
          fromCurrency={reviewState.fromCurrency}
          toCurrency={reviewState.toCurrency}
          selectedPaymentMethodId={reviewState.selectedPaymentMethodId}
          referenceText={displayReferenceText}
          referenceText2={displayReferenceText2}
          onFromAmountChange={(val) => setReviewState(s => ({ ...s, fromAmount: val }))}
          onToAmountChange={(val) => setReviewState(s => ({ ...s, toAmount: val }))}
          onFromCurrencyChange={(val) => setReviewState(s => ({ ...s, fromCurrency: val }))}
          onToCurrencyChange={(val) => setReviewState(s => ({ ...s, toCurrency: val }))}
          onPaymentMethodChange={(val) => setReviewState(s => ({ ...s, selectedPaymentMethodId: val }))}
          onContinue={() => {}}
          onBack={() => {}}
          initialShowKeyboard={false}
          initialReviewDetailsLoaded={true}
          skipTooltips={true}
        />
      ),
    },
    {
      name: 'Calculator (FTU Tooltip)',
      stepId: 'calculator-ftu',
      description: 'First time user tooltip shown',
      component: (
        <CalculatorReviewView
          recipient={selectedRecipient}
          fromAmount={reviewState.fromAmount}
          toAmount={reviewState.toAmount}
          fromCurrency={reviewState.fromCurrency}
          toCurrency={reviewState.toCurrency}
          selectedPaymentMethodId={reviewState.selectedPaymentMethodId}
          referenceText={displayReferenceText}
          referenceText2={displayReferenceText2}
          onFromAmountChange={(val) => setReviewState(s => ({ ...s, fromAmount: val }))}
          onToAmountChange={(val) => setReviewState(s => ({ ...s, toAmount: val }))}
          onFromCurrencyChange={(val) => setReviewState(s => ({ ...s, fromCurrency: val }))}
          onToCurrencyChange={(val) => setReviewState(s => ({ ...s, toCurrency: val }))}
          onPaymentMethodChange={(val) => setReviewState(s => ({ ...s, selectedPaymentMethodId: val }))}
          onContinue={() => {}}
          onBack={() => {}}
          initialShowKeyboard={false}
          initialReviewDetailsLoaded={true}
          skipTooltips={false}
        />
      ),
    },
    {
      name: 'PaymentMethodSelector',
      stepId: 'payment-method',
      description: 'Choose payment method (modal)',
      component: (
        <div className="h-full bg-wise-background-screen relative">
          <PaymentMethodSelector
            selectedMethodId={inputState.selectedPaymentMethodId}
            currency={inputState.fromCurrency}
            onSelect={() => {}}
            onClose={() => {}}
          />
        </div>
      ),
    },
    {
      name: 'Reference Input',
      stepId: 'reference-input',
      description: 'Add reference with keyboard',
      component: (
        <CalculatorReviewView
          recipient={selectedRecipient}
          fromAmount={reviewState.fromAmount}
          toAmount={reviewState.toAmount}
          fromCurrency={reviewState.fromCurrency}
          toCurrency={reviewState.toCurrency}
          selectedPaymentMethodId={reviewState.selectedPaymentMethodId}
          referenceText={displayReferenceText}
          referenceText2={displayReferenceText2}
          onFromAmountChange={(val) => setReviewState(s => ({ ...s, fromAmount: val }))}
          onToAmountChange={(val) => setReviewState(s => ({ ...s, toAmount: val }))}
          onFromCurrencyChange={(val) => setReviewState(s => ({ ...s, fromCurrency: val }))}
          onToCurrencyChange={(val) => setReviewState(s => ({ ...s, toCurrency: val }))}
          onPaymentMethodChange={(val) => setReviewState(s => ({ ...s, selectedPaymentMethodId: val }))}
          onContinue={() => {}}
          onBack={() => {}}
          initialShowKeyboard={false}
          initialReviewDetailsLoaded={true}
          initialShowAlphaKeyboard={true}
          skipTooltips={true}
        />
      ),
    },
    {
      name: 'Recipient Details',
      stepId: 'recipient-details',
      description: 'View recipient information',
      component: (
        <CalculatorReviewView
          recipient={selectedRecipient}
          fromAmount={reviewState.fromAmount}
          toAmount={reviewState.toAmount}
          fromCurrency={reviewState.fromCurrency}
          toCurrency={reviewState.toCurrency}
          selectedPaymentMethodId={reviewState.selectedPaymentMethodId}
          referenceText={displayReferenceText}
          referenceText2={displayReferenceText2}
          onFromAmountChange={(val) => setReviewState(s => ({ ...s, fromAmount: val }))}
          onToAmountChange={(val) => setReviewState(s => ({ ...s, toAmount: val }))}
          onFromCurrencyChange={(val) => setReviewState(s => ({ ...s, fromCurrency: val }))}
          onToCurrencyChange={(val) => setReviewState(s => ({ ...s, toCurrency: val }))}
          onPaymentMethodChange={(val) => setReviewState(s => ({ ...s, selectedPaymentMethodId: val }))}
          onContinue={() => {}}
          onBack={() => {}}
          initialShowKeyboard={false}
          initialReviewDetailsLoaded={true}
          initialShowRecipientDetails={true}
          skipTooltips={true}
        />
      ),
    },
    {
      name: 'ScheduleView',
      stepId: 'schedule',
      description: 'Schedule transfer or send now',
      component: <ScheduleView onConfirm={() => {}} onSendNow={() => {}} onBack={() => {}} />,
    },
  ];

  const newCustomerFlowSteps = [
    {
      name: 'Home (Zero balance)',
      stepId: 'new-customer-home',
      description: 'New user with zero balances',
      component: <NewCustomerHomeView />,
    },
    {
      name: 'Calculator (Empty state)',
      stepId: 'new-customer-empty',
      description: 'No recipient, ready for amount input',
      component: (
        <CalculatorReviewView
          recipient={null}
          fromAmount={newCustomerEmptyState.fromAmount}
          toAmount={newCustomerEmptyState.toAmount}
          fromCurrency={newCustomerEmptyState.fromCurrency}
          toCurrency={newCustomerEmptyState.toCurrency}
          selectedPaymentMethodId={newCustomerEmptyState.selectedPaymentMethodId}
          onFromAmountChange={(val) => setNewCustomerEmptyState(s => ({ ...s, fromAmount: val }))}
          onToAmountChange={(val) => setNewCustomerEmptyState(s => ({ ...s, toAmount: val }))}
          onFromCurrencyChange={(val) => setNewCustomerEmptyState(s => ({ ...s, fromCurrency: val }))}
          onToCurrencyChange={(val) => setNewCustomerEmptyState(s => ({ ...s, toCurrency: val }))}
          onPaymentMethodChange={(val) => setNewCustomerEmptyState(s => ({ ...s, selectedPaymentMethodId: val }))}
          onContinue={() => {}}
          onBack={() => {}}
          newCustomerMode={true}
          initialShowKeyboard={true}
          initialReviewDetailsLoaded={false}
          skipTooltips={true}
        />
      ),
    },
    {
      name: 'Calculator (Keyboard visible)',
      stepId: 'new-customer-input',
      description: 'Generic payment method auto-selected',
      component: (
        <CalculatorReviewView
          recipient={null}
          fromAmount={newCustomerInputState.fromAmount}
          toAmount={newCustomerInputState.toAmount}
          fromCurrency={newCustomerInputState.fromCurrency}
          toCurrency={newCustomerInputState.toCurrency}
          selectedPaymentMethodId={newCustomerInputState.selectedPaymentMethodId}
          onFromAmountChange={(val) => setNewCustomerInputState(s => ({ ...s, fromAmount: val }))}
          onToAmountChange={(val) => setNewCustomerInputState(s => ({ ...s, toAmount: val }))}
          onFromCurrencyChange={(val) => setNewCustomerInputState(s => ({ ...s, fromCurrency: val }))}
          onToCurrencyChange={(val) => setNewCustomerInputState(s => ({ ...s, toCurrency: val }))}
          onPaymentMethodChange={(val) => setNewCustomerInputState(s => ({ ...s, selectedPaymentMethodId: val }))}
          onContinue={() => {}}
          onBack={() => {}}
          newCustomerMode={true}
          initialShowKeyboard={true}
          initialReviewDetailsLoaded={false}
          skipTooltips={true}
        />
      ),
    },
    {
      name: 'Calculator (Review details)',
      stepId: 'new-customer-review',
      description: 'Fees and delivery time shown',
      component: (
        <CalculatorReviewView
          recipient={null}
          fromAmount={newCustomerReviewState.fromAmount}
          toAmount={newCustomerReviewState.toAmount}
          fromCurrency={newCustomerReviewState.fromCurrency}
          toCurrency={newCustomerReviewState.toCurrency}
          selectedPaymentMethodId={newCustomerReviewState.selectedPaymentMethodId}
          referenceText="Invoice 12345"
          onFromAmountChange={(val) => setNewCustomerReviewState(s => ({ ...s, fromAmount: val }))}
          onToAmountChange={(val) => setNewCustomerReviewState(s => ({ ...s, toAmount: val }))}
          onFromCurrencyChange={(val) => setNewCustomerReviewState(s => ({ ...s, fromCurrency: val }))}
          onToCurrencyChange={(val) => setNewCustomerReviewState(s => ({ ...s, toCurrency: val }))}
          onPaymentMethodChange={(val) => setNewCustomerReviewState(s => ({ ...s, selectedPaymentMethodId: val }))}
          onContinue={() => {}}
          onBack={() => {}}
          newCustomerMode={true}
          initialShowKeyboard={false}
          initialReviewDetailsLoaded={true}
          skipTooltips={true}
        />
      ),
    },
    {
      name: 'Calculator (FTU Tooltip)',
      stepId: 'new-customer-ftu',
      description: 'New customer first time tooltip',
      component: (
        <CalculatorReviewView
          recipient={null}
          fromAmount={newCustomerReviewState.fromAmount}
          toAmount={newCustomerReviewState.toAmount}
          fromCurrency={newCustomerReviewState.fromCurrency}
          toCurrency={newCustomerReviewState.toCurrency}
          selectedPaymentMethodId={newCustomerReviewState.selectedPaymentMethodId}
          referenceText="Invoice 12345"
          onFromAmountChange={(val) => setNewCustomerReviewState(s => ({ ...s, fromAmount: val }))}
          onToAmountChange={(val) => setNewCustomerReviewState(s => ({ ...s, toAmount: val }))}
          onFromCurrencyChange={(val) => setNewCustomerReviewState(s => ({ ...s, fromCurrency: val }))}
          onToCurrencyChange={(val) => setNewCustomerReviewState(s => ({ ...s, toCurrency: val }))}
          onPaymentMethodChange={(val) => setNewCustomerReviewState(s => ({ ...s, selectedPaymentMethodId: val }))}
          onContinue={() => {}}
          onBack={() => {}}
          newCustomerMode={true}
          initialShowKeyboard={false}
          initialReviewDetailsLoaded={true}
          skipTooltips={false}
        />
      ),
    },
    {
      name: 'PaymentMethodSelector',
      stepId: 'new-customer-payment',
      description: 'Generic payment methods only',
      component: (
        <div className="h-full bg-wise-background-screen relative">
          <PaymentMethodSelector
            selectedMethodId="debit_card"
            currency={newCustomerInputState.fromCurrency}
            amount={parseFloat(newCustomerInputState.fromAmount) || 0}
            onSelect={() => {}}
            onCurrencyChange={() => {}}
            onClose={() => {}}
            mode="new-customer"
          />
        </div>
      ),
    },
  ];

  const steps = flowMode === 'existing' ? existingFlowSteps : newCustomerFlowSteps;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 z-[100] flex flex-col">
      {/* Toggle Bar */}
      <div className="px-8 pb-6 bg-wise-background-elevated flex items-center justify-center" style={{ paddingTop: '60px' }}>
        <div className="flex gap-2 bg-wise-interactive-neutral-grey-mid p-1 rounded-full">
          <button
            onClick={() => setFlowMode('existing')}
            className={`px-6 py-2 rounded-full font-semibold text-sm transition-colors ${
              flowMode === 'existing'
                ? 'bg-white text-wise-content-primary shadow-sm'
                : 'text-wise-content-secondary hover:text-wise-content-primary'
            }`}
          >
            Existing Customer
          </button>
          <button
            onClick={() => setFlowMode('new-customer')}
            className={`px-6 py-2 rounded-full font-semibold text-sm transition-colors ${
              flowMode === 'new-customer'
                ? 'bg-white text-wise-content-primary shadow-sm'
                : 'text-wise-content-secondary hover:text-wise-content-primary'
            }`}
          >
            New Customer
          </button>
        </div>
      </div>

      {/* Flow Steps */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden bg-wise-background-screen flex items-center">
        <div className="flex p-8" style={{ gap: '80px', paddingTop: '400px' }}>
          {steps.map((step, index) => {
            const isNewCustomer = flowMode === 'new-customer';

            return (
              <div key={step.name} className="flex flex-col items-center flex-shrink-0">
                {/* Step Number and Name - Small and Centered */}
                <div className="mb-4 text-center" style={{ width: '202px' }}>
                  <h3 className="text-[10px] font-medium text-gray-400">
                    {index + 1}. {step.name}
                  </h3>
                </div>

                {/* Live Component in Phone Frame - Scaled to 56% - Clickable */}
                <div
                  onClick={() => {
                    if (onNavigateToStep && step.stepId) {
                      onNavigateToStep(step.stepId, isNewCustomer);
                      onClose();
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      if (onNavigateToStep && step.stepId) {
                        onNavigateToStep(step.stepId, isNewCustomer);
                        onClose();
                      }
                    }
                  }}
                  className="flex items-start justify-center cursor-pointer hover:opacity-80 transition-opacity"
                  style={{ width: '202px' }}
                >
                  <div className="relative" style={{ transform: 'scale(0.56)', transformOrigin: 'top center' }}>
                    <div className={`${isNewCustomer ? 'bg-green-900' : 'bg-black'} rounded-[3rem] shadow-2xl`} style={{ width: '360px', height: '780px' }}>
                      <div className="absolute inset-2 bg-white rounded-[2.5rem] overflow-hidden">
                        {/* Render live component */}
                        <div className="w-full h-full pointer-events-none">
                          {step.component}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="px-8 py-4 bg-wise-background-elevated border-t border-wise-border-neutral">
        <div className="flex items-center justify-between">
          <p className="text-sm text-wise-content-secondary">
            Press <kbd className="px-2 py-1 bg-wise-background-neutral rounded border border-wise-border-neutral font-mono text-xs">Shift + F</kbd> to close
          </p>
          <p className="text-xs text-wise-content-tertiary">
            File path: <span className="font-mono">src/app/prototypes/simplified-flow/</span>
          </p>
        </div>
      </div>
    </div>
  );
}
