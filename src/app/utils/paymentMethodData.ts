/**
 * Payment Method Data Service
 *
 * Provides payment method options for the simplified-flow prototype.
 * Includes both Wise-native methods (balances, accounts) and external methods
 * (bank accounts, cards, local payment networks).
 *
 * Currency mappings:
 * - UK banks → GBP
 * - US banks → USD
 * - EU banks → EUR
 * - Cards and Wise methods → multi-currency (GBP, EUR, USD)
 *
 * Wise accounts are now structured as container accounts with multiple currency balances:
 * - Main account (USD, GBP, EUR balances)
 * - Savings (GBP balance)
 * - Housemates (GBP balance)
 */

export interface PaymentMethodOption {
  id: string;
  paymentMethodName: string;
  bankName: string;
  truncatedDisplay: string;  // Pre-calculated, max 12 characters
  type: 'wise' | 'external';
  currencies: string[];       // e.g., ['GBP', 'EUR', 'USD']
  icon?: string;             // Optional: identifier for icon/logo
  accountName?: string;      // Container account name (e.g., 'Main account', 'Savings')
  balance?: string;          // Balance amount with currency
  fee?: string;              // Fee estimate (e.g., '2.50 GBP') - single currency
  fees?: Record<string, string>; // Fees by currency (e.g., { GBP: '4.50 GBP', EUR: '5.00 EUR', USD: '5.50 USD' })
  deliveryEstimate?: string; // Delivery estimate (e.g., 'in 2 hours')
  saved?: boolean;           // Whether this is a saved payment method (specific account/card)
  accountEnding?: string;    // Last 4 digits for saved cards/accounts
}

/**
 * Wise-native payment methods
 * Multi-currency container accounts with individual currency balances
 */
export const WISE_PAYMENT_METHODS: PaymentMethodOption[] = [
  // Main account balances
  {
    id: 'wise-main-gbp',
    paymentMethodName: 'Main account',
    bankName: 'GBP',
    truncatedDisplay: 'Wise Main',
    type: 'wise',
    currencies: ['GBP'],
    icon: 'wise',
    accountName: 'Main account',
    balance: '600.00 GBP'
  },
  {
    id: 'wise-main-usd',
    paymentMethodName: 'Main account',
    bankName: 'USD',
    truncatedDisplay: 'Wise Main',
    type: 'wise',
    currencies: ['USD'],
    icon: 'wise',
    accountName: 'Main account',
    balance: '1,000.38 USD'
  },
  {
    id: 'wise-main-eur',
    paymentMethodName: 'Main account',
    bankName: 'EUR',
    truncatedDisplay: 'Wise Main',
    type: 'wise',
    currencies: ['EUR'],
    icon: 'wise',
    accountName: 'Main account',
    balance: '0.00 EUR'
  },

  // Savings account - multiple currencies
  {
    id: 'wise-savings-gbp',
    paymentMethodName: 'Savings',
    bankName: 'GBP',
    truncatedDisplay: 'Wise Savings',
    type: 'wise',
    currencies: ['GBP'],
    icon: 'wise',
    accountName: 'Savings',
    balance: '10,000.00 GBP'
  },
  {
    id: 'wise-savings-usd',
    paymentMethodName: 'Savings',
    bankName: 'USD',
    truncatedDisplay: 'Wise Savings',
    type: 'wise',
    currencies: ['USD'],
    icon: 'wise',
    accountName: 'Savings',
    balance: '2,500.00 USD'
  },
  {
    id: 'wise-savings-eur',
    paymentMethodName: 'Savings',
    bankName: 'EUR',
    truncatedDisplay: 'Wise Savings',
    type: 'wise',
    currencies: ['EUR'],
    icon: 'wise',
    accountName: 'Savings',
    balance: '500.00 EUR'
  },

  // Housemates account - multiple currencies
  {
    id: 'wise-housemates-gbp',
    paymentMethodName: 'Housemates',
    bankName: 'GBP',
    truncatedDisplay: 'Wise Housema..',
    type: 'wise',
    currencies: ['GBP'],
    icon: 'wise',
    accountName: 'Housemates',
    balance: '100.00 GBP'
  },
  {
    id: 'wise-housemates-usd',
    paymentMethodName: 'Housemates',
    bankName: 'USD',
    truncatedDisplay: 'Wise Housema..',
    type: 'wise',
    currencies: ['USD'],
    icon: 'wise',
    accountName: 'Housemates',
    balance: '50.00 USD'
  },
];

/**
 * External payment methods
 * Bank accounts, cards, and local payment networks
 */
export const EXTERNAL_PAYMENT_METHODS: PaymentMethodOption[] = [
  // UK Banks (GBP)
  {
    id: 'barclays-gbp',
    paymentMethodName: 'Bank account',
    bankName: 'Barclays',
    truncatedDisplay: 'Barclays',
    type: 'external',
    currencies: ['GBP'],
    icon: 'barclays',
    fee: '2.50 GBP',
    deliveryEstimate: 'in 2 hours',
    saved: true,
    accountEnding: '1234'
  },

  // US Banks (USD)
  {
    id: 'bofa-usd',
    paymentMethodName: 'Bank account',
    bankName: 'Bank of America',
    truncatedDisplay: 'Bank of Am..',
    type: 'external',
    currencies: ['USD'],
    icon: 'bankofamerica',
    fee: '3.25 USD',
    deliveryEstimate: 'by tomorrow',
    saved: true,
    accountEnding: '7890'
  },
  {
    id: 'chase-usd',
    paymentMethodName: 'Bank account',
    bankName: 'Chase',
    truncatedDisplay: 'Chase',
    type: 'external',
    currencies: ['USD'],
    icon: 'chase-bank',
    fee: '3.25 USD',
    deliveryEstimate: 'by tomorrow',
    saved: true,
    accountEnding: '2345'
  },
  {
    id: 'wells-fargo-usd',
    paymentMethodName: 'Bank account',
    bankName: 'Wells Fargo',
    truncatedDisplay: 'Wells Fargo',
    type: 'external',
    currencies: ['USD'],
    icon: 'wellsfargo',
    fee: '3.25 USD',
    deliveryEstimate: 'by tomorrow',
    saved: true,
    accountEnding: '6789'
  },

  // EU Banks (EUR)
  {
    id: 'deutsche-bank-eur',
    paymentMethodName: 'Bank account',
    bankName: 'Deutsche Bank',
    truncatedDisplay: 'Deutsche Ba..',
    type: 'external',
    currencies: ['EUR'],
    icon: 'deutsche-bank',
    fee: '2.80 EUR',
    deliveryEstimate: 'in 3 hours',
    saved: true,
    accountEnding: '0123'
  },
  {
    id: 'bnp-paribas-eur',
    paymentMethodName: 'Bank account',
    bankName: 'BNP Paribas',
    truncatedDisplay: 'BNP Paribas',
    type: 'external',
    currencies: ['EUR'],
    icon: 'bnp_paribas_logo',
    fee: '2.80 EUR',
    deliveryEstimate: 'in 3 hours',
    saved: true,
    accountEnding: '4567'
  },

  // Cards (multi-currency) - Available options
  {
    id: 'debit-card',
    paymentMethodName: 'Debit card',
    bankName: 'Debit card',
    truncatedDisplay: 'Debit card',
    type: 'external',
    currencies: ['GBP', 'EUR', 'USD'],
    icon: 'visa',
    fees: {
      GBP: '4.50 GBP',
      EUR: '5.00 EUR',
      USD: '5.50 USD'
    },
    deliveryEstimate: 'instantly',
    saved: false
  },
  {
    id: 'credit-card',
    paymentMethodName: 'Credit card',
    bankName: 'Credit card',
    truncatedDisplay: 'Credit card',
    type: 'external',
    currencies: ['GBP', 'EUR', 'USD'],
    icon: 'mastercard',
    fees: {
      GBP: '5.00 GBP',
      EUR: '5.50 EUR',
      USD: '6.00 USD'
    },
    deliveryEstimate: 'instantly',
    saved: false
  },
  {
    id: 'apple-pay',
    paymentMethodName: 'Apple Pay',
    bankName: 'Apple Pay',
    truncatedDisplay: 'Apple Pay',
    type: 'external',
    currencies: ['GBP', 'EUR', 'USD'],
    icon: 'apple',
    fees: {
      GBP: '4.50 GBP',
      EUR: '5.00 EUR',
      USD: '5.50 USD'
    },
    deliveryEstimate: 'instantly',
    saved: false
  },
  {
    id: 'mastercard-card',
    paymentMethodName: 'Debit card',
    bankName: 'Mastercard',
    truncatedDisplay: 'Mastercard',
    type: 'external',
    currencies: ['GBP', 'EUR', 'USD'],
    icon: 'mastercard'
  },

  // Australian payment methods (AUD)
  {
    id: 'aud-bank-transfer',
    paymentMethodName: 'Bank transfer',
    bankName: 'Bank transfer',
    truncatedDisplay: 'Bank transfer',
    type: 'external',
    currencies: ['AUD'],
    icon: 'building2',
    fees: {
      AUD: '3.50 AUD',
    },
    deliveryEstimate: 'Arrives in 1-3 days',
  },
  {
    id: 'aud-debit-card',
    paymentMethodName: 'Debit card',
    bankName: 'Debit card',
    truncatedDisplay: 'Debit card',
    type: 'external',
    currencies: ['AUD'],
    icon: 'visa',
    fees: {
      AUD: '5.50 AUD',
    },
    deliveryEstimate: 'Arrives in 1-2 hours',
  },
  {
    id: 'aud-apple-pay',
    paymentMethodName: 'Apple Pay',
    bankName: 'Apple Pay',
    truncatedDisplay: 'Apple Pay',
    type: 'external',
    currencies: ['AUD'],
    icon: 'apple',
    fees: {
      AUD: '5.50 AUD',
    },
    deliveryEstimate: 'Arrives in 1-2 hours',
  },
  {
    id: 'aud-payid',
    paymentMethodName: 'PayID',
    bankName: 'PayID',
    truncatedDisplay: 'PayID',
    type: 'external',
    currencies: ['AUD'],
    icon: 'building2',
    fees: {
      AUD: '3.00 AUD',
    },
    deliveryEstimate: 'Arrives by tomorrow',
  },
  {
    id: 'aud-credit-card',
    paymentMethodName: 'Credit card',
    bankName: 'Credit card',
    truncatedDisplay: 'Credit card',
    type: 'external',
    currencies: ['AUD'],
    icon: 'mastercard',
    fees: {
      AUD: '6.00 AUD',
    },
    deliveryEstimate: 'Arrives in 1-2 hours',
  },
];

/**
 * Get all payment methods (both Wise and external)
 */
export function getAllPaymentMethods(): PaymentMethodOption[] {
  return [...WISE_PAYMENT_METHODS, ...EXTERNAL_PAYMENT_METHODS];
}

/**
 * Get payment methods filtered by currency
 * @param currency - Currency code (e.g., 'GBP', 'USD', 'EUR')
 * @param type - Optional filter by type ('wise' or 'external')
 */
export function getPaymentMethodsForCurrency(
  currency: string,
  type?: 'wise' | 'external'
): PaymentMethodOption[] {
  let methods = getAllPaymentMethods();

  // Filter by currency
  methods = methods.filter(method => method.currencies.includes(currency));

  // Filter by type if specified
  if (type) {
    methods = methods.filter(method => method.type === type);
  }

  return methods;
}

/**
 * Get a specific payment method by ID
 * @param id - Payment method ID
 */
export function getPaymentMethodById(id: string): PaymentMethodOption | undefined {
  return getAllPaymentMethods().find(method => method.id === id);
}

/**
 * Get the first available payment method for a currency
 * Prefers Wise methods, then falls back to external methods
 * @param currency - Currency code
 */
export function getDefaultPaymentMethodForCurrency(currency: string): PaymentMethodOption | null {
  const wiseMethods = getPaymentMethodsForCurrency(currency, 'wise');
  if (wiseMethods.length > 0) {
    return wiseMethods[0];
  }

  const externalMethods = getPaymentMethodsForCurrency(currency, 'external');
  if (externalMethods.length > 0) {
    return externalMethods[0];
  }

  return null;
}

/**
 * Get the best (cheapest) payment method for a recipient currency
 * Prioritizes same-currency Wise accounts first (cheapest - domestic transfer)
 * Falls back to other Wise methods, then external methods
 * @param recipientCurrency - Currency the recipient will receive
 */
export function getBestPaymentMethodForRecipient(recipientCurrency: string): PaymentMethodOption | null {
  // First, try to find a Wise account with the same currency (cheapest option - domestic transfer)
  const sameCurrencyWise = getPaymentMethodsForCurrency(recipientCurrency, 'wise');
  if (sameCurrencyWise.length > 0) {
    return sameCurrencyWise[0];
  }

  // If no same-currency Wise account, fall back to any Wise account (still cheaper than external)
  const allWiseMethods = getAllPaymentMethods().filter(m => m.type === 'wise');
  if (allWiseMethods.length > 0) {
    return allWiseMethods[0];
  }

  // Finally, fall back to external methods
  const externalMethods = getAllPaymentMethods().filter(m => m.type === 'external');
  if (externalMethods.length > 0) {
    return externalMethods[0];
  }

  return null;
}
