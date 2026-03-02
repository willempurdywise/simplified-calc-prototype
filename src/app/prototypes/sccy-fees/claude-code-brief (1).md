# Task: Add Payment Method Auto-Selection Logic

## Context
This is an existing Next.js prototype of Wise's money transfer flow. It already has a payment method selector in the UI. The task is to add logic that automatically selects the default payment method based on the source currency, the amount entered, and the user's Wise balance.

## What to do

1. **Find the existing payment method selector** in the codebase
2. **Add the selection logic** described below so that the default payment method updates automatically when the user changes the amount or source currency
3. **Wire it up** so the selector still allows manual override — the auto-selection sets the default, but the user can still tap and choose a different method
4. **Order the options** in the selector according to the lists below (first = default, rest in order)

## Selection Logic

Priority order:

1. **Check Wise Balance first.** If the user has sufficient balance in the source currency for the entered amount, default to "Wise Balance". All other methods remain available as alternatives below it.
2. **If no sufficient balance (or no balance):** look up the source currency + amount in the payment method config below. The first method in the list is the default.

### Mock Wise Balances (hardcoded for prototype)
```json
{
  "GBP": 250.00,
  "USD": 47.75,
  "EUR": 0,
  "AUD": 1200.00
}
```

### Payment Method Config

```json
{
  "GBP": [
    { "min": 0, "max": 1000, "methods": ["PISP", "Bank transfer", "Debit card", "Apple Pay / Google Pay", "Credit card"] },
    { "min": 1000, "max": 20000, "methods": ["PISP", "Bank transfer", "Debit card", "Apple Pay / Google Pay", "Credit card"] },
    { "min": 20000, "max": null, "methods": ["PISP", "Bank transfer", "Debit card", "Apple Pay / Google Pay", "Credit card"] }
  ],
  "USD": [
    { "min": 0, "max": 1500, "methods": ["Direct debit", "ACH", "Apple Pay / Google Pay", "Debit card", "Bank transfer", "Swift", "Credit card"] },
    { "min": 1500, "max": 27000, "methods": ["Direct debit", "ACH", "Bank transfer", "Swift", "Debit card", "Apple Pay / Google Pay", "Credit card"] },
    { "min": 27000, "max": null, "methods": ["Bank transfer", "Swift", "Direct debit", "ACH", "Debit card", "Apple Pay / Google Pay", "Credit card"] }
  ],
  "EUR": [
    { "min": 0, "max": 1200, "methods": ["Bank transfer", "PISP", "Debit card", "Apple Pay / Google Pay", "Credit card", "SOFORT", "IDEAL", "Trustly"] },
    { "min": 1200, "max": 23000, "methods": ["Bank transfer", "PISP", "SOFORT", "Debit card", "Apple Pay / Google Pay", "Credit card", "IDEAL", "Trustly"] },
    { "min": 23000, "max": null, "methods": ["Bank transfer", "PISP", "SOFORT", "Debit card", "Apple Pay / Google Pay", "Credit card", "IDEAL", "Trustly"] }
  ],
  "AUD": [
    { "min": 0, "max": 2000, "methods": ["Debit card", "Apple Pay / Google Pay", "PayID", "Credit card"] },
    { "min": 2000, "max": 39000, "methods": ["PayID", "Bank transfer", "Debit card", "Apple Pay / Google Pay", "Credit card"] },
    { "min": 39000, "max": null, "methods": ["Bank transfer", "PayID", "Debit card", "Apple Pay / Google Pay", "Credit card"] }
  ]
}
```

## Behaviour

- When amount changes → re-evaluate default payment method
- When source currency changes → re-evaluate default payment method
- If the user has manually selected a different method, **don't** override their choice unless they change currency (which resets the selection)
- If amount is 0 or empty, use the first range (min: 0) for the selected currency
- `max: null` means no upper limit

## What NOT to change

- Don't redesign the payment method selector UI
- Don't change the rest of the flow (summary, confirmation, etc.)
- Don't add new screens or components — just add the logic to what's already there
