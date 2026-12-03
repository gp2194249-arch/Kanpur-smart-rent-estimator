import { AREAS, formatINR, type Amenity } from './pricing'
import { foodRating, type RoomListing } from './listings'

export interface ChatMessage {
  role: 'user' | 'advisor'
  text: string
  picks?: { room: RoomListing; reason: string }[]
}

const NEED_KEYWORDS: Record<Amenity, string[]> = {
  Food: ['food', 'mess', 'meals', 'tiffin', 'khana'],
  AC: ['ac', 'cooling', 'air condition', 'garmi'],
  WiFi: ['wifi', 'internet', 'net'],
  Furnished: ['furnish', 'furniture', 'bed', 'table'],
}

function extractBudget(text: string): number | null {
  const match = text.replace(/,/g, '').match(/(\d{4,6})/)
  return match ? Number(match[1]) : null
}

function extractArea(text: string): string | null {
  const lower = text.toLowerCase()
  for (const area of AREAS) {
    if (lower.includes(area.toLowerCase())) return area
  }
  return null
}

function extractNeeds(text: string): Amenity[] {
  const lower = text.toLowerCase()
  const needs: Amenity[] = []
  for (const [amenity, keywords] of Object.entries(NEED_KEYWORDS)) {
    if (keywords.some((k) => lower.includes(k))) needs.push(amenity as Amenity)
  }
  return needs
}

function reasonFor(
  room: RoomListing,
  budget: number | null,
  needs: Amenity[],
  reviewCount: number,
  food: number,
): string {
  const reasons: string[] = []
  if (budget !== null && room.rent <= budget) {
    reasons.push(`saves ${formatINR(budget - room.rent)} vs budget`)
  }
  for (const need of needs) {
    if (room.amenities.includes(need)) reasons.push(`${need.toLowerCase()} available`)
  }
  if (room.zeroBrokerage) reasons.push('zero brokerage')
  if (room.safetyScore >= 9) reasons.push(`safety ${room.safetyScore}/10`)
  if (food >= 4) reasons.push(`food rated ${food}/5`)
  if (reviewCount > 0) reasons.push(`${reviewCount} review${reviewCount > 1 ? 's' : ''}`)
  return reasons.slice(0, 3).join(' · ')
}

export function advisorReply(
  input: string,
  rooms: RoomListing[],
  reviewCounts: Record<string, number>,
): ChatMessage {
  const budget = extractBudget(input)
  const area = extractArea(input)
  const needs = extractNeeds(input)

  if (budget === null && area === null && needs.length === 0) {
    return {
      role: 'advisor',
      text: "Hi! I'm your AI Hostel Advisor. Tell me your budget (e.g. \"8000\"), preferred area (e.g. \"Kakadeo\"), and needs (e.g. \"food, AC\") and I'll find the best rooms for you.",
    }
  }

  // Strict budget filter: never suggest rooms above the user's budget.
  const inBudget = budget !== null ? rooms.filter((r) => r.rent <= budget) : rooms

  if (budget !== null && inBudget.length === 0) {
    const lowest = Math.min(...rooms.map((r) => r.rent))
    return {
      role: 'advisor',
      text: `Sorry, no rooms are currently available under ${formatINR(budget)}. Our lowest available room starts at ${formatINR(lowest)}.`,
    }
  }

  const scored = inBudget
    .map((room) => {
      let score = 0
      if (budget !== null) {
        const headroom = (budget - room.rent) / budget
        score += 2 + headroom // prefer rooms comfortably under budget
      }
      if (area !== null && room.area === area) score += 3
      for (const need of needs) {
        if (room.amenities.includes(need)) score += 2
      }
      if (room.zeroBrokerage) score += 1
      score += room.safetyScore / 10 + foodRating(room, []) / 5
      return { room, score }
    })
    .sort((a, b) => b.score - a.score)

  const top = scored.slice(0, 3).map(({ room }) => room)
  const picks = top.map((room) => ({
    room,
    reason: reasonFor(room, budget, needs, reviewCounts[room.id] ?? 0, foodRating(room, [])),
  }))

  let text: string
  if (budget !== null && area !== null) {
    text = `Best matches in ${area} around ${formatINR(budget)}:`
  } else if (budget !== null) {
    text = `Best rooms around ${formatINR(budget)}:`
  } else if (area !== null) {
    text = `Best rooms in ${area}:`
  } else {
    text = 'Top picks for your needs:'
  }

  return { role: 'advisor', text, picks }
}
