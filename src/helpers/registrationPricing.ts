import {
  getDatePartsInEventTimeZone,
  parseSessionDate,
} from './listingHelpers.ts'

interface RegistrationPrices {
  date: string
  price: number
  earlyPrice?: number
  doorPrice?: number
  earlyBirdDays?: number
}

const formatDeadline = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
})

const toCalendarDay = (date: Date) => {
  const { year, month, day } = getDatePartsInEventTimeZone(date)
  return Date.UTC(year, month - 1, day)
}

export const getRegistrationPricing = (
  session: RegistrationPrices,
  now = Date.now()
) => {
  const { date, price, earlyPrice, doorPrice, earlyBirdDays } = session
  if (earlyPrice === undefined) {
    return {
      advanceAmount: price,
      isEarly: false,
      earlyDeadline: undefined,
      doorPrice,
    }
  }

  const { year, month, day } = getDatePartsInEventTimeZone(
    parseSessionDate(date)
  )
  const deadline = Date.UTC(year, month - 1, day - (earlyBirdDays ?? 14))
  const isEarly = toCalendarDay(new Date(now)) <= deadline

  return {
    advanceAmount: isEarly ? earlyPrice : price,
    isEarly,
    earlyDeadline: formatDeadline.format(deadline),
    doorPrice,
  }
}
