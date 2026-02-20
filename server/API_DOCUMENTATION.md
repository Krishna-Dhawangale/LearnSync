# LearnSync Backend API Documentation

## Overview

This is a production-ready Node.js + Express backend for a Personal Learning Progress Visualizer. It provides comprehensive APIs for managing study sessions and analyzing learning progress.

## Stack

- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **MongoDB** - Document database
- **Mongoose** - MongoDB object modeling

## Project Structure

```
server/
├── src/
│   ├── models/
│   │   └── StudySession.js       # Mongoose schema
│   ├── controllers/
│   │   ├── sessionController.js  # Session CRUD operations
│   │   └── analyticsController.js # Analytics endpoints
│   ├── routes/
│   │   ├── sessions.js           # Session routes
│   │   └── analytics.js          # Analytics routes
│   ├── middleware/
│   │   └── errorHandler.js       # Global error handler
│   └── utils/
│       ├── calculations.js       # Utility functions
│       └── ApiError.js           # Custom error class
├── server.js                      # Main server file
├── package.json
├── .env                           # Environment variables
└── .env.example                   # Example env file
```

## Installation & Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
PORT=5000
MONGODB_URI=mongodb://localhost:27017/learnsync
NODE_ENV=development
JWT_SECRET=your_secret_key_here
```

### 3. Start the Server

**Development Mode (with auto-reload):**
```bash
npm run dev
```

**Production Mode:**
```bash
npm start
```

## API Endpoints

### 1. Health Check

**Request:**
```
GET /api/health
```

**Response:**
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2026-02-20T10:30:45.123Z"
}
```

---

### 2. Create Study Session

**Request:**
```
POST /api/sessions
Content-Type: application/json

{
  "userId": "user123",
  "subject": "Mathematics",
  "topic": "Calculus",
  "studyMinutes": 45,
  "quizScore": 85,
  "difficulty": "medium"
}
```

**Required Fields:**
- `userId` (String) - Unique user identifier
- `subject` (String) - Subject being studied
- `topic` (String) - Specific topic within subject
- `studyMinutes` (Number) - Minutes studied (must be ≥ 1)
- `difficulty` (String) - One of: `easy`, `medium`, `hard`

**Optional Fields:**
- `quizScore` (Number) - Quiz score 0-100

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Study session saved successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "userId": "user123",
    "subject": "Mathematics",
    "topic": "Calculus",
    "studyMinutes": 45,
    "quizScore": 85,
    "difficulty": "medium",
    "createdAt": "2026-02-20T10:30:45.123Z",
    "updatedAt": "2026-02-20T10:30:45.123Z"
  }
}
```

**Error Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "Study minutes must be at least 1"
}
```

---

### 3. Get User Sessions

**Request:**
```
GET /api/sessions/:userId
```

**Example:**
```
GET /api/sessions/user123
```

**Response:**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "userId": "user123",
      "subject": "Mathematics",
      "topic": "Calculus",
      "studyMinutes": 45,
      "quizScore": 85,
      "difficulty": "medium",
      "createdAt": "2026-02-20T10:30:45.123Z"
    }
    // ... more sessions
  ]
}
```

---

### 4. Get Dashboard Analytics

Returns aggregated study data: total study time, study breakdown by subject, daily trends, and average quiz scores.

**Request:**
```
GET /api/dashboard?userId=user123
```

**Query Parameters:**
- `userId` (required) - User identifier

**Response:**
```json
{
  "success": true,
  "data": {
    "totalStudyTime": 450,
    "totalSessions": 10,
    "averageQuizScore": 82,
    "studyTimePerSubject": [
      {
        "_id": "Mathematics",
        "totalMinutes": 250,
        "sessionCount": 5,
        "avgScore": 85
      },
      {
        "_id": "Physics",
        "totalMinutes": 200,
        "sessionCount": 5,
        "avgScore": 78
      }
    ],
    "dailyStudyTrend": [
      {
        "date": "2026-02-14",
        "studyMinutes": 60,
        "sessionCount": 2
      },
      {
        "date": "2026-02-15",
        "studyMinutes": 90,
        "sessionCount": 3
      },
      // ... 5 more days
    ]
  }
}
```

---

### 5. Get Topic Mastery

Calculates mastery score for each topic using the formula:

**Formula:**
```
mastery = (0.5 × avgQuizScore) + (0.3 × normalizedStudyTime) + (0.2 × recencyFactor)
```

- **avgQuizScore**: Average of quiz scores for the topic
- **normalizedStudyTime**: Study time relative to max study time
- **recencyFactor**: Decreases with time since last study (decays over 30 days)

**Request:**
```
GET /api/mastery?userId=user123
```

**Query Parameters:**
- `userId` (required) - User identifier

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "topic": "Calculus",
      "subject": "Mathematics",
      "mastery": 75,
      "avgQuizScore": 82,
      "totalStudyTime": 250,
      "sessionCount": 5,
      "lastStudied": "2026-02-20T10:30:45.123Z"
    },
    {
      "topic": "Kinematics",
      "subject": "Physics",
      "mastery": 68,
      "avgQuizScore": 75,
      "totalStudyTime": 180,
      "sessionCount": 4,
      "lastStudied": "2026-02-19T14:20:30.456Z"
    }
    // ... sorted by mastery (highest first)
  ]
}
```

---

### 6. Get Weak Topics

Returns topics with mastery < 60 OR average quiz score < 50, sorted by lowest mastery first.

**Request:**
```
GET /api/weak-topics?userId=user123
```

**Query Parameters:**
- `userId` (required) - User identifier

**Response:**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "topic": "Integration",
      "subject": "Mathematics",
      "mastery": 45,
      "avgQuizScore": 48,
      "totalStudyTime": 120,
      "sessionCount": 3,
      "lastStudied": "2026-02-18T09:15:20.789Z"
    },
    {
      "topic": "Thermodynamics",
      "subject": "Physics",
      "mastery": 52,
      "avgQuizScore": 58,
      "totalStudyTime": 100,
      "sessionCount": 2,
      "lastStudied": "2026-02-17T16:45:10.234Z"
    }
  ]
}
```

---

### 7. Get Exam Score Prediction

Uses linear regression to predict exam score based on study patterns.

**Features Used:**
- Total study minutes (normalized)
- Average quiz score
- Consistency score (daily study frequency)
- Average mastery across topics

**Request:**
```
GET /api/prediction?userId=user123
```

**Query Parameters:**
- `userId` (required) - User identifier

**Response:**
```json
{
  "success": true,
  "data": {
    "predictedExamScore": 78,
    "confidence": "high",
    "features": {
      "totalStudyMinutes": 450,
      "avgQuizScore": 82,
      "consistencyScore": 85,
      "avgMastery": 75
    },
    "sessionCount": 10,
    "quizAttempts": 8
  }
}
```

**Confidence Levels:**
- `high`: ≥20 sessions, ≥5 quiz attempts, ≥500 total study minutes
- `medium`: ≥10 sessions, ≥3 quiz attempts, ≥200 total study minutes
- `low`: Below medium thresholds

---

## Error Handling

All errors follow a consistent format:

```json
{
  "success": false,
  "message": "Error description"
}
```

### Common HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `404` - Not Found
- `500` - Internal Server Error

### Example Error Responses

**Missing Required Field:**
```json
{
  "success": false,
  "message": "Missing required fields: userId, subject, topic, studyMinutes, difficulty"
}
```

**Invalid Value:**
```json
{
  "success": false,
  "message": "Quiz score must be between 0 and 100"
}
```

---

## Data Model

### StudySession

```javascript
{
  _id: ObjectId,
  userId: String,              // Required, indexed
  subject: String,              // Required
  topic: String,                // Required
  studyMinutes: Number,         // Required, minimum 1
  quizScore: Number | null,     // Optional, 0-100
  difficulty: String,           // Required: 'easy' | 'medium' | 'hard'
  createdAt: Date,              // Default: current date
  updatedAt: Date,              // Auto-updated by Mongoose
}
```

---

## Testing with cURL

### Create a session:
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

### Get dashboard:
```bash
curl http://localhost:5000/api/dashboard?userId=user123
```

### Get mastery:
```bash
curl http://localhost:5000/api/mastery?userId=user123
```

### Get weak topics:
```bash
curl http://localhost:5000/api/weak-topics?userId=user123
```

### Get prediction:
```bash
curl http://localhost:5000/api/prediction?userId=user123
```

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 5000 |
| `MONGODB_URI` | MongoDB connection string | mongodb://localhost:27017/learnsync |
| `NODE_ENV` | Environment | development |
| `JWT_SECRET` | Secret for JWT tokens | learnsync_dev_secret_key |

---

## Features

✅ Async/await for clean async code  
✅ Comprehensive error handling  
✅ MongoDB aggregation pipelines  
✅ Input validation  
✅ CORS enabled  
✅ Environment variables support  
✅ Modular architecture  
✅ Production-ready code structure  
✅ Linear regression predictions  
✅ Topic mastery calculations  

---

## Development

Start development server with auto-reload:
```bash
npm run dev
```

---

## License

ISC
