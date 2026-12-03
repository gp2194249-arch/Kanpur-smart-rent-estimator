import { useMemo, useState } from 'react'
import {
  AREAS,
  AMENITIES,
  ROOM_TYPES,
  estimateRent,
  checkFairPrice,
  formatINR,
  type Area,
  type RoomType,
  type Amenity,
} from './pricing'
import { useRooms, useReviews, foodRating, phoneDigits, type RoomListing, type Review } from './listings'
import RoomIllustration from './RoomIllustration'
import AdvisorChat from './AdvisorChat'

function SectionCard({ children }: { children: React.ReactNode }) {
  return <div className="card">{children}</div>
}

function RentCalculator() {
  const [area, setArea] = useState<Area>('Kakadeo')
  const [roomType, setRoomType] = useState<RoomType>('1BHK')
  const [amenities, setAmenities] = useState<Amenity[]>([])
  const [brokerRent, setBrokerRent] = useState('')

  const estimate = useMemo(() => estimateRent(area, roomType, amenities), [area, roomType, amenities])
  const brokerValue = Number(brokerRent)
  const fairCheck = brokerRent !== '' && brokerValue > 0 ? checkFairPrice(brokerValue, estimate) : null

  const toggleAmenity = (a: Amenity) => {
    setAmenities((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]))
  }

  const verdictLabel: Record<string, { badge: string; cls: string; note: string }> = {
    fair: { badge: 'FAIR', cls: 'verdict-fair', note: 'This rent is right in the expected range.' },
    'slightly-high': { badge: 'SLIGHTLY HIGH', cls: 'verdict-slightly', note: 'A bit above market — try negotiating down.' },
    overpriced: { badge: 'OVERPRICED', cls: 'verdict-over', note: 'Well above market. Negotiate hard or walk away.' },
    'great-deal': { badge: 'GREAT DEAL', cls: 'verdict-great', note: 'Below market — grab it quickly!' },
  }

  return (
    <SectionCard>
      <h2>AI Rent Calculator</h2>
      <p className="muted">Pick your area, room type and amenities to see the real monthly rent in Kanpur.</p>

      <div className="field-group">
        <label>Area</label>
        <div className="chips">
          {AREAS.map((a) => (
            <button
              key={a}
              className={a === area ? 'chip active' : 'chip'}
              onClick={() => setArea(a)}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      <div className="field-group">
        <label>Room Type</label>
        <div className="chips">
          {ROOM_TYPES.map((t) => (
            <button
              key={t}
              className={t === roomType ? 'chip active' : 'chip'}
              onClick={() => setRoomType(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="field-group">
        <label>Amenities</label>
        <div className="chips">
          {AMENITIES.map((a) => (
            <button
              key={a}
              className={amenities.includes(a) ? 'chip active' : 'chip'}
              onClick={() => toggleAmenity(a)}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      <div className="estimate-box">
        <div className="estimate-main">
          <span className="estimate-label">Estimated Monthly Rent</span>
          <span className="estimate-value">{formatINR(estimate.fair)}</span>
          <span className="estimate-range">
            Typical range: {formatINR(estimate.low)} – {formatINR(estimate.high)}
          </span>
        </div>
      </div>

      <div className="divider" />

      <h3>Fair Price Check</h3>
      <p className="muted">Enter what a broker is quoting to see if it is fair or overpriced.</p>

      <div className="broker-row">
        <input
          type="number"
          placeholder="Broker's quoted rent, e.g. 9500"
          value={brokerRent}
          onChange={(e) => setBrokerRent(e.target.value)}
          className="broker-input"
          aria-label="Broker quoted rent"
        />
        {brokerRent !== '' && <span className="currency">₹</span>}
      </div>

      {fairCheck && (
        <div className={`verdict ${verdictLabel[fairCheck.verdict].cls}`}>
          <div className="verdict-head">
            <span className={`badge ${verdictLabel[fairCheck.verdict].cls}-badge`}>
              {verdictLabel[fairCheck.verdict].badge}
            </span>
            {fairCheck.diffPercent !== 0 && (
              <span className="diff">
                {fairCheck.diffPercent > 0 ? '+' : ''}
                {fairCheck.diffPercent}% vs fair price
              </span>
            )}
          </div>
          <p>{verdictLabel[fairCheck.verdict].note}</p>
        </div>
      )}
      {brokerRent !== '' && brokerValue <= 0 && (
        <p className="muted">Enter a valid rent amount.</p>
      )}
    </SectionCard>
  )
}

function RoomCard({
  room,
  onRemove,
  getReviews,
  addReview,
}: {
  room: RoomListing
  onRemove: (id: string) => void
  getReviews: (roomId: string) => Review[]
  addReview: (roomId: string, review: Review) => void
}) {
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [showContact, setShowContact] = useState(false)
  const [rating, setRating] = useState(5)
  const [reviewText, setReviewText] = useState('')

  const roomReviews = getReviews(room.id)
  const food = foodRating(room, roomReviews)
  const foodDisplay = room.amenities.includes('Food') ? `${food}/5` : 'N/A'

  const submitReview = (e: React.FormEvent) => {
    e.preventDefault()
    addReview(room.id, { rating, text: reviewText.trim(), at: Date.now() })
    setReviewText('')
    setRating(5)
    setShowReviewForm(false)
  }

  const digits = phoneDigits(room.contact)

  return (
    <div className="card room-card">
      <div className="room-thumb-wrap">
        <RoomIllustration roomType={room.roomType} />
        <span className="room-type-pill">{room.roomType}</span>
        {room.zeroBrokerage && <span className="brokerage-badge">Zero Brokerage</span>}
      </div>
      <div className="room-body">
        <div className="room-top">
          <span className="room-type">{room.roomType}</span>
          <span className="room-area">{room.area}</span>
        </div>
        <span className="room-rent">{formatINR(room.rent)}/mo</span>
        <div className="room-amenities">
          {room.amenities.length === 0 ? (
            <span className="muted">Basic</span>
          ) : (
            room.amenities.map((a) => (
              <span key={a} className="tag">{a}</span>
            ))
          )}
        </div>
        <div className="score-row">
          <span className="score" title="Food quality rating">
            Food: {foodDisplay}
          </span>
          <span className="score" title="Student safety score">
            Safety: {room.safetyScore}/10
          </span>
        </div>
        {roomReviews.length > 0 && (
          <div className="review-preview">
            "{roomReviews[0].text || 'No comment'}" — student
          </div>
        )}
        <div className="room-actions">
          <button className="btn-action" onClick={() => setShowReviewForm((s) => !s)}>
            Rate &amp; Review
          </button>
          <button className="btn-action btn-whatsapp" onClick={() => setShowContact((s) => !s)}>
            Contact Owner
          </button>
        </div>

        {showContact && (
          <div className="contact-box">
            <strong>{room.ownerName}</strong>
            <span>{room.contact}</span>
            <div className="contact-links">
              {digits && (
                <a
                  className="btn-wa"
                  href={`https://wa.me/${digits}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp
                </a>
              )}
              {digits && (
                <a className="btn-call" href={`tel:${digits}`}>
                  Call
                </a>
              )}
            </div>
          </div>
        )}

        {showReviewForm && (
          <form className="review-form" onSubmit={submitReview}>
            <div className="star-row">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  type="button"
                  key={n}
                  className={n <= rating ? 'star on' : 'star'}
                  onClick={() => setRating(n)}
                  aria-label={`${n} star${n > 1 ? 's' : ''}`}
                >
                  ★
                </button>
              ))}
              <span className="star-val">{rating}/5</span>
            </div>
            <textarea
              placeholder="Share your experience..."
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              rows={2}
            />
            <button type="submit" className="btn-primary btn-small">Submit Review</button>
          </form>
        )}

        {room.id.startsWith('user-') && (
          <button className="btn-remove" onClick={() => onRemove(room.id)}>
            Remove
          </button>
        )}
      </div>
    </div>
  )
}

function RoomListings() {
  const { rooms, addRoom, removeRoom } = useRooms()
  const { getReviews, addReview } = useReviews()
  const [showForm, setShowForm] = useState(false)
  const [area, setArea] = useState<Area>('Kakadeo')
  const [roomType, setRoomType] = useState<RoomType>('1BHK')
  const [rent, setRent] = useState('')
  const [contact, setContact] = useState('')
  const [ownerName, setOwnerName] = useState('')
  const [amenities, setAmenities] = useState<Amenity[]>([])
  const [filterArea, setFilterArea] = useState<'All' | Area>('All')

  const toggleAmenity = (a: Amenity) => {
    setAmenities((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]))
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const rentNum = Number(rent)
    if (!rentNum || rentNum <= 0) return
    addRoom({
      area,
      roomType,
      rent: rentNum,
      contact,
      amenities,
      ownerName: ownerName.trim() || 'Owner',
      zeroBrokerage: true,
      baseFoodRating: 0,
      safetyScore: 8,
    })
    setRent('')
    setContact('')
    setOwnerName('')
    setAmenities([])
    setShowForm(false)
  }

  const visible = filterArea === 'All' ? rooms : rooms.filter((r) => r.area === filterArea)

  return (
    <div>
      <div className="listings-header">
        <h2>Room Listings</h2>
        <button className="btn-primary" onClick={() => setShowForm((s) => !s)}>
          {showForm ? 'Close' : 'Post Free Ad'}
        </button>
      </div>

      {showForm && (
        <form className="card ad-form" onSubmit={submit}>
          <h3>Post Your Room — Free</h3>
          <div className="form-grid">
            <label>
              Area
              <select value={area} onChange={(e) => setArea(e.target.value as Area)}>
                {AREAS.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </label>
            <label>
              Room Type
              <select value={roomType} onChange={(e) => setRoomType(e.target.value as RoomType)}>
                {ROOM_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              Monthly Rent (₹)
              <input
                type="number"
                min="1000"
                placeholder="8000"
                value={rent}
                onChange={(e) => setRent(e.target.value)}
                required
              />
            </label>
            <label>
              Owner Name
              <input
                type="text"
                placeholder="Mr. Sharma"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
              />
            </label>
            <label>
              Contact Number
              <input
                type="tel"
                placeholder="98765 43210"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
              />
            </label>
          </div>
          <div className="chips">
            {AMENITIES.map((a) => (
              <button
                type="button"
                key={a}
                className={amenities.includes(a) ? 'chip active' : 'chip'}
                onClick={() => toggleAmenity(a)}
              >
                {a}
              </button>
            ))}
          </div>
          <button type="submit" className="btn-primary">Publish Ad</button>
        </form>
      )}

      <div className="filter-row">
        {(['All', ...AREAS] as const).map((a) => (
          <button
            key={a}
            className={filterArea === a ? 'chip small active' : 'chip small'}
            onClick={() => setFilterArea(a)}
          >
            {a}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="muted">No rooms in this area yet — post a free ad!</p>
      ) : (
        <div className="room-grid">
          {visible.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              onRemove={removeRoom}
              getReviews={getReviews}
              addReview={addReview}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default function App() {
  return (
    <div className="page">
      <header className="hero">
        <h1>Kanpur Room Finder</h1>
        <p>Smart rent estimator &amp; room finder for students and families.</p>
      </header>
      <main className="container">
        <RentCalculator />
        <RoomListings />
      </main>
      <footer className="footer">
        Built for GDG PromptWars x Kanpur
      </footer>
      <AdvisorChat />
    </div>
  )
}
