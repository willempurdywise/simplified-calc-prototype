"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence } from "motion/react";
import { useCalculatorLogic } from "./useCalculatorLogic";
import { CalculatorMainView } from "./CalculatorMainView";
import { PaymentMethodsView } from "./PaymentMethodsView";
import { CurrencyPickerView } from "./CurrencyPickerView";
import { OverlayView } from "../../components/OverlayView";
import { navigationService } from "../../utils/navigationService";
import { PaymentMethod } from "../../utils/feeService";

function CalculatorContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const view = searchParams.get('view');
  const showPaymentMethods = view === 'payment-methods';
  
  const [animationDirection, setAnimationDirection] = useState<'left' | 'right'>('right');
  const [isExiting, setIsExiting] = useState(false);

  const {
    calculatorState,
    setCalculatorState,
    amount,
    isVeryLargeAmount,
    feeCalculation,
    feeDisplay,
    discountAmount,
    hasDiscount,
    handleFromAmountChange,
    handleToAmountChange,
    handleFromFocus,
    handleFromBlur,
    handleToFocus,
    handleToBlur,
    handleFromCurrencyChange,
    handleToCurrencyChange,
    handleCurrencySelect,
    handlePaymentMethodSelect,
    handleCloseOverlay,
    handleShowOverlay
  } = useCalculatorLogic();

  useEffect(() => {
    const currentPath = showPaymentMethods ? '/prototypes/calculator/payment-methods' : '/prototypes/calculator';
    navigationService.pushRoute(currentPath);
  }, [showPaymentMethods]);

  const handleShowPaymentMethods = () => {
    setAnimationDirection('right');
    setIsExiting(false);
    router.push('/prototypes/calculator?view=payment-methods');
  };

  const handleBackFromPaymentMethods = () => {
    setAnimationDirection('left');
    setIsExiting(true);
    
    setTimeout(() => {
      router.push('/prototypes/calculator');
      setIsExiting(false);
    }, 50);
  };

  const handleBack = () => {
    navigationService.navigateBack(router);
  };

  const handleContinue = () => {
    navigationService.navigate(router, '/prototypes/reason');
  };

  const handlePaymentMethodSelectWithNav = (method: PaymentMethod) => {
    handlePaymentMethodSelect(method);
    
    setAnimationDirection('left');
    setIsExiting(true);
    
    setTimeout(() => {
      router.push('/prototypes/calculator');
      setIsExiting(false);
    }, 50);
  };

  return (
    <>
      <div className="h-full relative overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          {showPaymentMethods ? (
            <PaymentMethodsView
              key="payment-methods"
              feeCalculation={feeCalculation}
              fromAmount={calculatorState.fromAmount}
              fromCurrency={calculatorState.fromCurrency}
              selectedPaymentMethod={calculatorState.selectedPaymentMethod}
              onPaymentMethodSelect={handlePaymentMethodSelectWithNav}
              onBack={handleBackFromPaymentMethods}
              animationDirection={animationDirection}
              isExiting={isExiting}
            />
          ) : (
            <CalculatorMainView
              key="calculator-main"
              fromAmount={calculatorState.fromAmount}
              toAmount={calculatorState.toAmount}
              fromCurrency={calculatorState.fromCurrency}
              toCurrency={calculatorState.toCurrency}
              selectedPaymentMethod={calculatorState.selectedPaymentMethod}
              feeDisplay={feeDisplay}
              amount={amount}
              isLoading={calculatorState.isLoading}
              focusedInput={calculatorState.focusedInput}
              hasBeenFocused={calculatorState.hasBeenFocused}
              isVeryLargeAmount={isVeryLargeAmount}
              errorState={calculatorState.errorState}
              discountAmount={discountAmount}
              hasDiscount={hasDiscount}
              onFromAmountChange={handleFromAmountChange}
              onToAmountChange={handleToAmountChange}
              onFromCurrencyChange={handleFromCurrencyChange}
              onToCurrencyChange={handleToCurrencyChange}
              onFromFocus={handleFromFocus}
              onFromBlur={handleFromBlur}
              onToFocus={handleToFocus}
              onToBlur={handleToBlur}
              onShowPaymentMethods={handleShowPaymentMethods}
              onContinue={handleContinue}
              onShowOverlay={handleShowOverlay}
              onBack={handleBack}
              animationDirection={animationDirection}
              isExiting={isExiting}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {calculatorState.showCurrencyPicker && (
            <CurrencyPickerView
              pickerType={calculatorState.showCurrencyPicker}
              onCurrencySelect={handleCurrencySelect}
              onClose={() => setCalculatorState(prev => ({ ...prev, showCurrencyPicker: null }))}
            />
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {calculatorState.showOverlay && calculatorState.overlayConfig && (
          <OverlayView
            variant={calculatorState.overlayConfig.variant}
            title={calculatorState.overlayConfig.title}
            description={calculatorState.overlayConfig.description}
            illustration={calculatorState.overlayConfig.illustration}
            onClose={handleCloseOverlay}
          />
        )}
      </AnimatePresence>
    </>
  );
}

export default function CalculatorPrototype() {
  return <CalculatorContent />;
}