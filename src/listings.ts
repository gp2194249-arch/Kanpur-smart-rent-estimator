import { useEffect, useState } from 'react'
import { type Area, type Amenity } from './pricing'

export interface Review {
  rating: number
  text: string
  at: number
}

export interface RoomListing {
  id: string
  area: Area
  roomType: string
  rent: number
  amenities: Amenity[]
  contact: string
  createdAt: number
  ownerName: string
  zeroBrokerage: boolean
  baseFoodRating: number
  safetyScore: number
}

const ROOMS_KEY = 'kanpur-room-finder-listings'
const REVIEWS_KEY = 'kanpur-room-finder-reviews'

export const SAMPLE: RoomListing[] = [
  {
    id: 'sample-1', area: 'Kakadeo', roomType: '1BHK', rent: 8500,
    amenities: ['Furnished', 'WiFi'], contact: '98765 43210', createdAt: 0,
    ownerName: 'Mr. Sharma', zeroBrokerage: true, baseFoodRating: 0, safetyScore: 9,
  },
  {
    id: 'sample-2', area: 'Kalyanpur', roomType: 'PG', rent: 7500,
    amenities: ['Food', 'WiFi', 'AC'], contact: '91234 56789', createdAt: 0,
    ownerName: 'Mrs. Gupta', zeroBrokerage: true, baseFoodRating: 4.5, safetyScore: 8.5,
  },
  {
    id: 'sample-3', area: 'Swaroop Nagar', roomType: '2BHK', rent: 14000,
    amenities: ['Furnished', 'AC'], contact: '99887 76655', createdAt: 0,
    ownerName: 'Mr. Verma', zeroBrokerage: false, baseFoodRating: 0, safetyScore: 9.5,
  },
  {
    id: 'sample-4', area: 'Gumti No 5', roomType: '1RK', rent: 5500,
    amenities: ['Furnished'], contact: '97654 32109', createdAt: 0,
    ownerName: 'Mr. Khan', zeroBrokerage: true, baseFoodRating: 0, safetyScore: 7.5,
  },
  {
    id: 'sample-5', area: 'Kidwai Nagar', roomType: '1BHK', rent: 9000,
    amenities: ['WiFi', 'Furnished'], contact: '96543 21098', createdAt: 0,
    ownerName: 'Mrs. Tiwari', zeroBrokerage: false, baseFoodRating: 0, safetyScore: 9,
  },
  {
    id: 'sample-6', area: 'Rawatpur', roomType: 'PG', rent: 6500,
    amenities: ['Food'], contact: '95432 10987', createdAt: 0,
    ownerName: 'Mr. Yadav', zeroBrokerage: true, baseFoodRating: 4, safetyScore: 8,
  },
  {
    id: 'sample-7', area: 'Kakadeo', roomType: '1RK', rent: 4500,
    amenities: ['Furnished'], contact: '94321 09876', createdAt: 0,
    ownerName: 'Mr. Dixit', zeroBrokerage: true, baseFoodRating: 0, safetyScore: 7,
  },
  {
    id: 'sample-8', area: 'Kalyanpur', roomType: 'PG', rent: 5000,
    amenities: ['Food'], contact: '93210 98765', createdAt: 0,
    ownerName: 'Mrs. Mishra', zeroBrokerage: true, baseFoodRating: 3.8, safetyScore: 8,
  },
  {
    id: 'sample-9', area: 'Kakadeo', roomType: 'PG', rent: 5500,
    amenities: ['Food', 'WiFi'], contact: '92109 87654', createdAt: 0,
    ownerName: 'Mr. Awasthi', zeroBrokerage: true, baseFoodRating: 4.2, safetyScore: 8.5,
  },
]

function normalize(room: RoomListing): RoomListing {
  return {
    ...room,
    ownerName: room.ownerName ?? 'Owner',
    zeroBrokerage: room.zeroBrokerage ?? false,
    baseFoodRating: room.baseFoodRating ?? 0,
    safetyScore: room.safetyScore ?? 8,
  }
}

export function loadRooms(): RoomListing[] {
  let stored: RoomListing[] | null = null
  try {
    const raw = localStorage.getItem(ROOMS_KEY)
    if (raw) {
      const rooms = JSON.parse(raw) as RoomListing[]
      if (Array.isArray(rooms)) stored = rooms.map(normalize)
    }
  } catch {
    // corrupted storage — fall through to samples
  }
  if (stored === null) return SAMPLE
  // Add any sample rooms not yet saved (e.g. after we ship new samples),
  // keeping the user's own ads and edits intact.
  const known = new Set(stored.map((r) => r.id))
  const missing = SAMPLE.filter((s) => !known.has(s.id))
  return [...stored, ...missing]
}

export function saveRooms(rooms: RoomListing[]): void {
  localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms))
}

export function loadReviews(): Record<string, Review[]> {
  try {
    const raw = localStorage.getItem(REVIEWS_KEY)
    if (raw) return JSON.parse(raw) as Record<string, Review[]>
  } catch {
    // fall through
  }
  return {}
}

export function useRooms() {
  const [rooms, setRooms] = useState<RoomListing[]>(() => loadRooms())

  useEffect(() => {
    saveRooms(rooms)
  }, [rooms])

  const addRoom = (room: Omit<RoomListing, 'id' | 'createdAt'>) => {
    setRooms((prev) => [
      { ...room, id: 'user-' + Date.now().toString(36), createdAt: Date.now() },
      ...prev,
    ])
  }

  const removeRoom = (id: string) => {
    setRooms((prev) => prev.filter((r) => r.id !== id))
  }

  return { rooms, addRoom, removeRoom }
}

export function useReviews() {
  const [reviews, setReviews] = useState<Record<string, Review[]>>(() => loadReviews())

  useEffect(() => {
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews))
  }, [reviews])

  const getReviews = (roomId: string): Review[] => reviews[roomId] ?? []

  const addReview = (roomId: string, review: Review) => {
    setReviews((prev) => ({ ...prev, [roomId]: [review, ...(prev[roomId] ?? [])] }))
  }

  return { getReviews, addReview }
}

/** Food rating shown on the card: base seed + every student rating. */
export function foodRating(room: RoomListing, roomReviews: Review[]): number {
  const votes = [...roomReviews.map((r) => r.rating)]
  if (room.baseFoodRating > 0 || votes.length === 0) votes.push(room.baseFoodRating)
  const avg = votes.reduce((a, b) => a + b, 0) / votes.length
  return Math.round(avg * 10) / 10
}

/** WhatsApp links need country code and digits only. */
export function phoneDigits(contact: string): string {
  const digits = contact.replace(/\D/g, '')
  if (digits.length === 10) return '91' + digits
  return digits
}
