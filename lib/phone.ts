export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '')
}

export function formatPhoneNumber(value: string): string {
  let digits = digitsOnly(value)
  // Strip leading country code 1 for 11-digit US numbers
  if (digits.length === 11 && digits[0] === '1') digits = digits.slice(1)
  digits = digits.slice(0, 10)
  if (!digits.length) return ''
  if (digits.length <= 3) return `(${digits}`
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
}

export function formatPhoneDisplay(value: string | undefined | null): string {
  if (!value) return ''
  return formatPhoneNumber(value)
}
