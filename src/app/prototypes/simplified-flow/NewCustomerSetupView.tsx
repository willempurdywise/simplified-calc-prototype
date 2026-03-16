'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CurrencySelector } from '../../components/CurrencySelector';
import { CountrySelectorView } from '../../components/CountrySelectorView';

interface Country {
  code: string;
  name: string;
  flag: string;
  currency: string;
}

interface NewCustomerSetupViewProps {
  onClose: () => void;
  onComplete: (currency: string, country: Country) => void;
}

type Step = 'currency' | 'country';

export function NewCustomerSetupView({
  onClose,
  onComplete,
}: NewCustomerSetupViewProps) {
  const [currentStep, setCurrentStep] = useState<Step>('currency');
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  const [selectedCurrency, setSelectedCurrency] = useState<string>('');
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);

  const springTransition = {
    type: "spring" as const,
    stiffness: 400,
    damping: 40,
    mass: 0.8
  };

  const containerVariants = {
    hidden: {
      y: "100%",
      transition: springTransition
    },
    visible: {
      y: 0,
      transition: springTransition
    },
    exit: {
      y: "100%",
      transition: springTransition
    }
  };

  const stepVariants = {
    enter: (direction: 'forward' | 'backward') => ({
      x: direction === 'forward' ? "100%" : "-100%",
      transition: springTransition
    }),
    center: {
      x: 0,
      transition: springTransition
    },
    exit: (direction: 'forward' | 'backward') => ({
      x: direction === 'forward' ? "-100%" : "100%",
      transition: springTransition
    })
  };

  const handleBack = () => {
    if (currentStep === 'country') {
      setDirection('backward');
      setCurrentStep('currency');
    } else {
      onClose();
    }
  };

  const handleCurrencySelect = (currency: { code: string; name: string; country: string; flag: string }) => {
    console.log('Currency selected:', currency.code);
    setSelectedCurrency(currency.code);
    setDirection('forward');
    setCurrentStep('country');
  };

  const handleCountryChange = (country: Country) => {
    console.log('Country changed:', country);
    setSelectedCountry(country);
    // Update currency when country changes
    setSelectedCurrency(country.currency);
  };

  const handleCountrySelect = (country: { code: string; name: string; flag: string }) => {
    console.log('Country selected:', country.code, 'Currency to pass:', selectedCurrency);

    // Map country to currency
    const countryCurrencyMap: { [key: string]: string } = {
      'GB': 'GBP',
      'US': 'USD',
      'FR': 'EUR',
      'DE': 'EUR',
    };

    const countryCurrency = countryCurrencyMap[country.code] || selectedCurrency;

    // Convert to Country type with currency
    const countryWithCurrency: Country = {
      code: country.code,
      name: country.name,
      flag: country.flag,
      currency: countryCurrency
    };

    console.log('Completing with country:', countryWithCurrency);
    onComplete(countryCurrency, countryWithCurrency);
  };

  return (
    <motion.div
      className="absolute left-0 right-0 bottom-0 bg-wise-background-screen flex flex-col z-50"
      style={{ top: '44px', borderTopLeftRadius: '2.5rem', borderTopRightRadius: '2.5rem', zIndex: 100 }}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      {/* Step content container with overflow hidden for horizontal sliding */}
      <div className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          {currentStep === 'currency' && (
            <motion.div
              key="currency-step"
              custom={direction}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="absolute inset-0"
            >
              <CurrencySelector
                onCurrencySelect={handleCurrencySelect}
                onClose={handleBack}
                animationDirection="up"
                title="What's your recipient's currency?"
                onlyPopularTappable={true}
                disableAnimations={true}
              />
            </motion.div>
          )}

          {currentStep === 'country' && (
            <motion.div
              key="country-step"
              custom={direction}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="absolute inset-0"
            >
              <CountrySelectorView
                onCountrySelect={handleCountrySelect}
                onClose={handleBack}
                animationDirection="up"
                useBackIcon={true}
                disableAnimations={true}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
