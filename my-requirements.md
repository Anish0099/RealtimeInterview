# Realtime Interview Platform - Specifications

## Overview
Build a realtime interview platform where:
- *Stack*: Next.js + shadcn UI for frontend, MongoDB for DB, Pusher.js for realtime events, WebRTC for video calls, Playwright MCP for testing.
- *Goal*: Interviewers and candidates can join a session, talk over video, write code collaboratively in an IDE, and chat in realtime.

---

## Pages and Routes

### 1. Login Page (/login)
*UI Requirements*
- Email field
- Password field
- Role selection: Interviewer / Candidate
- Login button

*Functionality*
- Authenticate against MongoDB
- Save role in session
- On success → redirect to /dashboard
- On failure → show error toast

---

### 2. Dashboard Page (/dashboard)
*UI Requirements*
- Navbar with logo, profile, logout
- List of sessions in cards
- Button: "Create Session" (for interviewer only)

*Functionality*
- Interviewer can create session → generates session ID, saves in DB
- Candidate can join session via link
- Sessions show status: upcoming / live / ended

---

### 3. Interview Room (/session/:id)
*UI Layout*
- Left: Video call window (2 participants)
- Right: Collaborative IDE (Monaco/CodeMirror)
- Bottom: Chat panel + End Session button

*Functionality*
- *Video Call*
  - WebRTC based
  - Signaling handled with Pusher presence channel
  - Features: join, leave, mute/unmute, toggle camera
- *Collaborative IDE*
  - Sync code with Pusher private channel
  - Run button → executes code and shows output
- *Chat*
  - Real-time text chat via Pusher private channel
- *Session End*
  - On end → save chat logs + code in MongoDB
  - Redirect both users to dashboard

---

## Realtime Communication (Pusher.js)

### Channels
- presence-session-{id} → manage participants & WebRTC signaling
- private-editor-{id} → sync code editor
- private-chat-{id} → sync chat messages

### Events
- user-joined / user-left
- editor-update
- chat-message
- end-session

---

## Components (shadcn UI)
- Navbar (logo, profile, logout)
- Button (primary, secondary, destructive)
- Card (for sessions on dashboard)
- IDE component (Monaco editor wrapper)
- Video component (WebRTC)
- Chat component (messages list + input box)

---

## Testing Requirements (Playwright MCP)

### Smoke Tests
- All pages load successfully
- Navbar buttons are interactive

### Login Tests
- Valid login → redirect to dashboard
- Invalid login → error toast visible

### Dashboard Tests
- Interviewer can create a session
- Candidate can join a session via link
- Sessions displayed with correct status

### Interview Room Tests
- *Video*
  - Both participants see and hear each other
  - Mute/unmute works
- *IDE*
  - When interviewer types, candidate sees changes within 200ms
  - Run button executes code and displays output
- *Chat*
  - Messages appear instantly for both users
- *Session End*
  - Logs saved in DB
  - Dashboard shows ended session logs

---

## Development Flow
1. Update this specifications.md for new features or UI changes.
2. Run *shadcn MCP* to scaffold UI components/pages.
3. Implement realtime channels with *Pusher.js*.
4. Run *Playwright MCP* to auto-generate and execute UI + functionality tests.
5. Fix failing tests, refine spec, repeat.