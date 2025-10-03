# Implementation Plan for Realtime Interview Platform

## 1. Project Setup
- [ ] Initialize Next.js project and configure TypeScript
- [ ] Set up Tailwind CSS
- [ ] Install shadcn/ui and configure
- [ ] Set up MongoDB connection
- [ ] Integrate Pusher.js for realtime events
- [ ] Prepare Playwright MCP for testing

## 2. Authentication & Login Page (/login)
- [ ] Create login page route
- [ ] UI: Email field (`Input`), Password field (`Input`), Role selection (`RadioGroup`), Login button (`Button`)
- [ ] Authenticate user against MongoDB
- [ ] Save role in session
- [ ] Show error toast (`Toast`) on failure
- [ ] Redirect to dashboard on success

**shadcn/ui components:**
- Input, Button, RadioGroup, Toast

## 3. Dashboard Page (/dashboard)
- [ ] Create dashboard route
- [ ] UI: Navbar (`Navbar`), Session cards (`Card`), Create Session button (`Button`)
- [ ] List sessions with status (upcoming/live/ended)
- [ ] Interviewer: Create session (generate ID, save in DB)
- [ ] Candidate: Join session via link
- [ ] Logout functionality

**shadcn/ui components:**
- Navbar, Card, Button, Avatar, DropdownMenu, Badge

## 4. Interview Room (/session/:id)
- [ ] Create session room route
- [ ] UI Layout: Left (Video call), Right (Collaborative IDE), Bottom (Chat + End Session button)
- [ ] Video call: WebRTC integration, signaling via Pusher (use `Video` component)
- [ ] Collaborative IDE: Monaco/CodeMirror integration, sync code via Pusher
- [ ] Chat: Real-time chat via Pusher
- [ ] End session: Save logs/code to MongoDB, redirect to dashboard

**shadcn/ui components:**
- Video (custom or wrapper), Button, Tabs, Textarea, ScrollArea, Separator, Sheet, Tooltip

## 5. Realtime Communication (Pusher.js)
- [ ] Set up presence and private channels for session, editor, and chat
- [ ] Implement event handlers: user-joined, user-left, editor-update, chat-message, end-session

## 6. Component Development
- [ ] Navbar (logo, profile, logout)
- [ ] Button (primary, secondary, destructive)
- [ ] Card (session display)
- [ ] IDE component (Monaco/CodeMirror wrapper)
- [ ] Video component (WebRTC)
- [ ] Chat component (messages list + input)

**shadcn/ui components:**
- Navbar, Button, Card, Avatar, Input, Textarea, ScrollArea, Tooltip, Sheet, Tabs, Badge, Toast

## 7. Testing (Playwright MCP)
- [ ] Write smoke tests for all pages
- [ ] Test login (valid/invalid)
- [ ] Test dashboard (create/join session, session status)
- [ ] Test interview room (video, IDE sync, chat, session end)

## 8. Polish & Documentation
- [ ] Update requirements/spec as features evolve
- [ ] Add README and usage instructions
- [ ] Refactor and clean up code

---

**Note:**
- For each UI step, always use shadcn/ui components as listed.
- Use Tailwind CSS for all custom styling.
- Use assets from `/public/icons` and `/public/images` as needed.
