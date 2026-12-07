import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { classes } from '../src/data/classes/classes.ts'
import {
  getClassListings,
  getUpcomingClassSessions,
} from '../src/data/classes/index.ts'
import { sessions } from '../src/data/classes/sessions.ts'
import { getShowcaseListings } from '../src/data/showcases/index.ts'
import { showcaseSessions } from '../src/data/showcases/sessions.ts'
import { showcases } from '../src/data/showcases/showcases.ts'
import { isUpcomingSession } from '../src/helpers/listingHelpers.ts'

test('enrollment closes at the Eastern start in standard and daylight time', () => {
  for (const [localDate, utcDate] of [
    ['2027-01-23T12:00', '2027-01-23T17:00Z'],
    ['2027-04-26T19:00:00', '2027-04-26T23:00Z'],
  ]) {
    const startsAt = Date.parse(utcDate)
    assert.equal(isUpcomingSession(localDate, startsAt - 1), true)
    assert.equal(isUpcomingSession(localDate, startsAt), false)
    assert.equal(isUpcomingSession(localDate, startsAt + 1), false)
  }
})

test('class listings and detail schedules drop an expired session on the next request', (t) => {
  const session = {
    classSlug: classes[0].slug,
    date: '2099-03-23T12:00:00',
    url: 'https://example.com/test-class',
    price: 137,
  }
  const startsAt = Date.parse('2099-03-23T16:00Z')
  sessions.push(session)
  t.after(() => sessions.pop())

  const matches = (entry) => entry.url === session.url
  const listing = getClassListings(startsAt - 1).find(matches)
  assert.equal(listing?.slug, session.classSlug)
  assert.equal(listing.price, session.price)
  assert.ok(getUpcomingClassSessions(startsAt - 1).some(matches))
  assert.ok(!getClassListings(startsAt).some(matches))
  assert.ok(!getUpcomingClassSessions(startsAt).some(matches))
})

test('showcase listings drop an expired session on the next request', (t) => {
  const session = {
    showcaseSlug: showcases[0].slug,
    date: '2099-03-23T19:00:00',
    url: 'https://example.com/test-showcase',
  }
  const startsAt = Date.parse('2099-03-23T23:00Z')
  showcaseSessions.push(session)
  t.after(() => showcaseSessions.pop())

  const matches = (entry) => entry.url === session.url
  assert.ok(getShowcaseListings(startsAt - 1).some(matches))
  assert.ok(!getShowcaseListings(startsAt).some(matches))
})

test('the static Netlify blueprint preserves the rendered registration schema', () => {
  const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
  const blueprint = read('../public/_netlify-forms.html')
  const registration = read('../src/components/RegistrationForm.astro')
  const fieldNames = (html) =>
    new Set(
      Array.from(
        html.matchAll(/<(?:input|select|textarea)\b[^>]*\bname="([^"]+)"/g),
        ([, name]) => name
      )
    )

  assert.match(blueprint, /<form\b[^>]*\bname="registration"/)
  assert.match(blueprint, /<form\b[^>]*\bdata-netlify="true"/)
  assert.match(blueprint, /<form\b[^>]*\bnetlify-honeypot="bot-field"/)
  assert.match(
    blueprint,
    /<input\b[^>]*\bname="form-name"[^>]*\bvalue="registration"/
  )
  assert.deepEqual(fieldNames(blueprint), fieldNames(registration))
})
