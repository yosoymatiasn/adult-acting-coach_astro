import { classes, type TClass } from './classes.ts'
import { sessions, type TSession } from './sessions.ts'
import {
  isUpcomingSession,
  joinSessionsWithItems,
} from '../../helpers/listingHelpers.ts'

export type TClassListing = TClass & TSession

export const paypalUrl = 'https://www.paypal.me/sararogers147'

export const getUpcomingClassSessions = (now = Date.now()) =>
  sessions
    .filter((session) => isUpcomingSession(session.date, now))
    .sort((a, b) => a.date.localeCompare(b.date))

export const getClassListings = (now = Date.now()): TClassListing[] =>
  joinSessionsWithItems(
    classes,
    getUpcomingClassSessions(now),
    'classSlug',
    'class'
  )
