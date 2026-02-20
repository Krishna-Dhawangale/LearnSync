# 🎓 React Study Timer Component Guide

## Overview

A production-ready React Study Timer component for the LearnSync platform. Features a timestamp-accurate timer, subject/topic selection, pause/resume functionality, and quiz score tracking.

## 📦 Components Created

### 1. **StudyTimer.jsx** (Main Component)
The core timer component with all functionality.

**Features:**
- ✅ Subject and topic selection via dropdown/input
- ✅ Difficulty level selector (easy, medium, hard)
- ✅ Timestamp-based timer (accurate even when tab loses focus)
- ✅ Start, Pause, Resume, Stop buttons
- ✅ Real-time elapsed time display (mm:ss format)
- ✅ Minimum 1-minute requirement
- ✅ Quiz score modal on stop
- ✅ API integration for saving sessions
- ✅ Toast notifications for feedback

**Key Props:**
```javascript
<StudyTimer userId="user123" />
```

### 2. **QuizScoreModal.jsx**
Modal dialog for entering optional quiz score.

**Props:**
```javascript
<QuizScoreModal 
  isOpen={boolean}
  onClose={() => void}
  onSubmit={(quizScore) => void}
  isLoading={boolean}
/>
```

**Features:**
- Input validation (0-100 range)
- Optional score entry
- Error messages
- Loading state

### 3. **Toast.jsx**
Toast notification system with success, error, info, and warning types.

**Components:**
- `Toast` - Individual toast notification
- `ToastContainer` - Display all active toasts

**Usage:**
```javascript
const { addToast } = useToast();
addToast('Success!', 'success', 3000);
```

### 4. **ToastContext.js**
React Context for managing toast state globally.

### 5. **useToast Hook**
Custom hook for accessing toast functionality.

```javascript
const { toasts, addToast, removeToast } = useToast();
```

### 6. **api.js**
API service for backend communication.

**Functions:**
- `createStudySession(sessionData)` - Save a study session
- `getUserSessions(userId)` - Get user's sessions
- `getDashboard(userId)` - Get analytics
- `getMastery(userId)` - Get topic mastery
- `getWeakTopics(userId)` - Get weak topics
- `getPrediction(userId)` - Get exam prediction

---

## 🔧 Installation

### Step 1: Install Dependencies

```bash
cd client
npm install tailwindcss postcss autoprefixer axios
```

### Step 2: Setup Tailwind CSS

The necessary files are already configured:
- `tailwind.config.js`
- `postcss.config.js`
- `src/index.css`

### Step 3: Import in App

The App.js is already updated with:
```javascript
import { ToastProvider } from './context/ToastContext';
import ToastContainer from './components/Toast';
import StudyTimer from './components/StudyTimer';

function App() {
  return (
    <ToastProvider>
      <div className="App">
        <StudyTimer userId="user123" />
        <ToastContainer />
      </div>
    </ToastProvider>
  );
}
```

---

## 📊 Component Architecture

```
App
├── ToastProvider (Context)
│   ├── StudyTimer
│   │   ├── QuizScoreModal
│   │   └── useToast (hook)
│   │
│   └── ToastContainer
│       └── Toast (individual)
```

---

## ⏱️ Timer Implementation

The timer uses **timestamp-based calculation** instead of simple setInterval counters, ensuring accuracy even when the tab loses focus.

### How It Works

```javascript
// Store timestamps, not counters
const [startTime, setStartTime] = useState(null);      // When user clicked Start
const [pausedTime, setPausedTime] = useState(null);    // When user clicked Pause
const [totalPausedDuration, setTotalPausedDuration] = useState(0); // Total paused time

// Calculate elapsed using timestamps
const calculateElapsedSeconds = () => {
  if (!startTime) return 0;
  
  const now = Date.now();
  if (isRunning) {
    return Math.floor((now - startTime - totalPausedDuration) / 1000);
  } else if (pausedTime) {
    return Math.floor((pausedTime - startTime - totalPausedDuration) / 1000);
  }
  return 0;
};
```

### Advantages

✅ **Accurate**: Uses actual time, not counter  
✅ **Focus resistant**: Works correctly if tab loses focus  
✅ **Network safe**: Timestamp-based, not affected by latency  
✅ **Efficient**: Uses requestAnimationFrame for smooth updates  

---

## 🎯 User Flow

1. **Select Subject & Topic**
   - Choose from predefined subjects or type custom topic
   - Select difficulty (easy, medium, hard)

2. **Start Timer**
   - Click "Start" button
   - Timer begins counting with accurate timestamp

3. **Manage Session**
   - **Pause**: Temporarily stop timer (can resume later)
   - **Resume**: Continue from paused time
   - **Stop**: End session and open quiz score modal

4. **Save Session**
   - Modal appears on stop
   - Optionally enter quiz score (0-100)
   - Click "Save Session" to store in database
   - Toast notification confirms save

---

## 🎨 Styling with Tailwind

The component uses Tailwind CSS for:
- Responsive design (mobile-first)
- Color scheme (blue/indigo gradient)
- Button states (hover, disabled, active)
- Form elements (inputs, selects)
- Modal overlays
- Toast animations

### Responsive Breakpoints

- **Mobile**: Full width with stacked buttons
- **Tablet/Desktop**: Grid layout with 4 columns for buttons

---

## ⚙️ State Management

### Timer State
```javascript
{
  isRunning: boolean,        // Is timer active?
  startTime: number|null,    // Timestamp when started
  pausedTime: number|null,   // Timestamp when paused
  totalPausedDuration: number,  // Total pause duration
  elapsedSeconds: number     // Display value (calculated)
}
```

### Form State
```javascript
{
  subject: string,           // Selected subject
  topic: string,            // Custom topic
  difficulty: string        // easy | medium | hard
}
```

### Modal State
```javascript
{
  showModal: boolean,        // Show quiz score modal?
  isLoading: boolean         // Saving to API?
}
```

---

## 🔌 API Integration

### Create Study Session

**Request:**
```javascript
POST /api/sessions
{
  userId: "user123",
  subject: "Mathematics",
  topic: "Algebra",
  studyMinutes: 45,          // Calculated from elapsed time
  difficulty: "medium",
  quizScore: 88              // Optional
}
```

**Response:**
```javascript
{
  success: true,
  message: "Study session saved successfully",
  data: { /* session object */ }
}
```

### Error Handling

```javascript
try {
  const response = await createStudySession(sessionData);
  if (response.success) {
    // Show success toast
  }
} catch (error) {
  // Show error toast
}
```

---

## 📱 UI Breakdown

### Header Section
- Title: "Study Timer"
- Subtitle: "Track your focused learning sessions"

### Form Section
- Subject dropdown (predefined options)
- Topic text input
- Difficulty radio buttons

### Timer Display
- Large blue gradient card
- Time in `MM:SS` format
- Secondary display in words (e.g., "45 min 30 sec")

### Control Buttons
- **Start**: Green, enabled when subject/topic selected
- **Pause**: Yellow, enabled when running
- **Resume**: Blue, enabled when paused
- **Stop**: Red, enabled when ≥60 seconds elapsed

### Status Message
- Dynamic status based on timer state
- Warning for sessions < 1 minute

### Info Card
- Features summary
- Tips for users

---

## 🧪 Testing the Component

### Test Scenario 1: Basic Timer
1. Select "Mathematics" and "Algebra"
2. Click "Start"
3. Wait 30 seconds
4. Click "Pause"
5. Click "Resume"
6. Click "Stop" (after 1 minute total)
7. Enter quiz score in modal
8. Click "Save Session"
9. Verify toast notification

### Test Scenario 2: Focus Loss
1. Start timer
2. Switch to another tab
3. Wait 30 seconds
4. Return to app
5. Verify timer is still accurate

### Test Scenario 3: Validation
1. Try to stop session < 1 minute
2. Verify error toast appears
3. Enter invalid quiz score (>100)
4. Verify validation error in modal

---

## 🔐 Security Considerations

### Input Validation
- Subject and topic required before starting
- Quiz score validated (0-100)
- Study minutes validated (≥ 60)
- All inputs trimmed of whitespace

### API Safety
- Uses axios with error handling
- Environment variable for API URL
- Proper error messages to user

### Token Security
- Ready for JWT authentication (add auth headers to api.js)

---

## 📈 Future Enhancements

1. **Authentication**
   - Add JWT token support
   - User login/register

2. **Advanced Features**
   - Study streak tracking
   - Goal setting
   - Pomodoro timer option
   - Sound notifications

3. **Analytics**
   - Display past sessions
   - View mastery scores
   - Exam predictions

4. **Offline Support**
   - Service workers
   - IndexedDB caching
   - Sync on reconnect

5. **Performance**
   - Code splitting
   - Lazy loading
   - Memoization

---

## 📝 Environment Variables

Create `.env` in client folder:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd client
npm install
```

### 2. Start Development Server
```bash
npm start
```

The app will open at `http://localhost:3000`

### 3. Ensure Backend is Running
```bash
cd ../server
npm run dev
```

Backend runs at `http://localhost:5000`

---

## 📚 File Structure

```
client/
├── src/
│   ├── components/
│   │   ├── StudyTimer.jsx          # Main timer component
│   │   ├── QuizScoreModal.jsx      # Quiz score modal
│   │   └── Toast.jsx               # Toast notifications
│   ├── context/
│   │   └── ToastContext.js         # Toast context
│   ├── hooks/
│   │   └── useToast.js             # useToast hook
│   ├── services/
│   │   └── api.js                  # API client
│   ├── App.js                      # Updated with ToastProvider
│   ├── App.css                     # Minimal CSS
│   ├── index.js                    # Updated to import index.css
│   └── index.css                   # Tailwind CSS
├── public/
│   └── index.html
├── tailwind.config.js              # Tailwind configuration
├── postcss.config.js               # PostCSS configuration
├── package.json                    # Updated dependencies
└── REACT_COMPONENT_GUIDE.md        # This file
```

---

## 🐛 Troubleshooting

### Timer Not Updating
- Ensure `requestAnimationFrame` is running
- Check browser console for errors
- Verify `isRunning` state is true

### Toast Not Showing
- Confirm `ToastProvider` wraps app
- Check `ToastContainer` is rendered
- Verify `useToast` hook used inside provider

### API Calls Failing
- Ensure backend is running on port 5000
- Check `REACT_APP_API_URL` environment variable
- Verify network tab in DevTools

### Styling Issues
- Ensure Tailwind CSS is installed
- Check `postcss.config.js` exists
- Verify `src/index.css` imported in `index.js`

---

## 🎉 Summary

You now have a complete, production-ready React Study Timer component featuring:

✅ Timestamp-accurate timer  
✅ Pause/Resume functionality  
✅ Subject/topic selection  
✅ Difficulty levels  
✅ Optional quiz scoring  
✅ API integration  
✅ Toast notifications  
✅ Responsive Tailwind CSS design  
✅ Error handling  
✅ Clean component architecture  

**Ready to integrate with your LearnSync backend! 🚀**
