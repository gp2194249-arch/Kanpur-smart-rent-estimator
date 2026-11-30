import { useEffect, useState } from 'react'
import { AREAS, type Area, type Amenity } from './pricing'

export interface RoomListing {
  id: string
  area: Area
  roomType: string
  rent: number
  amenities: Amenity[]
  contact: string
  createdAt: number
}

const KEY = 'kanpur-room-finder-listings'

const SAMPLE: RoomListing[] = [
  {
    id: 'sample-1',
    area: 'Kakadeo',
    roomType: '1BHK',
    rent: 8500,
    amenities: ['Furnished', 'WiFi'],
    contact: '98765 43210',
    createdAt: 0,
  },
  {
    id: 'sample-2',
    area: 'Kalyanpur',
    roomType: 'PG',
    rent: 7500,
    amenities: ['Food', 'WiFi', 'AC'],
    contact: '91234 56789',
    createdAt: 0,
  },
  {
    id: 'sample-3',
    area: 'Swaroop Nagar',
    roomType: '2BHK',
    rent: 14000,
    amenities: ['Furnished', 'AC'],
    contact: '99887 76655',
    createdAt: 0,
  },
  {
    id: 'sample-4',
    area: 'Gumti No 5',
    roomType: '1RK',
    rent: 5500,
    amenities: ['Furnished'],
    contact: '97654 32109',
    createdAt: 0,
  },
  {
    id: 'sample-5',
    area: 'Kidwai Nagar',
    roomType: '1BHK',
    rent: 9000,
    amenities: ['WiFi', 'Furnished'],
    contact: '96543 21098',
    createdAt: 0,
  },
  {
    id: 'sample-6',
    area: 'Rawatpur',
    roomType: 'PG',
    rent: 6500,
    amenities: ['Food'],
    contact: '95432 10987',
    createdAt: 0,
  },
]

export function loadRooms(): RoomListing[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as RoomListing[]
  } catch {
    // corrupted storage — fall through to samples
  }
  return SAMPLE
}

export function saveRooms(rooms: RoomListing[]): void {
  localStorage.setItem(KEY, JSON.stringify(rooms))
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

export { AREAS }
