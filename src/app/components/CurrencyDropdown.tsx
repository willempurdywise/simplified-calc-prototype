import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import Image from 'next/image';

interface Currency {
  code: string;
  flag: string;
  name: string;
}

interface CurrencyDropdownProps {
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
}

const currencies: Currency[] = [
  { code: 'USD', flag: '/flags/United States.svg', name: 'US Dollar' },
  { code: 'EUR', flag: '/flags/Euro.svg', name: 'Euro' },
  { code: 'GBP', flag: '/flags/United Kingdom.svg', name: 'British Pound' },
  { code: 'SGD', flag: '/flags/Singapore.svg', name: 'Singapore Dollar' },
  { code: 'AUD', flag: '/flags/Australia.svg', name: 'Australian Dollar' },
  { code: 'CAD', flag: '/flags/Canada.svg', name: 'Canadian Dollar' },
  { code: 'CHF', flag: '/flags/Switzerland.svg', name: 'Swiss Franc' },
  { code: 'HKD', flag: '/flags/Hong Kong.svg', name: 'Hong Kong Dollar' },
  { code: 'JPY', flag: '/flags/Japan.svg', name: 'Japanese Yen' },
  { code: 'NZD', flag: '/flags/New Zealand.svg', name: 'New Zealand Dollar' },
  { code: 'MXN', flag: '/flags/Mexico.svg', name: 'Mexican Peso' },
  { code: 'INR', flag: '/flags/India.svg', name: 'Indian Rupee' },
  { code: 'BRL', flag: '/flags/Brazil.svg', name: 'Brazilian Real' },
  { code: 'PHP', flag: '/flags/Philippines.svg', name: 'Philippine Peso' },
  { code: 'HUF', flag: '/flags/Hungary.svg', name: 'Hungarian Forint' },
  { code: 'MYR', flag: '/flags/Malaysia.svg', name: 'Malaysian Ringgit' }
];

export default function CurrencyDropdown({
  value = 'USD',
  onChange,
  className = ''
}: CurrencyDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  
  const selectedCurrency = currencies.find(currency => currency.code === value) || currencies[0];

  const handleSelect = (currencyCode: string) => {
    if (onChange) {
      onChange(currencyCode);
    }
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full max-w-[104px] h-10 px-3 rounded-full transition-colors"
        style={{ backgroundColor: 'var(--wise-interactive-neutral-grey)' }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Image
            src={selectedCurrency.flag}
            alt={selectedCurrency.name}
            width={24}
            height={24}
            className="flex-shrink-0 rounded-sm"
          />
          <span className="font-medium text-wise-content-primary text-sm truncate">
            {selectedCurrency.code}
          </span>
        </div>
        <ChevronDown 
          className={`h-4 w-4 text-wise-content-tertiary transition-transform duration-200 flex-shrink-0 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-64 bg-wise-background-elevated rounded-[10px] shadow-lg z-50 max-h-64 overflow-y-auto">
          {currencies.map((currency) => (
            <button
              key={currency.code}
              type="button"
              onClick={() => handleSelect(currency.code)}
              className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-wise-background-neutral transition-colors ${
                currency.code === value ? 'bg-wise-interactive-accent bg-opacity-10' : ''
              }`}
            >
              <Image
                src={currency.flag}
                alt={currency.name}
                width={24}
                height={24}
                className="flex-shrink-0 rounded-sm"
              />
              <div className="flex-1 min-w-0">
                <div className="font-medium text-wise-content-primary text-sm">
                  {currency.code}
                </div>
                <div className="text-xs text-wise-content-tertiary truncate">
                  {currency.name}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {isOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}