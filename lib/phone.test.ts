import { describe, it, expect } from 'vitest'
import { formatPhoneNumber, formatPhoneDisplay } from './phone'

describe('formatPhoneNumber', () => {
  it('returns empty string for empty input', () => {
    expect(formatPhoneNumber('')).toBe('')
  })

  it('formats a single digit', () => {
    expect(formatPhoneNumber('5')).toBe('5')
  })

  it('formats exactly 3 digits', () => {
    expect(formatPhoneNumber('555')).toBe('(555)')
  })

  it('formats 4 digits', () => {
    expect(formatPhoneNumber('5552')).toBe('(555) 2')
  })

  it('formats 10 digits', () => {
    expect(formatPhoneNumber('5552345678')).toBe('(555) 234-5678')
  })

  it('handles already-formatted input', () => {
    expect(formatPhoneNumber('(555) 234-5678')).toBe('(555) 234-5678')
  })

  it('truncates to 10 digits (no leading country code)', () => {
    expect(formatPhoneNumber('55523456789')).toBe('(555) 234-5678')
  })

  it('strips leading country code 1 from 11-digit US numbers', () => {
    expect(formatPhoneNumber('15552345678')).toBe('(555) 234-5678')
  })

  it('strips leading country code 1 with E.164 prefix', () => {
    expect(formatPhoneNumber('+15552345678')).toBe('(555) 234-5678')
  })

  it('returns empty string for non-digit input', () => {
    expect(formatPhoneNumber('abc')).toBe('')
  })
})

describe('formatPhoneDisplay', () => {
  it('returns empty string for undefined', () => {
    expect(formatPhoneDisplay(undefined)).toBe('')
  })

  it('returns empty string for null', () => {
    expect(formatPhoneDisplay(null)).toBe('')
  })

  it('formats a valid phone number', () => {
    expect(formatPhoneDisplay('5552345678')).toBe('(555) 234-5678')
  })

  it('is idempotent with already-formatted input', () => {
    expect(formatPhoneDisplay('(555) 234-5678')).toBe('(555) 234-5678')
  })
})
