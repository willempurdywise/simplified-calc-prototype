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
}

/**
 * Wise-native payment methods
 * Multi-currency container accounts with individual currency balances
 */
export const WISE_PAYMENT_METHODS: PaymentMethodOption[] = [
  // Main account balances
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
    icon: 'barclays'
  },
  {
    id: 'hsbc-gbp',
    paymentMethodName: 'Bank account',
    bankName: 'HSBC',
    truncatedDisplay: 'HSBC',
    type: 'external',
    currencies: ['GBP'],
    icon: 'hsbc'
  },
  {
    id: 'lloyds-gbp',
    paymentMethodName: 'Bank account',
    bankName: 'Lloyds Bank',
    truncatedDisplay: 'Lloyds Bank',
    type: 'external',
    currencies: ['GBP'],
    icon: 'lloyds'
  },
  {
    id: 'natwest-gbp',
    paymentMethodName: 'Bank account',
    bankName: 'NatWest',
    truncatedDisplay: 'NatWest',
    type: 'external',
    currencies: ['GBP'],
    icon: 'natwest'
  },

  // US Banks (USD)
  {
    id: 'bofa-usd',
    paymentMethodName: 'Bank account',
    bankName: 'Bank of America',
    truncatedDisplay: 'Bank of Am..',
    type: 'external',
    currencies: ['USD'],
    icon: 'bofa'
  },
  {
    id: 'chase-usd',
    paymentMethodName: 'Bank account',
    bankName: 'Chase',
    truncatedDisplay: 'Chase',
    type: 'external',
    currencies: ['USD'],
    icon: 'chase'
  },
  {
    id: 'wells-fargo-usd',
    paymentMethodName: 'Bank account',
    bankName: 'Wells Fargo',
    truncatedDisplay: 'Wells Fargo',
    type: 'external',
    currencies: ['USD'],
    icon: 'wellsfargo'
  },

  // EU Banks (EUR)
  {
    id: 'deutsche-bank-eur',
    paymentMethodName: 'Bank account',
    bankName: 'Deutsche Bank',
    truncatedDisplay: 'Deutsche Ba..',
    type: 'external',
    currencies: ['EUR'],
    icon: 'deutsche'
  },
  {
    id: 'bnp-paribas-eur',
    paymentMethodName: 'Bank account',
    bankName: 'BNP Paribas',
    truncatedDisplay: 'BNP Paribas',
    type: 'external',
    currencies: ['EUR'],
    icon: 'bnp'
  },

  // Cards (multi-currency)
  {
    id: 'visa-card',
    paymentMethodName: 'Debit card',
    bankName: 'Visa',
    truncatedDisplay: 'Visa',
    type: 'external',
    currencies: ['GBP', 'EUR', 'USD'],
    icon: 'visa'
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
