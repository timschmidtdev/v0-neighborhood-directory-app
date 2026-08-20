import { parsePhoneNumber, AsYouType } from 'libphonenumber-js'

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '')
}

export function formatPhoneNumber(value: string): string {
  let digits = digitsOnly(value)
  if (!digits) return ''

  // Strip leading country code 1 for 11-digit US numbers
  if (digits.length === 11 && digits[0] === '1') digits = digits.slice(1)
  // Truncate extra digits beyond 10
  if (digits.length > 10) digits = digits.slice(0, 10)

  if (digits.length === 10) {
    try {
      const phone = parsePhoneNumber(digits, 'US')
      if (phone.isValid()) return phone.formatNational()
    } catch {
      // fall through
    }
  }

  return new AsYouType('US').input(digits)
}

export function formatPhoneDisplay(value: string | undefined | null): string {
  if (!value) return ''
  return formatPhoneNumber(value)
}

export function formatPhoneAsYouType(value: string): string {
  const digits = digitsOnly(value)
  if (!digits) return ''
  return new AsYouType('US').input(digits)
}
