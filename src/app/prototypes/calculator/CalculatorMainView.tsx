import React from 'react';
import { motion } from 'motion/react';
import { ChevronRight, Zap, ReceiptText, Landmark, CreditCard, ArrowLeft } from 'lucide-react';
import Image from 'next/image';
import SendReceiveInput from '../../components/SendReceiveInput';
import Footer from '../../components/Footer';
import Button from '../../components/Button';
import AlertBanner from '../../components/AlertBanner';
import AlertMessage from '../../components/AlertMessage';
import { formatExchangeRate, Currency, formatCurrencyAmount } from '../../utils/currencyService';
import { PaymentMethod } from '../../utils/feeService';
import { ErrorState } from '../../utils/errorService';
import { LoadingSkeleton } from './LoadingSkeleton';

interface FeeDisplayData {
  feeText: string;
  totalText: string;
  wiseFeeText: string;
  paymentFeeText: string;
  feePercentageText: string;
}

interface CalculatorMainViewProps {
  fromAmount: string;
  toAmount: string;
  fromCurrency: Currency;
  toCurrency: Currency;
  selectedPaymentMethod: PaymentMethod | null;
  feeDisplay: FeeDisplayData;
  amount: number;
  isLoading: boolean;
  focusedInput: 'from' | 'to' | null;
  hasBeenFocused: boolean;
  isVeryLargeAmount: boolean;
  errorState: ErrorState;
  discountAmount: number;
  hasDiscount: boolean;
  onFromAmountChange: (value: string) => void;
  onToAmountChange: (value: string) => void;
  onFromCurrencyChange: (code: string) => void;
  onToCurrencyChange: (code: string) => void;
  onFromFocus: () => void;
  onFromBlur: () => void;
  onToFocus: () => void;
  onToBlur: () => void;
  onShowPaymentMethods: () => void;
  onContinue: () => void;
  onShowOverlay: () => void;
  onBack?: () => void;
  animationDirection: 'left' | 'right';
  isExiting?: boolean;
}

const ApplePayIcon = React.memo(function ApplePayIcon() {
  return (
    <Image 
      src="/apple-pay.svg" 
      alt="Apple Pay" 
      width={20} 
      height={20} 
      className="object-contain"
    />
  );
});

const WiseIcon = React.memo(function WiseIcon() {
  return (
    <Image 
      src="/wise.svg" 
      alt="Wise" 
      width={20} 
      height={20} 
      className="object-contain"
    />
  );
});

const getIcon = (iconName: string) => {
  switch (iconName) {
    case 'Landmark': return Landmark;
    case 'Zap': return Zap;
    case 'CreditCard': return CreditCard;
    case 'ReceiptText': return ReceiptText;
    case 'ApplePay': return ApplePayIcon;
    case 'Wise': return WiseIcon;
    default: return Landmark;
  }
};

const saveCalculatorData = (fromAmount: string, toAmount: string, fromCurrency: Currency, toCurrency: Currency) => {
  if (typeof window !== 'undefined') {
    const exchangeRateText = formatExchangeRate(fromCurrency.code, toCurrency.code);
    const exchangeRate = parseFloat(exchangeRateText.split(' = ')[1]);
    
    const calculatorData = {
      fromAmount,
      toAmount,
      fromCurrency: fromCurrency.code,
      toCurrency: toCurrency.code,
      exchangeRate
    };
    
    try {
      window.sessionStorage.setItem('calculatorData', JSON.stringify(calculatorData));
    } catch (e) {
      console.warn('Could not save calculator data:', e);
    }
  }
};

export const CalculatorMainView = React.memo<CalculatorMainViewProps>(function CalculatorMainView({ 
  fromAmount,
  toAmount,
  fromCurrency,
  toCurrency,
  selectedPaymentMethod,
  feeDisplay,
  amount,
  isLoading,
  focusedInput,
  hasBeenFocused,
  isVeryLargeAmount,
  errorState,
  discountAmount,
  hasDiscount,
  onFromAmountChange,
  onToAmountChange,
  onFromCurrencyChange,
  onToCurrencyChange,
  onFromFocus,
  onFromBlur,
  onToFocus,
  onToBlur,
  onShowPaymentMethods,
  onContinue,
  onShowOverlay,
  onBack,
  animationDirection,
  isExiting = false
}) {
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
    return animationDirection === 'right' ? 'exitRight' : 'exitLeft';
  };

  const getOpacity = (inputType: 'from' | 'to') => {
    if (!isLoading) return 1;
    if (focusedInput === inputType) return 1;
    return 0.4;
  };

  const shouldShowCalculatorDetails = amount > 0 && !errorState.hideCalculatorDetails;
  const shouldShowAlertCalculatorDetails = amount > 0 && errorState.showAlert && (errorState.type === 'tier2_overlay' || errorState.type === 'usd_market_hours');
  const isContinueDisabled = amount <= 0 || isLoading || 
    errorState.type === 'brazil_malaysia_limit' || 
    errorState.type === 'tier2_overlay' || 
    errorState.type === 'usd_market_hours';

  const getAlertDescription = () => {
    if (errorState.type === 'usd_market_hours' && errorState.randomizedTime) {
      return errorState.alertConfig?.description;
    }
    
    return errorState.alertConfig?.description;
  };

  const formatDiscountAmount = (amount: number, currency: string): React.ReactNode => {
    const formattedAmount = formatCurrencyAmount(amount, currency, { includeCode: false });
    return (
      <>
        <span className="font-semibold">{formattedAmount} {currency}</span> volume discount
      </>
    );
  };

  const handleContinue = () => {
    saveCalculatorData(fromAmount, toAmount, fromCurrency, toCurrency);
    onContinue();
  };

  return (
    <motion.div 
      key="calculator-main"
      className="h-full bg-wise-background-screen flex flex-col pb-20"
      variants={slideVariants}
      initial={getInitialVariant()}
      animate="visible"
      exit={getExitVariant()}
    >
      <div className="px-4 py-4 flex justify-between items-center">
        {onBack && (
          <Button
            variant="neutral-grey"
            size="large"
            iconOnly
            onClick={onBack}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        )}
        
        <div className={`flex items-center gap-2 bg-wise-background-neutral px-4 py-2 rounded-full ${!onBack ? 'ml-auto' : ''}`}>
          {isLoading ? (
            <LoadingSkeleton width="120px" height="36px" className="rounded-full" />
          ) : (
            <>
              <span className="text-sm font-medium text-wise-content-primary">
                {formatExchangeRate(fromCurrency.code, toCurrency.code)}
              </span>
              <ChevronRight className="h-4 w-4 text-wise-content-tertiary" />
            </>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="space-y-8">
          <motion.div
            animate={{ opacity: getOpacity('from') }}
            transition={{ duration: 0.3 }}
          >
            <SendReceiveInput
              label="You send"
              value={fromAmount}
              onChange={onFromAmountChange}
              currencyValue={fromCurrency.code}
              onCurrencyChange={onFromCurrencyChange}
              onFocus={onFromFocus}
              onBlur={onFromBlur}
              hasBeenFocused={hasBeenFocused}
            />
          </motion.div>


          <motion.div
            animate={{ opacity: getOpacity('to') }}
            transition={{ duration: 0.3 }}
          >
            <SendReceiveInput
              label="Recipient gets"
              value={toAmount}
              onChange={onToAmountChange}
              currencyValue={toCurrency.code}
              onCurrencyChange={onToCurrencyChange}
              onFocus={onToFocus}
              onBlur={onToBlur}
              hasBeenFocused={hasBeenFocused}
            />
          </motion.div>

          {errorState.showMessage && errorState.messageConfig && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
            >
              <AlertMessage
                variant={errorState.messageConfig.variant}
                message={errorState.messageConfig.message}
              />
            </motion.div>
          )}

          {errorState.showAlert && errorState.alertConfig && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
            >
              <AlertBanner
                variant={errorState.alertConfig.variant}
                title={errorState.alertConfig.title}
                description={getAlertDescription()}
                action={{
                  ...errorState.alertConfig.action!,
                  onClick: onShowOverlay
                }}
              />
            </motion.div>
          )}

          {shouldShowCalculatorDetails && (
            <div className="pt-6 border-t border-wise-border-neutral">
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                {isLoading ? (
                  <>
                    <div className="flex items-center gap-3">
                      <LoadingSkeleton width="40px" height="40px" className="rounded-full" />
                      <div className="space-y-2">
                        <LoadingSkeleton width="80px" height="12px" />
                        <LoadingSkeleton width="120px" height="16px" />
                      </div>
                    </div>
                    <LoadingSkeleton width="60px" height="32px" className="rounded-full" />
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-wise-background-neutral rounded-full flex items-center justify-center">
                        {selectedPaymentMethod && (() => {
                          const IconComponent = getIcon(selectedPaymentMethod.icon);
                          return <IconComponent className="h-5 w-5 text-wise-content-secondary" />;
                        })()}
                      </div>
                      <div>
                        <p className="text-sm text-wise-content-tertiary">Paying with</p>
                        <p className="font-semibold text-wise-content-primary">
                          {selectedPaymentMethod?.name || 'Select method'}
                        </p>
                      </div>
                    </div>
                    {!isVeryLargeAmount && (
                      <Button 
                        variant="neutral" 
                        size="small"
                        onClick={onShowPaymentMethods}
                      >
                        Change
                      </Button>
                    )}
                  </>
                )}
              </div>

              <div className="flex items-center justify-between">
                {isLoading ? (
                  <>
                    <div className="flex items-center gap-3">
                      <LoadingSkeleton width="40px" height="40px" className="rounded-full" />
                      <div className="space-y-2">
                        <LoadingSkeleton width="50px" height="12px" />
                        <LoadingSkeleton width="100px" height="16px" />
                      </div>
                    </div>
                    <LoadingSkeleton width="70px" height="32px" className="rounded-full" />
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-wise-background-neutral rounded-full flex items-center justify-center">
                        <Zap className="h-5 w-5 text-wise-content-secondary" />
                      </div>
                      <div>
                        <p className="text-sm text-wise-content-tertiary">Arrives</p>
                        <p className="font-semibold text-wise-content-primary">
                          {selectedPaymentMethod?.arrivalTime || 'Select payment method'}
                        </p>
                      </div>
                    </div>
                    {!isVeryLargeAmount && (
                      <Button 
                        variant="neutral" 
                        size="small"
                        onClick={() => {}}
                      >
                        Schedule
                      </Button>
                    )}
                  </>
                )}
              </div>

              <div className="flex items-center justify-between">
                {isLoading ? (
                  <>
                    <div className="flex items-center gap-3">
                      <LoadingSkeleton width="40px" height="40px" className="rounded-full" />
                      <div className="space-y-2">
                        <LoadingSkeleton width="90px" height="12px" />
                        <LoadingSkeleton width="60px" height="16px" />
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <LoadingSkeleton width="80px" height="16px" />
                      <LoadingSkeleton width="16px" height="16px" />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-wise-background-neutral rounded-full flex items-center justify-center">
                        <ReceiptText className="h-5 w-5 text-wise-content-secondary" />
                      </div>
                      <div>
                        <p className="text-sm text-wise-content-tertiary">Total fees ({feeDisplay.feePercentageText})</p>
                        <p className="font-semibold text-wise-content-primary">{feeDisplay.feeText}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-semibold text-wise-content-primary">
                        {feeDisplay.totalText}
                      </span>
                      <ChevronRight className="h-4 w-4 text-wise-content-tertiary" />
                    </div>
                  </>
                )}
              </div>
              </div>

              {hasDiscount && discountAmount > 0 && !isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                  className="w-fit ml-12 mt-4"
                >
                  <AlertMessage
                    variant="promotion"
                    message={formatDiscountAmount(discountAmount, fromCurrency.code)}
                  />
                </motion.div>
              )}
            </div>
          )}

          {shouldShowAlertCalculatorDetails && (
            <div className="pt-6 border-t border-wise-border-neutral">
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  {isLoading ? (
                    <>
                      <div className="flex items-center gap-3">
                        <LoadingSkeleton width="40px" height="40px" className="rounded-full" />
                        <div className="space-y-2">
                          <LoadingSkeleton width="90px" height="12px" />
                          <LoadingSkeleton width="60px" height="16px" />
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <LoadingSkeleton width="80px" height="16px" />
                        <LoadingSkeleton width="16px" height="16px" />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-wise-background-neutral rounded-full flex items-center justify-center">
                          <ReceiptText className="h-5 w-5 text-wise-content-secondary" />
                        </div>
                        <div>
                          <p className="text-sm text-wise-content-tertiary">Total fees ({feeDisplay.feePercentageText})</p>
                          <p className="font-semibold text-wise-content-primary">{feeDisplay.feeText}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="font-semibold text-wise-content-primary">
                          {feeDisplay.totalText}
                        </span>
                        <ChevronRight className="h-4 w-4 text-wise-content-tertiary" />
                      </div>
                    </>
                  )}
                </div>
              </div>

              {hasDiscount && discountAmount > 0 && !isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                  className="w-fit ml-12 mt-4"
                >
                  <AlertMessage
                    variant="promotion"
                    message={formatDiscountAmount(discountAmount, fromCurrency.code)}
                  />
                </motion.div>
              )}
            </div>
          )}

        </div>
      </div>

      <Footer
        buttons={[
          {
            id: 'continue',
            variant: 'primary',
            size: 'large',
            children: 'Continue',
            onClick: handleContinue,
            disabled: isContinueDisabled
          }
        ]}
        layout="single"
      />
    </motion.div>
  );
});