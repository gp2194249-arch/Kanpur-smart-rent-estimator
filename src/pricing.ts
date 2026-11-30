export const AREAS = [
  'Kakadeo',
  'Kalyanpur',
  'Swaroop Nagar',
  'Gumti No 5',
  'Saket Nagar',
  'Rawatpur',
  'Kidwai Nagar',
] as const

export type Area = (typeof AREAS)[number]

export const ROOM_TYPES = ['PG', '1RK', '1BHK', '2BHK'] as const
export type RoomType = (typeof ROOM_TYPES)[number]

export const AMENITIES = ['Furnished', 'WiFi', 'AC', 'Food'] as const
export type Amenity = (typeof AMENITIES)[number]

const AREA_MULTIPLIER: Record<Area, number> = {
  Kakadeo: 1.05,
  Kalyanpur: 0.95,
  'Swaroop Nagar': 1.15,
  'Gumti No 5': 1.1,
  'Saket Nagar': 1.0,
  Rawatpur: 0.9,
  'Kidwai Nagar': 1.0,
}

const BASE_RENT: Record<RoomType, number> = {
  PG: 6000,
  '1RK': 4500,
  '1BHK': 7500,
  '2BHK': 11500,
}

const AMENITY_COST: Record<Amenity, number> = {
  Furnished: 0.15, // percent of base
  WiFi: 500,
  AC: 1200,
  Food: 1800,
}

export interface Estimate {
  low: number
  fair: number
  high: number
}

export function estimateRent(area: Area, roomType: RoomType, amenities: Amenity[]): Estimate {
  let rent = BASE_RENT[roomType] * AREA_MULTIPLIER[area]
  for (const a of amenities) {
    const cost = AMENITY_COST[a]
    rent += cost < 1 ? BASE_RENT[roomType] * cost : cost
  }
  const fair = Math.round(rent / 50) * 50
  return {
    fair,
    low: Math.round((fair * 0.9) / 50) * 50,
    high: Math.round((fair * 1.1) / 50) * 50,
  }
}

export type Verdict = 'fair' | 'slightly-high' | 'overpriced' | 'great-deal'

export function checkFairPrice(
  brokerRent: number,
  estimate: Estimate,
): { verdict: Verdict; diffPercent: number } {
  const diff = ((brokerRent - estimate.fair) / estimate.fair) * 100
  if (diff < -10) return { verdict: 'great-deal', diffPercent: Math.round(diff) }
  if (diff <= 10) return { verdict: 'fair', diffPercent: Math.round(diff) }
  if (diff <= 25) return { verdict: 'slightly-high', diffPercent: Math.round(diff) }
  return { verdict: 'overpriced', diffPercent: Math.round(diff) }
}

export function formatINR(amount: number): string {
  return '₹' + amount.toLocaleString('en-IN')
}
