import { artServeVenue, type Venue } from '../venues.ts'

export type TShowcaseSession = {
  showcaseSlug: string
  date: string
  endDate?: string
  url: string
  imageUrl?: string
  price?: number
  venue?: Venue
}

export const showcaseSessions: TShowcaseSession[] = [
  {
    showcaseSlug: 'bare-bones-performance',
    date: '2026-10-05T19:00:00',
    endDate: '2026-10-05T21:00:00',
    url: 'https://www.meetup.com/south-florida-actors/events/314041480/?eventOrigin=group_events_list',
    imageUrl:
      'https://secure.meetupstatic.com/photos/event/2/4/2/f/highres_494049263.jpeg',
    price: 0,
  },
  {
    showcaseSlug: 'improv-ables-performance',
    date: '2026-11-30T19:00:00',
    endDate: '2026-11-30T21:00:00',
    url: 'https://www.meetup.com/south-florida-actors/events/314041009/?eventOrigin=group_events_list',
    imageUrl:
      'https://secure.meetupstatic.com/photos/event/9/0/4/c/highres_524256940.jpeg',
    price: 0,
  },
  {
    showcaseSlug: 'bare-bones-performance',
    date: '2027-04-26T19:00:00',
    endDate: '2027-04-26T21:00:00',
    url: 'https://www.meetup.com/south-florida-actors/events/316937934/',
    venue: artServeVenue,
    imageUrl:
      'https://secure.meetupstatic.com/photos/event/8/f/8/9/highres_536556745.jpeg',
    price: 0,
  },
  {
    showcaseSlug: 'improv-ables-performance',
    date: '2027-06-14T19:00:00',
    endDate: '2027-06-14T21:00:00',
    url: 'https://www.meetup.com/south-florida-actors/events/316938364/',
    venue: artServeVenue,
    imageUrl:
      'https://secure.meetupstatic.com/photos/event/9/0/4/c/highres_524256940.jpeg',
    price: 0,
  },
  {
    showcaseSlug: 'bare-bones-performance',
    date: '2027-10-11T19:00:00',
    endDate: '2027-10-11T21:00:00',
    url: 'https://www.meetup.com/south-florida-actors/events/316946667/',
    venue: artServeVenue,
    imageUrl:
      'https://secure.meetupstatic.com/photos/event/c/4/a/5/highres_536570341.jpeg',
    price: 0,
  },
  {
    showcaseSlug: 'improv-ables-performance',
    date: '2027-12-06T19:00:00',
    endDate: '2027-12-06T21:00:00',
    url: 'https://www.meetup.com/south-florida-actors/events/316946881/',
    venue: artServeVenue,
    imageUrl:
      'https://secure.meetupstatic.com/photos/event/9/0/4/c/highres_524256940.jpeg',
    price: 0,
  },
]
