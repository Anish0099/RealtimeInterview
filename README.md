# Realtime Interview Platform

A modern, real-time interview platform built with Next.js, shadcn/ui, MongoDB, Pusher.js, and WebRTC. Designed for seamless remote interviews with collaborative coding, video calls, and real-time chat.

## 🚀 Features

### Core Functionality
- **User Authentication**: Role-based login (Interviewer/Candidate)
- **Real-time Video Calls**: WebRTC-powered video communication
- **Collaborative IDE**: Live code editing with Monaco/CodeMirror
- **Real-time Chat**: Instant messaging during interviews
- **Session Management**: Create, join, and manage interview sessions

### Technical Stack
- **Frontend**: Next.js 14+ with TypeScript
- **UI Components**: shadcn/ui with Tailwind CSS
- **Database**: MongoDB with Mongoose
- **Real-time**: Pusher.js for live events
- **Video**: WebRTC for peer-to-peer calls
- **Testing**: Playwright for E2E tests

## 📋 Pages & Routes

### `/login`
- Email/password authentication
- Role selection (Interviewer/Candidate)
- Form validation and error handling
- Toast notifications for feedback

### `/dashboard`
- Session overview and management
- Create new sessions (Interviewer only)
- Join existing sessions
- Session status tracking (upcoming/live/ended)

### `/session/[id]`
- Video call interface with controls
- Collaborative code editor
- Real-time chat panel
- Session end functionality

## � Quick Start

### 1. Seed the Database
```bash
npm run seed
```

### 2. Start the Development Server
```bash
npm run dev
```

### 3. Login with Test Credentials
- **Interviewer**: `interviewer@test.com` / `password123`
- **Candidate**: `candidate@test.com` / `password123`

### 4. Test the Features
1. Login as interviewer and create a session
2. Login as candidate (in another browser/incognito) and join the session
3. Test video calls, collaborative coding, and chat

## ✅ **Implemented Features**

### 🔐 **Authentication (NextAuth.js)**
- ✅ Role-based login (Interviewer/Candidate)
- ✅ JWT sessions with role persistence
- ✅ Protected routes with middleware
- ✅ User registration API endpoint

### 💾 **MongoDB Database Integration**
- ✅ User management with bcrypt password hashing
- ✅ Session creation and management
- ✅ Real-time data persistence
- ✅ Chat logs and code snapshot storage

### 📹 **WebRTC Video Calling**
- ✅ Peer-to-peer video connections
- ✅ Audio/video controls (mute/unmute, camera toggle)
- ✅ WebRTC signaling via Pusher.js
- ✅ Connection status indicators
- ✅ Multiple participant support

### ⚡ **Real-time Features (Pusher.js)**
- ✅ Collaborative code editor with live sync
- ✅ Real-time chat messaging
- ✅ Presence detection and user status
- ✅ WebRTC signaling for video calls

## 🏗 **API Endpoints**

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/[...nextauth]` - NextAuth.js authentication

### Sessions
- `GET /api/sessions` - Fetch user sessions
- `POST /api/sessions` - Create new session
- `GET /api/sessions/[id]` - Get session details
- `PATCH /api/sessions/[id]` - Update session (join, end, update code)

### Real-time
- `POST /api/pusher/trigger` - Trigger Pusher events
- `POST /api/pusher/auth` - Authorize Pusher channels

## 🧪 Testing

### Run All Tests
```bash
# Run Playwright tests
npx playwright test

# Run tests with UI
npx playwright test --ui

# Run specific test file
npx playwright test tests/login.spec.ts
```

### Test Coverage
- **Smoke Tests**: Page loading and basic functionality
- **Login Tests**: Authentication flow and validation
- **Dashboard Tests**: Session management and navigation
- **Interview Room Tests**: Video, IDE, chat, and session end

## 🏗 Architecture

### Real-time Communication (Pusher.js)

**Channels:**
- `presence-session-{id}`: WebRTC signaling and participant management
- `private-editor-{id}`: Collaborative code synchronization
- `private-chat-{id}`: Real-time messaging

**Events:**
- `user-joined` / `user-left`: Participant tracking
- `editor-update`: Code synchronization
- `chat-message`: Message broadcasting
- `end-session`: Session termination

### Component Structure
```
src/
├── app/
│   ├── login/page.tsx
│   ├── dashboard/page.tsx
│   ├── session/[id]/page.tsx
│   └── api/pusher/
├── components/
│   ├── ui/ (shadcn/ui components)
│   ├── login-form.tsx
│   ├── navbar.tsx
│   ├── dashboard.tsx
│   └── interview-room.tsx
└── lib/
    ├── utils.ts
    └── pusher.ts
```

## 🎨 UI Components (shadcn/ui)

### Implemented Components
- **Form Elements**: Input, Button, Label, RadioGroup, Textarea
- **Layout**: Card, Tabs, Separator, ScrollArea
- **Feedback**: Badge, Toast (Sonner), Avatar
- **Navigation**: DropdownMenu
- **Data Display**: Table (planned for session logs)

### Design Principles
- Consistent Tailwind CSS styling
- Dark/light mode support
- Responsive design
- Accessibility-first approach

## 🔄 Development Workflow

1. **Plan**: Update requirements and specifications
2. **Scaffold**: Use shadcn/ui MCP for UI components
3. **Implement**: Add real-time features with Pusher.js
4. **Test**: Run Playwright MCP for automated testing
5. **Iterate**: Refine based on test results

## 🚧 Current Status

### ✅ Completed
- [x] Project setup and configuration
- [x] Authentication and login page
- [x] Dashboard with session management
- [x] Interview room with video/IDE/chat
- [x] Real-time communication setup
- [x] Core UI components
- [x] Comprehensive test suite

### 🔄 In Progress
- [ ] MongoDB integration for session persistence
- [ ] WebRTC signaling implementation
- [ ] Code execution sandbox
- [ ] User authentication with NextAuth

### 📋 Planned
- [ ] Session recording and playback
- [ ] Advanced code editor features
- [ ] Performance optimizations
- [ ] Mobile responsiveness
- [ ] Deployment configuration

## 🤝 Contributing

1. Follow the established component patterns
2. Use shadcn/ui for all UI elements
3. Write tests for new features
4. Update documentation as needed

## 📄 License

MIT License - see LICENSE file for details.

---

**Built with ❤️ using Next.js, shadcn/ui, and modern web technologies.**
