import { showcaseSessions, type TShowcaseSession } from './sessions.ts'
import { showcases, type TShowcase } from './showcases.ts'
import {
  isUpcomingSession,
  joinSessionsWithItems,
} from '../../helpers/listingHelpers.ts'

export type TShowcaseListing = TShowcase & TShowcaseSession

export const getShowcaseListings = (now = Date.now()): TShowcaseListing[] =>
  joinSessionsWithItems(
    showcases,
    showcaseSessions.filter((session) => isUpcomingSession(session.date, now)),
    'showcaseSlug',
    'showcase'
  )
