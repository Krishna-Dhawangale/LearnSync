# 🚀 React Study Timer - Quick Start Guide

## What's Been Created

A **production-ready React Study Timer component** with:

✅ Timestamp-accurate timer (even when tab loses focus)  
✅ Subject & topic selection  
✅ Difficulty levels (easy, medium, hard)  
✅ Start, Pause, Resume, Stop buttons  
✅ Quiz score modal on session stop  
✅ API integration with backend  
✅ Toast notifications  
✅ Tailwind CSS responsive design  
✅ Clean, modular component structure  

---

## 📁 Files Created

### Components
- `src/components/StudyTimer.jsx` - Main timer component
- `src/components/QuizScoreModal.jsx` - Quiz score input modal
- `src/components/Toast.jsx` - Toast notification system

### Context & Hooks
- `src/context/ToastContext.js` - Global toast state
- `src/hooks/useToast.js` - Custom hook for toasts

### Services
- `src/services/api.js` - Backend API client

### Configuration
- `tailwind.config.js` - Tailwind CSS config
- `postcss.config.js` - PostCSS config
- `src/index.css` - Tailwind directives

### Updated Files
- `src/App.js` - Now uses StudyTimer component
- `src/index.js` - Imports index.css
- `package.json` - Added Tailwind dependencies

### Documentation
- `REACT_COMPONENT_GUIDE.md` - Comprehensive guide

---

## ⚡ Quick Setup

### 1. Install Dependencies
```bash
cd client
npm install
```

This installs Tailwind CSS and other dependencies.

### 2. Create .env File (Optional)
```bash
# .env
REACT_APP_API_URL=http://localhost:5000/api
```

### 3. Start Development Server
```bash
npm start
```

App opens at `http://localhost:3000`

### 4. Ensure Backend is Running
```bash
cd ../server
npm install
npm run dev
```

Backend runs at `http://localhost:5000`

---

## 🎯 How to Use

### 1. Select Subject and Topic
- Choose from dropdown (Mathematics, Physics, Chemistry, etc.)
- Or type a custom topic
- Select difficulty: Easy, Medium, or Hard

### 2. Start the Timer
- Click "Start" button
- Timer begins counting in real-time

### 3. Manage Your Session
- **Pause**: Temporarily stop
- **Resume**: Continue after pause
- **Stop**: End session (requires ≥1 minute)

### 4. Save with Quiz Score
- Modal appears when stopping
- Optionally enter quiz score (0-100)
- Click "Save Session"
- Success toast confirms save

---

## ⏱️ Timer Features

### Timestamp-Based Accuracy
- Not a simple counter
- Uses actual timestamps to calculate elapsed time
- Accurate even if tab loses focus
- Correct after pause/resume

### Real-Time Updates
- Uses `requestAnimationFrame` for smooth updates
- Display format: `MM:SS` (e.g., `45:30`)
- Shows secondary format (e.g., "45 min 30 sec")

### Validation
- Requires subject and topic
- Minimum 1 minute to save
- Quiz score must be 0-100
- Clear error messages

---

## 🔗 API Integration

### Automatic Backend Communication

When you save a session, it sends:

```javascript
POST /api/sessions
{
  userId: "user123",
  subject: "Mathematics",
  topic: "Algebra",
  studyMinutes: 45,
  difficulty: "medium",
  quizScore: 88  // Optional
}
```

Backend responds with success/error status.

---

## 🎨 UI Walkthrough

### Form Section (Top)
- Subject dropdown with common subjects
- Topic text input for custom topics
- Difficulty radio buttons (easy/medium/hard)
- Disabled while timer is running

### Timer Display (Center)
- Large blue gradient card
- Big timer number (`MM:SS` format)
- Secondary time description
- Centered and prominent

### Control Buttons (Bottom)
- 4 buttons in responsive grid
- **Start** (Green) - If subject/topic selected
- **Pause** (Yellow) - If timer running
- **Resume** (Blue) - If timer paused
- **Stop** (Red) - If ≥1 minute elapsed

### Status Message
- Shows current state (running/paused)
- Warns if session < 1 minute

### Features Info Card
- Summary of key features
- Quick reference for users

---

## 📊 Component Tree

```
App
└── ToastProvider
    ├── StudyTimer
    │   ├── Form (subject, topic, difficulty)
    │   ├── Timer Display
    │   ├── Control Buttons
    │   └── QuizScoreModal
    │       └── (only shows when stopping)
    └── ToastContainer
        └── Toast (individual notifications)
```

---

## 🧪 Test It Out

### Basic Flow
1. Open app in browser
2. Select "Mathematics" from Subject
3. Type "Algebra" in Topic
4. Click "Start"
5. Wait 30-60 seconds
6. Click "Stop"
7. Enter quiz score (e.g., 85)
8. Click "Save Session"
9. See success toast appear

### Test Pause/Resume
1. Start timer
2. After 10 seconds, click "Pause"
3. Wait 20 seconds (timer should stay paused)
4. Click "Resume"
5. Timer should continue from where it paused

### Test Tab Focus Loss
1. Start timer
2. Switch to another tab/app
3. Wait 30 seconds
4. Return to app
5. Timer should be accurate (not affected by focus loss)

---

## 🔧 Configuration

### Backend API URL
Edit `.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

Defaults to `http://localhost:5000/api` if not set.

### User ID
Currently hardcoded as `"user123"`. To use dynamic user:

```javascript
// In App.js
<StudyTimer userId={currentUser.id} />
```

---

## ⚙️ Available Scripts

```bash
npm start      # Start development server
npm build      # Build for production
npm test       # Run tests
npm eject      # Eject from react-scripts
```

---

## 🎬 Getting Started Checklist

- [ ] Install dependencies: `npm install`
- [ ] Backend running on `localhost:5000`
- [ ] Start client: `npm start`
- [ ] Browser opens to `localhost:3000`
- [ ] Create a study session
- [ ] Verify it saves to MongoDB
- [ ] Check success toast appears

---

## 📚 Learn More

- See `REACT_COMPONENT_GUIDE.md` for comprehensive documentation
- Check `src/components/StudyTimer.jsx` for detailed code comments
- Review `src/services/api.js` for API integration

---

## 🚨 Troubleshooting

### Port Already in Use
```bash
# If port 3000 is used
# Press 'y' when prompted to use another port
```

### Dependencies Not Installed
```bash
npm install
# If issues persist:
rm -rf node_modules
npm install
```

### Backend Connection Error
- Ensure server is running: `npm run dev` in server folder
- Check `REACT_APP_API_URL` environment variable
- Verify MongoDB is running

### Timer Not Displaying
- Clear browser cache
- Hard refresh (Ctrl+F5)
- Check browser console for errors

---

## 🎉 You're All Set!

Your React Study Timer is ready to use. It seamlessly integrates with the LearnSync backend to track study sessions, calculate mastery, and predict exam scores.

**Next Steps:**
1. Create multiple study sessions
2. Check backend API endpoints for analytics
3. Build a dashboard to display the data
4. Add user authentication
5. Deploy to production

**Happy studying! 📚✨**

---

For the full component guide, see [REACT_COMPONENT_GUIDE.md](./REACT_COMPONENT_GUIDE.md)
