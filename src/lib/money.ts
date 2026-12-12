export type Cents = number & { readonly __brand: 'Cents' }

export const cents = (value: number): Cents => {
  if (!Number.isInteger(value) || value < 0) throw new RangeError(`Invalid cents amount: ${value}`)
  return value as Cents
}

export const formatMoney = (amount: number, currency = 'USD'): string => {
  const whole = amount % 100 === 0
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount / 100)
}
