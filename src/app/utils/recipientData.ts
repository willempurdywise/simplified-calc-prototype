export interface RecipientProfile {
  id: string;
  type: 'user' | 'business';
  name: string;
  avatar?: string;
  initials?: string;
  handle?: string;
  accountNumber?: string;
  bankName?: string; // Truncated bank name for display (e.g., "Monzo Bank L..", "OCBC Bank")
  badges?: {
    flag?: string;
    icon?: string;
    iconVariant?: 'todo' | 'done' | 'attention' | 'pending' | 'wise';
    src?: string;
    type?: 'flag' | 'image' | 'icon';
  }[];
  email?: string;
  phone?: string;
  address?: string;
  lastUsed?: string;
  notes?: string;
  defaultCurrency?: string; // For Wise users who can receive multiple currencies
  isMyAccount?: boolean; // Flag for user's own accounts
}

export const RECIPIENT_PROFILES: RecipientProfile[] = [
  {
    id: 'joe-smith-jpmorgan',
    type: 'user',
    name: 'Joe Smith',
    avatar: '/user-avs/male/1.png',
    accountNumber: '12345',
    bankName: 'JP Morgan Ch..',
    badges: [
      { type: 'image', src: '/banks/us/jpmorgan.webp' },
      { flag: '/flags/United States.svg' }
    ],
    email: 'joe.smith@email.com',
    phone: '+1 555 987 6543',
    lastUsed: '2025-07-23',
    isMyAccount: true
  },
  {
    id: 'joseph-smith-barclays',
    type: 'user',
    name: 'Joseph Smith',
    avatar: '/user-avs/male/1.png',
    accountNumber: '67890',
    bankName: 'Barclays',
    badges: [
      { type: 'image', src: '/banks/uk/barclays.webp' },
      { flag: '/flags/United Kingdom.svg' }
    ],
    email: 'joseph.smith@email.com',
    phone: '+44 7700 900999',
    lastUsed: '2025-07-23',
    isMyAccount: true
  },
  {
    id: 'joanne-d',
    type: 'user',
    name: 'Joanne D.',
    avatar: '/user-avs/female/1.png',
    handle: '@joanned74',
    badges: [
      { icon: 'wise', iconVariant: 'wise' }
    ],
    defaultCurrency: 'USD',
    email: 'joanne.davis@email.com',
    phone: '+44 7700 900123',
    lastUsed: '2025-07-20'
  },
  {
    id: 'clara-s',
    type: 'user',
    name: 'Clara S.',
    avatar: '/user-avs/female/12.png',
    accountNumber: '23456',
    bankName: 'Monzo Bank L..',
    badges: [
      { type: 'image', src: '/banks/uk/monzo.webp' },
      { flag: '/flags/United Kingdom.svg' }
    ],
    email: 'clara.smith@email.com',
    phone: '+44 7700 900456',
    lastUsed: '2025-07-18'
  },
  {
    id: 'studio-legale-cg',
    type: 'business',
    name: 'Studio Legale CG',
    accountNumber: '9931',
    bankName: 'Intesa Sanpa..',
    initials: 'SL',
    badges: [
      { type: 'image', src: '/banks/it/Intesa-Sanpaolo.webp' },
      { flag: '/flags/Italy.svg' }
    ],
    email: 'info@studiolegalecg.it',
    phone: '+39 06 1234 5678',
    address: 'Via Roma 123, 00100 Roma, Italia',
    lastUsed: '2025-07-15'
  },
  {
    id: 'apex-global-singapore',
    type: 'business',
    name: 'Apex Global Pte. Ltd.',
    accountNumber: '10021',
    bankName: 'OCBC Bank',
    initials: 'AG',
    badges: [
      { type: 'image', src: '/banks/sg/ocbc.png' },
      { flag: '/flags/Singapore.svg' }
    ],
    email: 'contact@apexglobal.com.sg',
    phone: '+65 6123 4567',
    address: '1 Marina Bay, Singapore 018989',
    lastUsed: '2025-07-12'
  },
  {
    id: 'clara-s-lloyds',
    type: 'user',
    name: 'Clara S.',
    initials: 'CS',
    accountNumber: '12003',
    bankName: 'Lloyds',
    badges: [
      { type: 'image', src: '/banks/uk/lloyds.webp' },
      { flag: '/flags/United Kingdom.svg' }
    ],
    email: 'clara.smith@email.com',
    phone: '+44 7700 900456',
    lastUsed: '2025-07-11'
  },
  {
    id: 'sarah-w',
    type: 'user',
    name: 'Sarah W.',
    avatar: '/user-avs/female/25.png',
    accountNumber: '47986',
    bankName: 'JP Morgan Ch..',
    badges: [
      { type: 'image', src: '/banks/us/jpmorgan.webp' },
      { flag: '/flags/United States.svg' }
    ],
    email: 'sarah.wilson@email.com',
    phone: '+1 555 123 4567',
    lastUsed: '2025-07-10'
  },
  {
    id: 'mohammed-2',
    type: 'business',
    name: 'Mohammed...',
    initials: 'MU',
    accountNumber: '58798',
    bankName: 'NatWest Ban..',
    badges: [
      { type: 'image', src: '/banks/uk/natwest.webp' },
      { flag: '/flags/United Kingdom.svg' }
    ],
    email: 'mohammed2@business.com',
    phone: '+44 7700 900567',
    lastUsed: '2025-07-08'
  },
  {
    id: 'clara-smith',
    type: 'user',
    name: 'Clara Smith',
    avatar: '/user-avs/female/12.png',
    accountNumber: '23456',
    bankName: 'Monzo Bank L..',
    badges: [
      { flag: '/flags/United Kingdom.svg' }
    ],
    email: 'clara.smith@monzo.com',
    phone: '+44 7700 900456',
    lastUsed: '2025-07-22'
  },
  {
    id: 'joanne-davis',
    type: 'user',
    name: 'Joanne Davis',
    avatar: '/user-avs/female/1.png',
    accountNumber: '45123',
    bankName: 'Bank of Amer..',
    badges: [
      { flag: '/flags/United States.svg' }
    ],
    email: 'joanne.davis@email.com',
    phone: '+44 7700 900123',
    lastUsed: '2025-07-21'
  },
  {
    id: 'alex-taylor',
    type: 'user',
    name: 'Alex Taylor',
    avatar: '/user-avs/male/8.png',
    accountNumber: '34567',
    bankName: 'UBS Switzerl..',
    badges: [
      { flag: '/flags/Switzerland.svg' }
    ],
    email: 'alex.taylor@email.com',
    phone: '+41 76 123 4567',
    lastUsed: '2025-07-19'
  },
  {
    id: 'lisa-chen',
    type: 'user',
    name: 'Lisa Chen',
    avatar: '/user-avs/female/15.png',
    accountNumber: '78945',
    bankName: 'HSBC Hong Ko..',
    badges: [
      { flag: '/flags/Hong Kong.svg' }
    ],
    email: 'lisa.chen@email.com',
    phone: '+852 9876 5432',
    lastUsed: '2025-07-17'
  },
  {
    id: 'tech-solutions',
    type: 'business',
    name: 'Tech Solutions Ltd',
    initials: 'TS',
    accountNumber: '12389',
    bankName: 'Bank of Irel..',
    badges: [
      { flag: '/flags/Ireland.svg' }
    ],
    email: 'info@techsolutions.com',
    phone: '+353 1 234 5678',
    lastUsed: '2025-07-16'
  },
  {
    id: 'maria-gonzalez',
    type: 'user',
    name: 'Maria Gonzalez',
    avatar: '/user-avs/female/20.png',
    accountNumber: '56789',
    bankName: 'Banco Santand..',
    badges: [
      { flag: '/flags/Spain.svg' }
    ],
    email: 'maria.gonzalez@email.com',
    phone: '+34 612 345 678',
    lastUsed: '2025-07-14'
  }
];

export function getRecentRecipients(): RecipientProfile[] {
  return RECIPIENT_PROFILES.filter(recipient => !recipient.isMyAccount).slice(0, 7);
}

export function getAllRecipients(): RecipientProfile[] {
  return [...RECIPIENT_PROFILES].sort((a, b) => a.name.localeCompare(b.name));
}

export function getMyAccounts(): RecipientProfile[] {
  return RECIPIENT_PROFILES.filter(recipient => recipient.isMyAccount === true);
}

export function searchRecipients(query: string): RecipientProfile[] {
  const lowercaseQuery = query.toLowerCase();
  return RECIPIENT_PROFILES.filter(recipient =>
    recipient.name.toLowerCase().includes(lowercaseQuery) ||
    recipient.handle?.toLowerCase().includes(lowercaseQuery) ||
    recipient.email?.toLowerCase().includes(lowercaseQuery) ||
    recipient.accountNumber?.includes(query)
  );
}

/**
 * Check if a recipient is a Wise user (has Wise badge)
 */
export function isWiseRecipient(recipient: RecipientProfile | null): boolean {
  if (!recipient) return false;
  return recipient.badges?.some(badge => badge.icon === 'wise') || false;
}

/**
 * Get the currency code from a recipient
 * Checks defaultCurrency first (for Wise users), then falls back to flag badge
 */
export function getRecipientCurrency(recipient: RecipientProfile): string | null {
  // For Wise users with defaultCurrency, use that
  if (recipient.defaultCurrency) {
    return recipient.defaultCurrency;
  }

  // Otherwise, check flag badge
  const flagBadge = recipient.badges?.find(badge => badge.flag);
  if (!flagBadge?.flag) return null;

  // Map flag paths to currency codes
  const flagToCurrency: Record<string, string> = {
    '/flags/United Kingdom.svg': 'GBP',
    '/flags/United States.svg': 'USD',
    '/flags/Euro.svg': 'EUR',
    '/flags/Italy.svg': 'EUR',
    '/flags/Spain.svg': 'EUR',
    '/flags/Ireland.svg': 'EUR',
    '/flags/Singapore.svg': 'SGD',
    '/flags/Switzerland.svg': 'CHF',
    '/flags/Hong Kong.svg': 'HKD',
  };

  return flagToCurrency[flagBadge.flag] || null;
}