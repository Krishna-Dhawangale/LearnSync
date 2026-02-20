# LearnSync Backend - Quick Start Guide

## ✅ What's Been Built

A **production-ready Node.js + Express backend** for Personal Learning Progress Visualizer with:

### 📊 Core Features
- **Study Session Tracking**: Save detailed study sessions with score tracking
- **Dashboard Analytics**: Aggregated study time, subject breakdown, daily trends
- **Topic Mastery Calculation**: Intelligent mastery scoring (0.5×quizScore + 0.3×studyTime + 0.2×recency)
- **Weak Topics Detection**: Identify topics needing improvement
- **Exam Score Prediction**: Linear regression-based prediction using study patterns

### 📁 Project Structure
```
server/
├── src/
│   ├── models/StudySession.js          # MongoDB schema
│   ├── controllers/
│   │   ├── sessionController.js        # Session endpoints
│   │   └── analyticsController.js      # Analytics endpoints
│   ├── routes/
│   │   ├── sessions.js                 # Session routes
│   │   └── analytics.js                # Analytics routes
│   ├── middleware/errorHandler.js      # Global error handling
│   └── utils/
│       ├── calculations.js             # Helper functions
│       └── ApiError.js                 # Error class
├── .env                                # Environment config
├── server.js                           # Main server
├── package.json
└── API_DOCUMENTATION.md                # Full API docs
```

## 🚀 Getting Started

### Step 1: Install Dependencies
```bash
cd server
npm install
```

### Step 2: Setup MongoDB
Ensure MongoDB is running locally on `localhost:27017` or update `.env`:
```env
MONGODB_URI=mongodb://your-connection-string
```

### Step 3: Start the Server
```bash
npm run dev
```

Output will show:
```
✓ MongoDB connected successfully
✓ Server running on http://localhost:5000
✓ Environment: development
```

## 📡 API Endpoints

### Health Check
```bash
curl http://localhost:5000/api/health
```

### Create Study Session
```bash
curl -X POST http://localhost:5000/api/sessions \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user123",
    "subject": "Mathematics",
    "topic": "Algebra",
    "studyMinutes": 45,
    "quizScore": 88,
    "difficulty": "medium"
  }'
```

### Get Dashboard
```bash
curl http://localhost:5000/api/dashboard?userId=user123
```

### Get Mastery Scores
```bash
curl http://localhost:5000/api/mastery?userId=user123
```

### Get Weak Topics
```bash
curl http://localhost:5000/api/weak-topics?userId=user123
```

### Get Exam Prediction
```bash
curl http://localhost:5000/api/prediction?userId=user123
```

## 📚 Full API Documentation

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for complete endpoint details, request/response formats, data model, and error handling.

## ✨ Code Quality Features

✅ **Async/Await**: Clean, modern async code  
✅ **Error Handling**: Global middleware with custom error class  
✅ **Validation**: Input validation on all endpoints  
✅ **CORS**: Pre-configured for frontend integration  
✅ **Modular**: Separated controllers, routes, models  
✅ **MongoDB Indexes**: Optimized queries with proper indexing  
✅ **Environment Variables**: Secure configuration management  
✅ **Production Ready**: Proper logging, error handling, structure  

## 🔧 Available Scripts

```bash
npm run dev    # Start with nodemon (auto-reload)
npm start      # Start production server
```

## 📊 Study Session Schema

```javascript
{
  userId: String,              // Required, indexed
  subject: String,             // e.g., "Mathematics"
  topic: String,               // e.g., "Calculus"
  studyMinutes: Number,        // Min 1
  quizScore: Number (0-100),   // Optional
  difficulty: String,          // "easy" | "medium" | "hard"
  createdAt: Date              // Auto-set
}
```

## 🧮 Algorithms Implemented

### Topic Mastery Formula
```
mastery = (0.5 × avgQuizScore) + (0.3 × normalizedStudyTime) + (0.2 × recencyFactor)
```

### Exam Score Prediction
Linear regression with features:
- Normalized study minutes
- Average quiz score
- Consistency score (daily frequency)
- Average mastery

## 🛠 Next Steps

1. **Install client**: `cd ../client && npm install`
2. **Connect frontend**: Update client `.env` with `REACT_APP_API_URL=http://localhost:5000`
3. **Test endpoints**: Use cURL or Postman
4. **Add authentication**: Extend with JWT middleware (schema ready for userId)
5. **Deploy**: Use environment variables for production MongoDB

## 📝 Notes

- MongoDB must be running for the server to start
- All endpoints require `userId` query parameter or in request body
- Quiz scores are optional but recommended for better analytics
- Mastery scores decay based on study recency (30-day window)
- Prediction confidence improves with more data (20+ sessions recommended)

## 🐛 Troubleshooting

**MongoDB Connection Error:**
- Ensure MongoDB is running
- Check `MONGODB_URI` in `.env`

**Port Already in Use:**
- Change `PORT` in `.env`
- Or kill process on port 5000

**Module Not Found:**
- Run `npm install` again
- Delete `node_modules` and reinstall

## 📞 Support

For more details, see:
- [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) - Full API reference
- [package.json](./package.json) - Dependencies
- [src/](./src/) - Source code with comments

---

**Backend is ready for production! 🎉**
