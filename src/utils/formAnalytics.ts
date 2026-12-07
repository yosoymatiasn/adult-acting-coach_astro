type FormSuccessEvent =
  'contact_inquiry_submitted' | 'class_registration_submitted'

type AnalyticsWindow = Window & {
  gtag?: (command: 'event', event: FormSuccessEvent) => void
}

export const trackFormSubmission = (event: FormSuccessEvent) => {
  if (window.location.hostname !== 'adultactingcoach.com') return

  const analytics = window as AnalyticsWindow
  try {
    analytics.gtag?.('event', event)
  } catch {
    // A tracking error cannot change the accepted form result.
  }
}
