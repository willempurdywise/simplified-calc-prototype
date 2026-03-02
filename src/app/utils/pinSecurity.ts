export async function hashPin(pin: string): Promise<string> {
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(pin + 'wise_salt_2024');
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  } catch (error) {
    console.error('Hashing failed:', error);
    throw new Error('PIN hashing failed');
  }
}

export async function verifyPin(inputPin: string): Promise<boolean> {
  try {
    const hashedInput = await hashPin(inputPin);
    const correctHash = process.env.NEXT_PUBLIC_PIN_HASH;
    
    if (!correctHash) {
      console.error('PIN hash not configured');
      return false;
    }
    
    return hashedInput === correctHash;
  } catch (error) {
    console.error('PIN verification failed:', error);
    return false;
  }
}

export function obfuscateClientCode(): void {
  if (typeof window !== 'undefined') {
    try {
      if (!Object.prototype.hasOwnProperty.call(window, 'PIN_VALUE')) {
        Object.defineProperty(window, 'PIN_VALUE', {
          get: () => {
            throw new Error('Access denied');
          },
          set: () => {
            throw new Error('Access denied');
          },
          configurable: false
        });
      }
    } catch {
      // Property already exists, ignore
    }

    try {
      if (!Object.prototype.hasOwnProperty.call(window, 'NEXT_PUBLIC_PIN_HASH')) {
        Object.defineProperty(window, 'NEXT_PUBLIC_PIN_HASH', {
          get: () => {
            throw new Error('Access denied');
          },
          set: () => {
            throw new Error('Access denied');
          },
          configurable: false
        });
      }
    } catch {
      // Property already exists, ignore
    }
  }
}