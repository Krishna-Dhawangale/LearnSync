import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import { ToastProvider } from './context/ToastContext';
import ToastContainer from './components/Toast';
import StudyTimer from './components/StudyTimer';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <ToastProvider>
      <Router>
        <div className="App flex flex-col min-h-screen">
          {/* Navigation */}
          <nav className="bg-white shadow-md">
            <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
              <Link to="/" className="text-2xl font-bold text-blue-600">
                LearnSync
              </Link>
              <div className="flex gap-6">
                <Link
                  to="/"
                  className="text-slate-700 hover:text-blue-600 font-medium transition-colors"
                >
                  Study Timer
                </Link>
                <Link
                  to="/dashboard"
                  className="text-slate-700 hover:text-blue-600 font-medium transition-colors"
                >
                  Dashboard
                </Link>
              </div>
            </div>
          </nav>

          {/* Routes */}
          <main className="flex-1">
            <Routes>
              <Route
                path="/"
                element={
                  <div className="p-6 md:p-8">
                    <StudyTimer userId="user123" />
                  </div>
                }
              />
              <Route path="/dashboard" element={<Dashboard />} />
            </Routes>
          </main>

          <ToastContainer />
        </div>
      </Router>
    </ToastProvider>
  );
}

export default App;
