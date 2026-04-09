/**
 * Payment Method Auto-Selection Logic
 *
 * This module handles automatic selection of payment methods based on:
 * - Source currency
 * - Transfer amount
 * - Available Wise balance
 */

// Mock Wise balances (hardcoded for prototype)
// These should match the balances in paymentMethodData.ts Main account
export const WISE_BALANCES: Record<string, number> = {
  GBP: 600.00,
  USD: 1000.38,
  EUR: 0,
  AUD: 1200.00,
};

// Payment method configuration by currency and amount range
interface PaymentMethodRange {
  min: number;
  max: number | null;
  methods: string[];
}

type PaymentMethodConfig = Record<string, PaymentMethodRange[]>;

export const PAYMENT_METHOD_CONFIG: PaymentMethodConfig = {
  GBP: [
    { min: 0, max: 1000, methods: ["PISP", "Bank transfer", "Debit card", "Apple Pay / Google Pay", "Credit card"] },
    { min: 1000, max: 20000, methods: ["PISP", "Bank transfer", "Debit card", "Apple Pay / Google Pay", "Credit card"] },
    { min: 20000, max: null, methods: ["PISP", "Bank transfer", "Debit card", "Apple Pay / Google Pay", "Credit card"] }
  ],
  USD: [
    { min: 0, max: 1500, methods: ["Direct debit", "ACH", "Apple Pay / Google Pay", "Debit card", "Bank transfer", "Swift", "Credit card"] },
    { min: 1500, max: 27000, methods: ["Direct debit", "ACH", "Bank transfer", "Swift", "Debit card", "Apple Pay / Google Pay", "Credit card"] },
    { min: 27000, max: null, methods: ["Bank transfer", "Swift", "Direct debit", "ACH", "Debit card", "Apple Pay / Google Pay", "Credit card"] }
  ],
  EUR: [
    { min: 0, max: 1200, methods: ["Bank transfer", "PISP", "Debit card", "Apple Pay / Google Pay", "Credit card", "SOFORT", "IDEAL", "Trustly"] },
    { min: 1200, max: 23000, methods: ["Bank transfer", "PISP", "SOFORT", "Debit card", "Apple Pay / Google Pay", "Credit card", "IDEAL", "Trustly"] },
    { min: 23000, max: null, methods: ["Bank transfer", "PISP", "SOFORT", "Debit card", "Apple Pay / Google Pay", "Credit card", "IDEAL", "Trustly"] }
  ],
  AUD: [
    { min: 0, max: 2000, methods: ["Apple Pay / Google Pay", "Debit card", "PayID", "Bank transfer", "Credit card"] },
    { min: 2000, max: 39000, methods: ["Apple Pay / Google Pay", "PayID", "Bank transfer", "Debit card", "Credit card"] },
    { min: 39000, max: null, methods: ["Apple Pay / Google Pay", "Bank transfer", "PayID", "Debit card", "Credit card"] }
  ]
};

/**
 * Map payment method names from config to actual payment method IDs in the system
 * @param methodName - Generic method name from config (e.g., "Bank transfer", "PISP")
 * @param currency - Currency code
 * @returns Payment method ID that exists in the system, or null
 */
export function mapPaymentMethodToId(methodName: string, currency: string): string | null {
  const mapping: Record<string, Record<string, string>> = {
    'Wise Balance': {
      'GBP': 'wise-main-gbp',
      'USD': 'wise-main-usd',
      'EUR': 'wise-main-eur',
      'AUD': 'wise-main-aud', // Note: might not exist in current system
    },
    'Bank transfer': {
      'GBP': 'barclays-gbp',
      'USD': 'chase-usd',
      'EUR': 'deutsche-bank-eur',
      'AUD': 'barclays-gbp', // Fallback
    },
    'PISP': {
      'GBP': 'barclays-gbp',
      'USD': 'chase-usd',
      'EUR': 'deutsche-bank-eur',
      'AUD': 'barclays-gbp', // Fallback
    },
    'Debit card': {
      'GBP': 'visa-card',
      'USD': 'visa-card',
      'EUR': 'visa-card',
      'AUD': 'visa-card',
    },
    'Apple Pay / Google Pay': {
      'GBP': 'visa-card',
      'USD': 'visa-card',
      'EUR': 'visa-card',
      'AUD': 'visa-card',
    },
    'Credit card': {
      'GBP': 'mastercard-card',
      'USD': 'mastercard-card',
      'EUR': 'mastercard-card',
      'AUD': 'mastercard-card',
    },
    'Direct debit': {
      'USD': 'bofa-usd',
      'GBP': 'barclays-gbp',
      'EUR': 'deutsche-bank-eur',
      'AUD': 'barclays-gbp',
    },
    'ACH': {
      'USD': 'chase-usd',
      'GBP': 'barclays-gbp',
      'EUR': 'deutsche-bank-eur',
      'AUD': 'barclays-gbp',
    },
    'Swift': {
      'GBP': 'hsbc-gbp',
      'USD': 'wells-fargo-usd',
      'EUR': 'bnp-paribas-eur',
      'AUD': 'hsbc-gbp',
    },
    'SOFORT': {
      'EUR': 'deutsche-bank-eur',
      'GBP': 'barclays-gbp',
      'USD': 'chase-usd',
      'AUD': 'barclays-gbp',
    },
    'IDEAL': {
      'EUR': 'bnp-paribas-eur',
      'GBP': 'barclays-gbp',
      'USD': 'chase-usd',
      'AUD': 'barclays-gbp',
    },
    'Trustly': {
      'EUR': 'deutsche-bank-eur',
      'GBP': 'barclays-gbp',
      'USD': 'chase-usd',
      'AUD': 'barclays-gbp',
    },
    'PayID': {
      'AUD': 'barclays-gbp', // Placeholder - need AUD-specific method
      'GBP': 'barclays-gbp',
      'USD': 'chase-usd',
      'EUR': 'deutsche-bank-eur',
    },
  };

  const methodMapping = mapping[methodName];
  if (!methodMapping) {
    return null;
  }

  return methodMapping[currency] || null;
}

/**
 * Get the default payment method ID for a given currency and amount
 * @param currency - The source currency code (e.g., 'GBP', 'USD')
 * @param amount - The transfer amount
 * @returns The default payment method ID that exists in the system, or null if not found
 */
export function getDefaultPaymentMethod(currency: string, amount: number): string | null {
  // Check if user has sufficient Wise balance
  const balance = WISE_BALANCES[currency] || 0;
  if (balance >= amount && amount > 0) {
    return mapPaymentMethodToId("Wise Balance", currency);
  }

  // Get payment method config for this currency
  const currencyConfig = PAYMENT_METHOD_CONFIG[currency];
  if (!currencyConfig) {
    return null;
  }

  // Find the appropriate range for this amount
  const range = currencyConfig.find(r => {
    const meetsMin = amount >= r.min;
    const meetsMax = r.max === null || amount < r.max;
    return meetsMin && meetsMax;
  });

  if (!range || range.methods.length === 0) {
    return null;
  }

  // Return the first (default) method in the list, mapped to actual ID
  return mapPaymentMethodToId(range.methods[0], currency);
}

/**
 * Get all available payment methods for a currency and amount, in priority order
 * @param currency - The source currency code
 * @param amount - The transfer amount
 * @returns Array of payment method names in priority order
 */
export function getAvailablePaymentMethods(currency: string, amount: number): string[] {
  const methods: string[] = [];

  // Check if Wise Balance should be included
  const balance = WISE_BALANCES[currency] || 0;
  if (balance >= amount && amount > 0) {
    methods.push("Wise Balance");
  }

  // Get payment method config for this currency
  const currencyConfig = PAYMENT_METHOD_CONFIG[currency];
  if (!currencyConfig) {
    return methods;
  }

  // Find the appropriate range for this amount
  const range = currencyConfig.find(r => {
    const meetsMin = amount >= r.min;
    const meetsMax = r.max === null || amount < r.max;
    return meetsMin && meetsMax;
  });

  if (range) {
    methods.push(...range.methods);
  }

  return methods;
}

/**
 * Check if a user has sufficient Wise balance for the transfer
 * @param currency - The source currency code
 * @param amount - The transfer amount
 * @returns true if sufficient balance, false otherwise
 */
export function hasSufficientWiseBalance(currency: string, amount: number): boolean {
  const balance = WISE_BALANCES[currency] || 0;
  return balance >= amount && amount > 0;
}
