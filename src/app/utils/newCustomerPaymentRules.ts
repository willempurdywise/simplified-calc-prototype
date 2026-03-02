/**
 * New Customer Payment Method Rules
 *
 * Simplified payment method selection for new customers based on amount ranges.
 * Uses generic payment methods with predefined fees and delivery times.
 */

export interface PaymentMethodRule {
  currency: string;
  amountMin: number;
  amountMax: number | null; // null means no upper limit
  paymentMethod: string;
  feePercent: number;
  deliveryTime: string;
}

export interface NewCustomerPaymentMethod {
  id: string;
  name: string; // Display name (e.g., "Debit card", "Bank transfer")
  feePercent: number;
  deliveryTime: string;
  priority: number; // Lower number = higher priority for auto-selection
}

// Payment method rules from CSV
export const PAYMENT_METHOD_RULES: PaymentMethodRule[] = [
  // GBP
  { currency: 'GBP', amountMin: 0, amountMax: 499.99, paymentMethod: 'debit_card', feePercent: 3, deliveryTime: 'instant' },
  { currency: 'GBP', amountMin: 0, amountMax: 499.99, paymentMethod: 'credit_card', feePercent: 3, deliveryTime: 'instant' },
  { currency: 'GBP', amountMin: 500, amountMax: 2499.99, paymentMethod: 'bank_transfer', feePercent: 1, deliveryTime: 'instant' },
  { currency: 'GBP', amountMin: 2500, amountMax: null, paymentMethod: 'wire', feePercent: 4, deliveryTime: '3 days' },

  // USD
  { currency: 'USD', amountMin: 0, amountMax: 499.99, paymentMethod: 'debit_card', feePercent: 3, deliveryTime: 'instant' },
  { currency: 'USD', amountMin: 0, amountMax: 499.99, paymentMethod: 'credit_card', feePercent: 3, deliveryTime: 'instant' },
  { currency: 'USD', amountMin: 500, amountMax: 2499.99, paymentMethod: 'bank_transfer', feePercent: 1, deliveryTime: 'instant' },
  { currency: 'USD', amountMin: 2500, amountMax: null, paymentMethod: 'wire', feePercent: 4, deliveryTime: '3 days' },

  // EUR
  { currency: 'EUR', amountMin: 0, amountMax: 499.99, paymentMethod: 'debit_card', feePercent: 3, deliveryTime: 'instant' },
  { currency: 'EUR', amountMin: 0, amountMax: 499.99, paymentMethod: 'credit_card', feePercent: 3, deliveryTime: 'instant' },
  { currency: 'EUR', amountMin: 500, amountMax: 2499.99, paymentMethod: 'bank_transfer', feePercent: 1, deliveryTime: 'instant' },
  { currency: 'EUR', amountMin: 2500, amountMax: null, paymentMethod: 'wire', feePercent: 4, deliveryTime: '3 days' },
];

// Payment method display names and metadata
export const PAYMENT_METHOD_METADATA: Record<string, { name: string; priority: number }> = {
  'debit_card': { name: 'Debit card', priority: 1 },
  'credit_card': { name: 'Credit card', priority: 2 },
  'bank_transfer': { name: 'Bank transfer', priority: 1 },
  'wire': { name: 'Wire transfer', priority: 1 },
  'local_network': { name: 'Local network', priority: 3 },
};

/**
 * Get available payment methods for a given currency and amount
 * Returns methods that match the amount range, sorted by priority
 */
export function getAvailableNewCustomerPaymentMethods(
  currency: string,
  amount: number
): NewCustomerPaymentMethod[] {
  // Find all rules that match this currency and amount
  const matchingRules = PAYMENT_METHOD_RULES.filter(rule => {
    if (rule.currency !== currency) return false;

    const meetsMin = amount >= rule.amountMin;
    const meetsMax = rule.amountMax === null || amount <= rule.amountMax;

    return meetsMin && meetsMax;
  });

  // Convert to NewCustomerPaymentMethod objects
  const methods = matchingRules.map(rule => {
    const metadata = PAYMENT_METHOD_METADATA[rule.paymentMethod];
    return {
      id: rule.paymentMethod,
      name: metadata?.name || rule.paymentMethod,
      feePercent: rule.feePercent,
      deliveryTime: rule.deliveryTime,
      priority: metadata?.priority || 99,
    };
  });

  // Sort by priority (lower is better)
  methods.sort((a, b) => a.priority - b.priority);

  return methods;
}

/**
 * Get the default (auto-selected) payment method for a given currency and amount
 * Returns the highest priority method that matches the amount range
 */
export function getDefaultNewCustomerPaymentMethod(
  currency: string,
  amount: number
): NewCustomerPaymentMethod | null {
  const methods = getAvailableNewCustomerPaymentMethods(currency, amount);

  // Return the first method (highest priority)
  return methods.length > 0 ? methods[0] : null;
}

/**
 * Get all unique payment methods for a currency (regardless of amount)
 * Used to populate the payment method selector
 */
export function getAllNewCustomerPaymentMethods(currency: string): NewCustomerPaymentMethod[] {
  // Get all rules for this currency
  const currencyRules = PAYMENT_METHOD_RULES.filter(rule => rule.currency === currency);

  // Group by payment method type to get unique methods
  const uniqueMethods = new Map<string, PaymentMethodRule>();

  currencyRules.forEach(rule => {
    // Use the lowest fee and best delivery time for each method type
    const existing = uniqueMethods.get(rule.paymentMethod);
    if (!existing || rule.feePercent < existing.feePercent) {
      uniqueMethods.set(rule.paymentMethod, rule);
    }
  });

  // Convert to NewCustomerPaymentMethod objects
  const methods = Array.from(uniqueMethods.values()).map(rule => {
    const metadata = PAYMENT_METHOD_METADATA[rule.paymentMethod];
    return {
      id: rule.paymentMethod,
      name: metadata?.name || rule.paymentMethod,
      feePercent: rule.feePercent,
      deliveryTime: rule.deliveryTime,
      priority: metadata?.priority || 99,
    };
  });

  // Sort by priority
  methods.sort((a, b) => a.priority - b.priority);

  return methods;
}

/**
 * Calculate the fee for a given amount and payment method
 */
export function calculateNewCustomerFee(
  amount: number,
  feePercent: number
): number {
  return (amount * feePercent) / 100;
}

/**
 * Format delivery time for display
 */
export function formatDeliveryTime(deliveryTime: string): string {
  if (deliveryTime === 'instant') {
    return 'Instant';
  }
  // Capitalize first letter
  return deliveryTime.charAt(0).toUpperCase() + deliveryTime.slice(1);
}
