# Project memory

## Product intent & audience

- "Kanpur Room Finder" — web app helping students find rooms/PGs/hostels in Kanpur; features a rent calculator, room listings, and a free-ad posting form (owners post listings).
- Target audience: students in Kanpur; positioned as hackathon-ready demo.
- User wants to publish to GitHub under the account `gp2194249-arch`.
- Seven Kanpur areas recognized in listings/search (e.g. Kakadeo, Kalyanpur).

## Brand personality & voice

- Clear, practical, student-friendly tone; hackathon/demo-oriented.

## Visual design & UX direction

- Framework: Vite + React.
- Green accent color used for key badges and CTAs (Zero Brokerage badge, AI button, WhatsApp button).
- Floating circular "AI" chat button, bottom-right, opening an advisor chat panel.
- Room cards show: photo with green "Zero Brokerage" pill overlay, food quality rating (out of 5), student safety score (out of 10), latest review quote.
- Cards include "Rate & Review" (star picker + comment in a modal) and "Contact Owner" (reveals owner name/number; WhatsApp link + Call button, Call shown on phones).
- Pattern established: rule-based local recommendation engine (no backend AI) — parses budget/area/needs text, returns top 3 rooms with per-room reasons.

## Decisions, constraints & rationale

- AI advisor is rule-based/client-side (keyword matching on budget, area, needs like food/AC/WiFi/furnished) — sufficient for hackathon, no external API.
- Reviews and ratings persist in `localStorage`; review state lifted to listings level so scores update immediately across cards and the advisor.
- Advisor reads live listings state, so its recommendations reflect newly posted rooms and updated review scores.
- Owner contact added to the free-ad posting form (owner name field).
- GitHub publishing via Bolt's built-in GitHub integration; direct push from environment not possible. README added for repo presentation.

## Open questions & assumptions

- Data is browser-local (localStorage) — if multi-visitor sharing is needed, migration to a database was suggested but not decided.
- GitHub repo name and visibility (public/private) not specified.
- No styling library or UI framework chosen yet; deployment beyond GitHub not discussed.