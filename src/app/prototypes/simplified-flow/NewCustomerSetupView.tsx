'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CurrencySelector } from '../../components/CurrencySelector';
import { CountrySelectorView } from '../../components/CountrySelectorView';
import { getCurrencyForCountry } from '@/app/utils/countryToCurrency';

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

type Step = 'country' | 'currency';

export function NewCustomerSetupView({
  onClose,
  onComplete,
}: NewCustomerSetupViewProps) {
  const [currentStep, setCurrentStep] = useState<Step>('country');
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
    if (currentStep === 'currency') {
      setDirection('backward');
      setCurrentStep('country');
    } else {
      onClose();
    }
  };

  const handleCountrySelect = (country: { code: string; name: string; flag: string }) => {
    console.log('Country selected:', country.code);

    // Automatically map country to its local currency
    const countryCurrency = getCurrencyForCountry(country.code);
    console.log('Auto-mapped currency:', countryCurrency);

    // Store country and currency
    const countryWithCurrency: Country = {
      code: country.code,
      name: country.name,
      flag: country.flag,
      currency: countryCurrency
    };

    setSelectedCountry(countryWithCurrency);
    setSelectedCurrency(countryCurrency);

    // Automatically complete setup with the mapped currency
    console.log('Completing with currency:', countryCurrency, 'and country:', countryWithCurrency);
    onComplete(countryCurrency, countryWithCurrency);
  };

  const handleCountryChange = (country: Country) => {
    console.log('Country changed:', country);
    setSelectedCountry(country);
    // Update currency when country changes
    setSelectedCurrency(country.currency);
  };

  const handleCurrencySelect = (currency: { code: string; name: string; country: string; flag: string }) => {
    console.log('Currency selected:', currency.code);
    setSelectedCurrency(currency.code);

    // Complete the setup
    if (selectedCountry) {
      const countryWithCurrency: Country = {
        ...selectedCountry,
        currency: currency.code
      };
      console.log('Completing with currency:', currency.code, 'and country:', countryWithCurrency);
      onComplete(currency.code, countryWithCurrency);
    }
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
                onClose={onClose}
                animationDirection="up"
                useBackIcon={false}
                disableAnimations={true}
              />
            </motion.div>
          )}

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
                title="Choose a currency"
                onlyPopularTappable={true}
                disableAnimations={true}
                showCountrySelector={false}
                selectedCountry={selectedCountry}
                onCountryChange={handleCountryChange}
                useBackIcon={true}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
