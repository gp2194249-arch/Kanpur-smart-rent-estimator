import { useEffect, useRef, useState } from 'react'
import { advisorReply, type ChatMessage } from './advisor'
import { formatINR } from './pricing'
import { loadRooms, loadReviews } from './listings'

export default function AdvisorChat() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'advisor',
      text: "Hi! I'm your AI Hostel Advisor. Tell me your budget, area, and needs (e.g. \"PG in Kakadeo under 8000 with food\") and I'll find the best rooms for you.",
    },
  ])
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, open])

  const send = () => {
    const text = input.trim()
    if (!text) return
    const currentRooms = loadRooms()
    const allReviews = loadReviews()
    const reviewCounts: Record<string, number> = {}
    for (const [id, list] of Object.entries(allReviews)) reviewCounts[id] = list.length
    const userMsg: ChatMessage = { role: 'user', text }
    const reply = advisorReply(text, currentRooms, reviewCounts)
    setMessages((prev) => [...prev, userMsg, reply])
    setInput('')
  }

  return (
    <>
      {open && (
        <div className="advisor-panel">
          <div className="advisor-header">
            <span className="advisor-dot" />
            AI Hostel Advisor
            <button className="advisor-close" onClick={() => setOpen(false)} aria-label="Close chat">×</button>
          </div>

          <div className="advisor-messages" ref={listRef}>
            {messages.map((m, i) =>
              m.role === 'user' ? (
                <div key={i} className="msg msg-user">{m.text}</div>
              ) : (
                <div key={i} className="msg msg-advisor">
                  <p>{m.text}</p>
                  {m.picks && m.picks.length > 0 && (
                    <div className="msg-picks">
                      {m.picks.map(({ room, reason }) => (
                        <div key={room.id} className="msg-pick">
                          <div className="msg-pick-head">
                            <strong>{room.roomType}</strong>
                            <span>{room.area}</span>
                            <span className="msg-pick-rent">{formatINR(room.rent)}/mo</span>
                          </div>
                          <p className="msg-pick-reason">{reason}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ),
            )}
          </div>

          <div className="advisor-input-row">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              placeholder="e.g. PG in Kalyanpur under 8000 with food"
              aria-label="Ask the AI advisor"
            />
            <button onClick={send} aria-label="Send">Send</button>
          </div>
        </div>
      )}

      <button className="advisor-fab" onClick={() => setOpen((o) => !o)} aria-label="Open AI Hostel Advisor">
        {open ? '×' : 'AI'}
      </button>
    </>
  )
}
