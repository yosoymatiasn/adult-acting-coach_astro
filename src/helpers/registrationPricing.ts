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
      earlyEndsAt: undefined,
      doorPrice,
    }
  }

  const { year, month, day } = getDatePartsInEventTimeZone(
    parseSessionDate(date)
  )
  const deadlineDay = day - (earlyBirdDays ?? 14)
  const deadline = Date.UTC(year, month - 1, deadlineDay)
  // The full deadline day is eligible, through the next Eastern midnight.
  const nextDay = new Date(Date.UTC(year, month - 1, deadlineDay + 1))
    .toISOString()
    .slice(0, 10)
  const earlyEndsAt = parseSessionDate(`${nextDay}T00:00:00`).getTime()
  const isEarly = now < earlyEndsAt

  return {
    advanceAmount: isEarly ? earlyPrice : price,
    isEarly,
    earlyDeadline: formatDeadline.format(deadline),
    earlyEndsAt,
    doorPrice,
  }
}
