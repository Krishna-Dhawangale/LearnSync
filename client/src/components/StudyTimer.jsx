import React, { useState, useEffect, useRef } from 'react';
import QuizScoreModal from './QuizScoreModal';
import { createStudySession } from '../services/api';
import { useToast } from '../hooks/useToast';

/**
 * StudyTimer Component
 * A comprehensive study session timer with timestamp-based accuracy
 * Features:
 * - Subject, topic, and difficulty selection
 * - Accurate timer using timestamps (not setInterval counter)
 * - Start, Pause, Resume, Stop functionality
 * - Optional quiz score modal
 * - API integration for session saving
 * - Toast notifications
 */
const StudyTimer = ({ userId = 'user123' }) => {
  // Form state
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('medium');

  // Timer state - using timestamp-based calculation
  const [isRunning, setIsRunning] = useState(false);
  const [startTime, setStartTime] = useState(null); // When user clicked Start
  const [pausedTime, setPausedTime] = useState(null); // When user clicked Pause
  const [totalPausedDuration, setTotalPausedDuration] = useState(0); // Total time spent paused
  const [elapsedSeconds, setElapsedSeconds] = useState(0); // Display value

  // Modal and form state
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Toast notifications
  const { addToast } = useToast();

  // useRef for RAF (RequestAnimationFrame) loop
  const animationFrameRef = useRef(null);
  const timerLoopRef = useRef(null);

  /**
   * Calculate elapsed time using timestamps
   * Accurate even if tab loses focus
   */
  const calculateElapsedSeconds = () => {
    if (!startTime) return 0;

    const now = Date.now();

    if (isRunning) {
      // Currently running: calculate from start time
      const activeTime = now - startTime - totalPausedDuration;
      return Math.floor(activeTime / 1000);
    } else if (pausedTime) {
      // Paused: don't add new elapsed time
      const activeTime = pausedTime - startTime - totalPausedDuration;
      return Math.floor(activeTime / 1000);
    }

    return 0;
  };

  /**
   * Timer update loop using RequestAnimationFrame
   * More accurate than setInterval
   */
  useEffect(() => {
    if (!isRunning || !startTime) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      return;
    }

    const updateTimer = () => {
      const elapsed = calculateElapsedSeconds();
      setElapsedSeconds(elapsed);
      animationFrameRef.current = requestAnimationFrame(updateTimer);
    };

    animationFrameRef.current = requestAnimationFrame(updateTimer);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isRunning, startTime, totalPausedDuration]);

  /**
   * Start the timer
   */
  const handleStart = () => {
    if (!subject.trim() || !topic.trim()) {
      addToast('Please select subject and topic', 'warning');
      return;
    }

    setStartTime(Date.now());
    setIsRunning(true);
    setPausedTime(null);
    setTotalPausedDuration(0);
    setElapsedSeconds(0);
  };

  /**
   * Pause the timer
   */
  const handlePause = () => {
    setIsRunning(false);
    setPausedTime(Date.now());
  };

  /**
   * Resume the timer
   */
  const handleResume = () => {
    if (!pausedTime) return;

    const pauseDuration = Date.now() - pausedTime;
    setTotalPausedDuration(totalPausedDuration + pauseDuration);
    setIsRunning(true);
    setPausedTime(null);
  };

  /**
   * Stop the timer and show modal
   */
  const handleStop = () => {
    const elapsed = calculateElapsedSeconds();

    // Prevent sessions shorter than 1 minute
    if (elapsed < 60) {
      addToast('Study session must be at least 1 minute', 'error');
      return;
    }

    setIsRunning(false);
    setShowModal(true);
  };

  /**
   * Submit the session with optional quiz score
   */
  const handleModalSubmit = async (quizScore) => {
    setIsLoading(true);

    try {
      const studyMinutes = Math.round(elapsedSeconds / 60);

      const sessionData = {
        userId,
        subject: subject.trim(),
        topic: topic.trim(),
        studyMinutes,
        difficulty,
        ...(quizScore !== null && { quizScore }),
      };

      const response = await createStudySession(sessionData);

      if (response.success) {
        addToast(`Session saved! ${studyMinutes} minutes studied.`, 'success');

        // Reset form and timer
        setSubject('');
        setTopic('');
        setDifficulty('medium');
        setStartTime(null);
        setPausedTime(null);
        setTotalPausedDuration(0);
        setElapsedSeconds(0);
        setShowModal(false);
      } else {
        addToast(response.message || 'Failed to save session', 'error');
      }
    } catch (error) {
      const errorMessage = error.message || 'Error saving session';
      addToast(errorMessage, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handle modal close (cancel)
   */
  const handleModalClose = () => {
    setShowModal(false);
    // Keep timer state so user can edit form if needed
  };

  /**
   * Format seconds to mm:ss
   */
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const canStart = !isRunning && startTime === null && subject.trim() && topic.trim();
  const canPause = isRunning;
  const canResume = !isRunning && pausedTime !== null;
  const canStop = startTime !== null && elapsedSeconds >= 60;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Study Timer</h1>
          <p className="text-gray-600">Track your focused learning sessions</p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-xl shadow-lg p-8 space-y-6">
          {/* Session Selection Form */}
          <div className="space-y-4">
            {/* Subject Input */}
            <div>
              <label htmlFor="subject" className="block text-sm font-semibold text-gray-700 mb-2">
                Subject
              </label>
              <select
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                disabled={isRunning || pausedTime !== null}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 transition"
              >
                <option value="">Select a subject</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Biology">Biology</option>
                <option value="Computer Science">Computer Science</option>
                <option value="History">History</option>
                <option value="Literature">Literature</option>
                <option value="Languages">Languages</option>
              </select>
            </div>

            {/* Topic Input */}
            <div>
              <label htmlFor="topic" className="block text-sm font-semibold text-gray-700 mb-2">
                Topic
              </label>
              <input
                id="topic"
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Calculus, Kinematics..."
                disabled={isRunning || pausedTime !== null}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 transition"
              />
            </div>

            {/* Difficulty Selection */}
            <div>
              <label htmlFor="difficulty" className="block text-sm font-semibold text-gray-700 mb-2">
                Difficulty
              </label>
              <div className="flex gap-4">
                {['easy', 'medium', 'hard'].map((level) => (
                  <label key={level} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="difficulty"
                      value={level}
                      checked={difficulty === level}
                      onChange={(e) => setDifficulty(e.target.value)}
                      disabled={isRunning || pausedTime !== null}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="text-gray-700 capitalize font-medium">{level}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Timer Display */}
          <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl p-8 text-center shadow-md">
            <p className="text-blue-100 text-sm font-semibold mb-2">TIME ELAPSED</p>
            <p className="text-6xl font-bold text-white font-mono tracking-wider">
              {formatTime(elapsedSeconds)}
            </p>
            <p className="text-blue-100 text-sm mt-3">
              {Math.round(elapsedSeconds / 60)} min {elapsedSeconds % 60} sec
            </p>
          </div>

          {/* Control Buttons */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {/* Start Button */}
            <button
              onClick={handleStart}
              disabled={!canStart}
              className="bg-green-500 hover:bg-green-600 disabled:bg-gray-300 text-white font-bold py-3 px-4 rounded-lg transition transform hover:scale-105 active:scale-95"
            >
              Start
            </button>

            {/* Pause Button */}
            <button
              onClick={handlePause}
              disabled={!canPause}
              className="bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-300 text-white font-bold py-3 px-4 rounded-lg transition transform hover:scale-105 active:scale-95"
            >
              Pause
            </button>

            {/* Resume Button */}
            <button
              onClick={handleResume}
              disabled={!canResume}
              className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white font-bold py-3 px-4 rounded-lg transition transform hover:scale-105 active:scale-95"
            >
              Resume
            </button>

            {/* Stop Button */}
            <button
              onClick={handleStop}
              disabled={!canStop}
              className="bg-red-500 hover:bg-red-600 disabled:bg-gray-300 text-white font-bold py-3 px-4 rounded-lg transition transform hover:scale-105 active:scale-95"
            >
              Stop
            </button>
          </div>

          {/* Status Message */}
          <div className="text-center text-sm text-gray-600">
            {!startTime && <p>Select subject and topic, then click Start</p>}
            {isRunning && <p className="text-green-600 font-semibold">⏱️ Timer is running...</p>}
            {pausedTime && !isRunning && <p className="text-yellow-600 font-semibold">⏸️ Timer paused</p>}
            {elapsedSeconds > 0 && elapsedSeconds < 60 && (
              <p className="text-orange-600 text-xs">⚠️ Session must be at least 1 minute to save</p>
            )}
          </div>
        </div>

        {/* Info Card */}
        <div className="bg-blue-50 border-l-4 border-blue-500 rounded p-4 mt-6">
          <h3 className="font-semibold text-blue-900 mb-2">💡 Timer Features</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>✓ Timestamp-accurate timer (stays accurate even if tab loses focus)</li>
            <li>✓ Pause and resume your study sessions</li>
            <li>✓ Add optional quiz score when saving</li>
            <li>✓ Minimum 1 minute required to save sessions</li>
          </ul>
        </div>
      </div>

      {/* Quiz Score Modal */}
      <QuizScoreModal
        isOpen={showModal}
        onClose={handleModalClose}
        onSubmit={handleModalSubmit}
        isLoading={isLoading}
      />
    </div>
  );
};

export default StudyTimer;
