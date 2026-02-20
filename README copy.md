# LearnSync

LearnSync is a full-stack web application built with the **MERN Stack** (MongoDB, Express, React, Node.js).

## Project Structure

```
LearnSync/
├── server/          # Express backend server
│   ├── server.js    # Main server file
│   ├── package.json # Server dependencies
│   └── .env.example # Environment variables template
├── client/          # React frontend application
│   ├── src/         # Source files
│   ├── public/      # Public assets
│   └── package.json # Client dependencies
└── README.md        # Project documentation
```

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- MongoDB (local or MongoDB Atlas)

## Installation

### 1. Clone or Navigate to the Project

```bash
cd LearnSync
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../client
npm install
```

## Configuration

### Backend Setup

1. Create a `.env` file in the `server` folder based on `.env.example`:

```bash
PORT=5000
MONGODB_URI=mongodb://localhost:27017/learnsync
JWT_SECRET=your_secret_key_here
```

2. Make sure MongoDB is running on your machine or update `MONGODB_URI` with your MongoDB Atlas connection string.

## Running the Project

### Start Backend Server

```bash
cd server
npm run dev
```

The server will run on `http://localhost:5000`

### Start Frontend Development Server

```bash
cd client
npm start
```

The frontend will run on `http://localhost:3000`

## API Health Check

Once the server is running, visit:
- `http://localhost:5000/api/health` - Check server status

## Features (To Be Implemented)

- User authentication (signup, login, logout)
- Course management
- Learning progress tracking
- Real-time notifications
- User dashboard

## Technologies Used

- **Frontend**: React, React Router, Axios
- **Backend**: Express.js, Node.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Password Security**: bcryptjs

## Contributing

Feel free to contribute to this project by submitting issues or pull requests.

## License

ISC
