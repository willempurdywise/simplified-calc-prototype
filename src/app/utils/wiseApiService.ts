// Wise Sandbox API Service
const WISE_API_BASE = 'https://api.sandbox.transferwise.tech';
const WISE_API_TOKEN = process.env.NEXT_PUBLIC_WISE_API_TOKEN || '';
const WISE_PROFILE_ID = process.env.NEXT_PUBLIC_WISE_PROFILE_ID || '';

// Fallback to public rate API for demo purposes
const EXCHANGE_RATE_API = 'https://api.exchangerate-api.com/v4/latest';

// Flag to enable/disable Wise API (falls back to exchange rate API if disabled or fails)
const USE_WISE_API = !!WISE_API_TOKEN && !!WISE_PROFILE_ID;

export interface WiseQuote {
  id: string;
  sourceCurrency: string;
  targetCurrency: string;
  sourceAmount: number;
  targetAmount: number;
  rate: number;
  fee: number;
  deliveryEstimate: string;
  paymentOptions: WisePaymentOption[];
}

export interface WisePaymentOption {
  id: string;
  type: string;
  fee: number;
  estimatedDelivery: string;
}

export interface QuoteBreakdown {
  fee: number;
  rate: number;
  total: number;
  recipientGets: number;
  estimatedDelivery: string;
}

/**
 * Fetch live exchange rate from public API
 */
async function fetchLiveExchangeRate(from: string, to: string): Promise<number> {
  try {
    const response = await fetch(`${EXCHANGE_RATE_API}/${from}`);
    if (!response.ok) {
      throw new Error('Failed to fetch exchange rate');
    }
    const data = await response.json();
    const rate = data.rates[to];
    console.log(`Live exchange rate fetched: 1 ${from} = ${rate} ${to}`);
    return rate || getFallbackRate(from, to);
  } catch (error) {
    console.warn('Error fetching live rate, using fallback:', error);
    return getFallbackRate(from, to);
  }
}

/**
 * Create a quote using Wise Sandbox API
 */
async function createWiseQuote(
  sourceCurrency: string,
  targetCurrency: string,
  sourceAmount: number
): Promise<WiseQuote | null> {
  try {
    console.log('Creating Wise API quote...');
    const response = await fetch(`${WISE_API_BASE}/v3/profiles/${WISE_PROFILE_ID}/quotes`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${WISE_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sourceCurrency,
        targetCurrency,
        sourceAmount,
        targetAmount: null,
        paymentMetadata: {
          transferNature: 'MOVING_MONEY_BETWEEN_OWN_ACCOUNTS',
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Wise API error:', response.status, errorText);
      throw new Error(`Wise API request failed: ${response.status}`);
    }

    const data = await response.json();
    console.log('Wise API quote received:', data);

    // Map Wise API response to our WiseQuote interface
    const quote: WiseQuote = {
      id: data.id,
      sourceCurrency: data.sourceCurrency,
      targetCurrency: data.targetCurrency,
      sourceAmount: data.sourceAmount,
      targetAmount: data.targetAmount,
      rate: data.rate,
      fee: data.fee,
      deliveryEstimate: data.paymentOptions?.[0]?.estimatedDelivery || 'in a few hours',
      paymentOptions: data.paymentOptions?.map((option: any) => ({
        id: option.paymentOptionId || option.payIn,
        type: option.payIn || 'Bank transfer',
        fee: option.fee?.total || data.fee,
        estimatedDelivery: option.estimatedDelivery || 'in a few hours',
      })) || getPaymentOptions(sourceCurrency, data.fee),
    };

    return quote;
  } catch (error) {
    console.error('Error creating Wise quote:', error);
    return null;
  }
}

/**
 * Create a quote for currency conversion
 * Uses Wise API if available, falls back to exchange rate API
 */
export async function createQuote(
  sourceCurrency: string,
  targetCurrency: string,
  sourceAmount: number
): Promise<WiseQuote | null> {
  try {
    // Try Wise API first if credentials are available
    if (USE_WISE_API) {
      console.log('Using Wise Sandbox API for quote...');
      const wiseQuote = await createWiseQuote(sourceCurrency, targetCurrency, sourceAmount);
      if (wiseQuote) {
        return wiseQuote;
      }
      console.warn('Wise API failed, falling back to exchange rate API...');
    } else {
      console.log('Wise API credentials not configured, using exchange rate API...');
    }

    // Fallback: Fetch live exchange rate
    const rate = await fetchLiveExchangeRate(sourceCurrency, targetCurrency);
    const fee = calculateFee(sourceAmount, sourceCurrency);
    const targetAmount = (sourceAmount - fee) * rate;

    const quote = {
      id: `quote_${Date.now()}`,
      sourceCurrency,
      targetCurrency,
      sourceAmount,
      targetAmount: parseFloat(targetAmount.toFixed(2)),
      rate: parseFloat(rate.toFixed(4)),
      fee: parseFloat(fee.toFixed(2)),
      deliveryEstimate: 'in 10 hours',
      paymentOptions: getPaymentOptions(sourceCurrency, fee)
    };

    console.log('Fallback quote created:', quote);
    return quote;
  } catch (error) {
    console.error('Error creating quote:', error);
    return null;
  }
}

/**
 * Get fallback exchange rate between currencies
 */
function getFallbackRate(from: string, to: string): number {
  // Fallback rates if API fails
  const rates: { [key: string]: number } = {
    'GBP_USD': 1.3594,
    'USD_GBP': 0.7356,
    'GBP_EUR': 1.1789,
    'EUR_GBP': 0.8483,
    'USD_EUR': 0.8689,
    'EUR_USD': 1.1509,
  };

  const key = `${from}_${to}`;
  return rates[key] || 1.0;
}

/**
 * Calculate Wise fee based on amount and currency with tiered pricing
 * Fees decrease as send amounts increase, matching Wise's actual pricing model
 */
function calculateFee(amount: number, currency: string): number {
  // Wise tiered fee structure: fixed fee + variable percentage based on amount
  interface FeeStructure {
    fixed: number;
    tiers: { threshold: number; percentage: number }[];
  }

  const feeStructure: { [key: string]: FeeStructure } = {
    'GBP': {
      fixed: 0.44,
      tiers: [
        { threshold: 0, percentage: 0.0041 },      // 0.41% for £0-£500
        { threshold: 500, percentage: 0.0033 },    // 0.33% for £500-£2000
        { threshold: 2000, percentage: 0.0025 },   // 0.25% for £2000-£5000
        { threshold: 5000, percentage: 0.0019 },   // 0.19% for £5000-£10000
        { threshold: 10000, percentage: 0.0015 },  // 0.15% for £10000+
      ]
    },
    'USD': {
      fixed: 0.59,
      tiers: [
        { threshold: 0, percentage: 0.0041 },      // 0.41% for $0-$600
        { threshold: 600, percentage: 0.0033 },    // 0.33% for $600-$2500
        { threshold: 2500, percentage: 0.0025 },   // 0.25% for $2500-$6000
        { threshold: 6000, percentage: 0.0019 },   // 0.19% for $6000-$12000
        { threshold: 12000, percentage: 0.0015 },  // 0.15% for $12000+
      ]
    },
    'EUR': {
      fixed: 0.52,
      tiers: [
        { threshold: 0, percentage: 0.0041 },      // 0.41% for €0-€550
        { threshold: 550, percentage: 0.0033 },    // 0.33% for €550-€2200
        { threshold: 2200, percentage: 0.0025 },   // 0.25% for €2200-€5500
        { threshold: 5500, percentage: 0.0019 },   // 0.19% for €5500-€11000
        { threshold: 11000, percentage: 0.0015 },  // 0.15% for €11000+
      ]
    },
  };

  const structure = feeStructure[currency] || {
    fixed: 0.5,
    tiers: [
      { threshold: 0, percentage: 0.0041 },
      { threshold: 500, percentage: 0.0033 },
      { threshold: 2000, percentage: 0.0025 },
      { threshold: 5000, percentage: 0.0019 },
      { threshold: 10000, percentage: 0.0015 },
    ]
  };

  // Find the applicable tier for this amount
  let applicablePercentage = structure.tiers[0].percentage;
  for (let i = structure.tiers.length - 1; i >= 0; i--) {
    if (amount >= structure.tiers[i].threshold) {
      applicablePercentage = structure.tiers[i].percentage;
      break;
    }
  }

  const variableFee = amount * applicablePercentage;
  const totalFee = structure.fixed + variableFee;

  console.log(`Fee calculation for ${amount} ${currency}: Fixed ${structure.fixed} + Variable ${variableFee.toFixed(2)} (${(applicablePercentage * 100).toFixed(2)}%) = Total ${totalFee.toFixed(2)}`);

  return totalFee;
}

/**
 * Get payment options with different fees
 */
function getPaymentOptions(currency: string, baseFee: number): WisePaymentOption[] {
  return [
    {
      id: 'bank_transfer',
      type: 'Bank transfer',
      fee: baseFee,
      estimatedDelivery: 'in 10 hours'
    },
    {
      id: 'debit_card',
      type: 'Debit card',
      fee: baseFee + 0.65,
      estimatedDelivery: 'in 10 hours'
    },
    {
      id: 'credit_card',
      type: 'Credit card',
      fee: baseFee + 2.22,
      estimatedDelivery: 'in 10 hours'
    }
  ];
}

/**
 * Get detailed fee breakdown
 */
export function getQuoteBreakdown(quote: WiseQuote): QuoteBreakdown {
  return {
    fee: quote.fee,
    rate: quote.rate,
    total: quote.sourceAmount,
    recipientGets: quote.targetAmount,
    estimatedDelivery: quote.deliveryEstimate
  };
}

/**
 * Format currency amount
 */
export function formatAmount(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount) + ' ' + currency;
}
