import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'
import ts from 'typescript'
import {
  formatDate,
  formatLongWeekday,
  formatTimeRange,
  isUpcomingSession,
  parseSessionDate,
} from '../src/helpers/listingHelpers.ts'
import { getRegistrationPricing } from '../src/helpers/registrationPricing.ts'
import { trackFormSubmission } from '../src/utils/formAnalytics.ts'

const firstClass = {
  title: 'A Taste of Improv',
  type: 'workshop',
  date: '2027-02-06T12:00:00',
  price: 100,
  earlyPrice: 90,
  doorPrice: 110,
  earlyBirdDays: 14,
  url: 'https://example.test/improv',
}
const secondClass = {
  ...firstClass,
  title: 'Second Class',
  date: '2027-02-13T12:00:00',
  url: 'https://example.test/second',
}

test('the deadline includes the full Eastern day across DST and retains door pricing', () => {
  const deadline = Date.parse('2027-01-24T05:00:00Z')
  assert.deepEqual(getRegistrationPricing(firstClass, deadline - 1), {
    advanceAmount: 90,
    earlyDeadline: 'January 23, 2027',
    earlyEndsAt: deadline,
    isEarly: true,
    doorPrice: 110,
  })
  assert.equal(getRegistrationPricing(firstClass, deadline).advanceAmount, 100)

  // March 6 is still on standard time, even though the session is on daylight time.
  const springClass = { ...firstClass, date: '2027-03-20T12:00:00' }
  const optionalPrices = {
    date: firstClass.date,
    price: firstClass.price,
    earlyPrice: firstClass.earlyPrice,
  }
  assert.equal(
    getRegistrationPricing(optionalPrices, deadline - 1).earlyDeadline,
    'January 23, 2027'
  )
  assert.equal(
    getRegistrationPricing(optionalPrices, deadline - 1).doorPrice,
    undefined
  )

  const springDeadline = Date.parse('2027-03-07T05:00:00Z')
  assert.equal(
    getRegistrationPricing(springClass, springDeadline - 1).advanceAmount,
    90
  )
  assert.equal(
    getRegistrationPricing(springClass, springDeadline).advanceAmount,
    100
  )
  assert.equal(
    getRegistrationPricing({ date: firstClass.date, price: 100 }, deadline)
      .advanceAmount,
    100
  )
})

// Exercise the real component script with a controlled DOM, clock, and network.
const component = readFileSync(
  new URL('../src/components/RegistrationForm.astro', import.meta.url),
  'utf8'
)
const script = ts.transpileModule(
  component
    .match(/<script>([\s\S]+)<\/script>/)[1]
    .replace(/^\s*import[\s\S]+?from '[^']+'\n/gm, ''),
  { compilerOptions: { target: ts.ScriptTarget.ES2022 } }
).outputText

class Element {
  dataset = {}
  style = {}
  listeners = new Map()
  classes = new Set()
  classList = {
    add: (name) => this.classes.add(name),
    remove: (name) => this.classes.delete(name),
    toggle: (name, show) => this.classList[show ? 'add' : 'remove'](name),
  }
  textContent = ''
  disabled = false
  open = false

  addEventListener(name, listener) {
    this.listeners.set(name, listener)
  }
  trigger(name, event = {}) {
    return this.listeners.get(name)?.(event)
  }
  querySelector() {
    return new Element()
  }
  querySelectorAll() {
    return []
  }
  setAttribute() {}
  reset() {}
  scrollTo() {}
  focus() {}
  reportValidity() {
    return true
  }
  showModal() {
    this.open = true
  }
  close() {
    this.open = false
    this.trigger('close')
  }
}

const harness = (initialTime = '2027-01-23T21:00:00-05:00') => {
  let now = Date.parse(initialTime)
  const elements = new Map()
  const get = (id) => {
    if (!elements.has(id)) elements.set(id, new Element())
    return elements.get(id)
  }
  const radio = (paymentMethod) =>
    Object.assign(new Element(), { dataset: { paymentMethod } })
  const methods = ['Zelle', 'PayPal / Card', 'Cash or credit card'].map(radio)
  const form = get('registration-form')
  form.querySelectorAll = (selector) =>
    selector === 'input[data-payment-method]' ? methods : []
  const modal = get('classRegistrationModal')
  const closeButton = new Element()
  const window = new Element()
  window.matchMedia = () => ({ matches: false })
  const timers = new Map()
  let timer = 0
  window.setTimeout = (callback) => {
    timers.set(++timer, callback)
    return timer
  }
  window.clearTimeout = (id) => timers.delete(id)
  const requests = []
  const trackedSubmissions = []

  vm.runInNewContext(script, {
    window,
    document: {
      body: new Element(),
      getElementById: get,
      querySelector: () => new Element(),
      querySelectorAll: () => [closeButton],
    },
    Date: class extends Date {
      static now() {
        return now
      }
    },
    formatDate,
    formatLongWeekday,
    formatTimeRange,
    getRegistrationPricing: (session, instant = now) =>
      getRegistrationPricing(session, instant),
    isUpcomingSession: (date) => isUpcomingSession(date, now),
    parseSessionDate,
    paypalUrl: 'https://example.test/pay',
    trackFormSubmission: (event) => trackedSubmissions.push(event),
    URLSearchParams,
    FormData: class extends URLSearchParams {
      constructor() {
        super({
          'form-name': 'registration',
          classTitle: get('form-class-title').value,
          classSession: get('form-session-details').value,
          studentName: 'Test Student',
        })
      }
    },
    fetch: (_url, options) =>
      new Promise((resolve, reject) => {
        requests.push({
          data: new URLSearchParams(options.body),
          resolve,
          reject,
        })
      }),
    console: { error: () => {} },
  })
  return {
    get,
    modal,
    requests,
    trackedSubmissions,
    now: (value) => {
      now = Date.parse(value)
    },
    fireTimers: () => [...timers.values()].forEach((callback) => callback()),
    open: (session) => window.trigger('open-class-modal', { detail: session }),
    close: () => closeButton.trigger('click'),
    continue: () => get('continue-registration-btn').trigger('click'),
    choose: (index) => {
      methods.forEach((input, i) => {
        input.checked = index === i
      })
      methods[index].trigger('change')
    },
    submit: () => form.trigger('submit', { preventDefault() {} }),
  }
}

test('one POST is sent per pending registration and old results cannot update a new dialog', async () => {
  for (const outcome of ['resolve', 'reject']) {
    const app = harness()
    app.open(firstClass)
    app.continue()
    const pending = app.submit()
    await app.submit()
    assert.equal(app.requests.length, 1)
    assert.deepEqual(app.requests[0].data.getAll('form-name'), ['registration'])
    assert.equal(app.requests[0].data.get('classTitle'), firstClass.title)

    app.close()
    app.open(secondClass)
    await app.requests[0][outcome]({ ok: true })
    await pending
    assert.deepEqual(
      app.trackedSubmissions,
      outcome === 'resolve' ? ['class_registration_submitted'] : []
    )
    assert.equal(app.get('success-class').textContent, '')
    assert.equal(app.get('registration-status').textContent, '')
    assert.equal(app.get('summary-title').textContent, secondClass.title)
  }
})

test('an expired session cannot send a POST from an already-open payment step', async () => {
  const app = harness('2027-02-06T11:59:59.999-05:00')
  app.open(firstClass)
  app.continue()
  app.now('2027-02-06T12:00:00-05:00')
  await app.submit()
  assert.match(app.get('registration-status').textContent, /has closed/)
  assert.equal(app.requests.length, 0)
})

test('an open modal updates without interaction, and a stale page cannot open enrollment', () => {
  const app = harness('2027-02-06T11:59:59.999-05:00')
  app.open(firstClass)
  app.now('2027-02-06T12:00:00-05:00')
  app.fireTimers()
  assert.match(app.get('registration-status').textContent, /has closed/)
  app.close()
  app.open(firstClass)
  assert.match(app.get('registration-status').textContent, /has closed/)
  assert.ok(app.get('modal-footer').classes.has('hidden'))
})

test('each payment method shows the exact applicable amount and separate door price', async () => {
  const cases = [
    ['2027-01-23T23:59:59-05:00', 0, /Send \$90 by Zelle/, /January 23, 2027/],
    [
      '2027-01-24T00:00:00-05:00',
      1,
      /open PayPal and enter \$100/i,
      /standard advance/,
    ],
    [
      '2027-01-24T00:00:00-05:00',
      2,
      /arrange the \$100 advance payment/,
      /standard advance/,
    ],
  ]
  for (const [now, method, instructions, deadline] of cases) {
    const app = harness(now)
    app.open(firstClass)
    app.continue()
    app.choose(method)
    const pending = app.submit()
    app.requests[0].resolve({ ok: true })
    await pending
    assert.deepEqual(app.trackedSubmissions, ['class_registration_submitted'])
    assert.equal(app.get('success-class').textContent, firstClass.title)
    assert.equal(app.get('success-meetup-link').href, firstClass.url)
    assert.match(
      app.get('success-payment-instructions').textContent,
      instructions
    )
    assert.match(app.get('success-price-note').textContent, deadline)
    assert.match(app.get('success-price-note').textContent, /door is \$110/)
    assert.equal(
      app.get('success-call-link').classes.has('hidden'),
      method !== 2
    )
    assert.equal(
      app.get('success-paypal-link').classes.has('hidden'),
      method !== 1
    )
  }
})

test('the open modal shows the applicable advance price through the Eastern deadline', () => {
  const app = harness('2027-01-23T23:59:59.999-05:00')
  app.open(firstClass)
  assert.equal(app.get('summary-price').textContent, '$90 early advance price')
  assert.match(
    app.get('summary-price-note').textContent,
    /end of January 23, 2027 \(Eastern time\)/
  )
  assert.match(
    app.get('summary-door-price').textContent,
    /\$110 at the door, if space is available/
  )

  app.now('2027-01-24T00:00:00-05:00')
  app.fireTimers()
  assert.equal(
    app.get('summary-price').textContent,
    '$100 standard advance price'
  )
  assert.ok(app.get('summary-price-note').classes.has('hidden'))
  assert.match(app.get('summary-door-price').textContent, /\$110 at the door/)
})

test('only accepted production form events use the Google tag without form data', (t) => {
  const sent = []
  const simulatedWindow = {
    location: { hostname: 'localhost' },
    gtag: (...arguments_) => sent.push(arguments_),
  }
  Object.defineProperty(globalThis, 'window', {
    value: simulatedWindow,
    configurable: true,
  })
  t.after(() => delete globalThis.window)

  trackFormSubmission('contact_inquiry_submitted')
  simulatedWindow.location.hostname = 'adultactingcoach.com'
  trackFormSubmission('contact_inquiry_submitted')
  trackFormSubmission('class_registration_submitted')
  assert.deepEqual(sent, [
    ['event', 'contact_inquiry_submitted'],
    ['event', 'class_registration_submitted'],
  ])

  simulatedWindow.gtag = () => {
    throw new Error('analytics unavailable')
  }
  assert.doesNotThrow(() => trackFormSubmission('contact_inquiry_submitted'))
})
