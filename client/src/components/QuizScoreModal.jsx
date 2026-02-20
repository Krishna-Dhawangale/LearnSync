import React, { useState } from 'react';

/**
 * Modal component for entering quiz score after study session
 */
export const QuizScoreModal = ({ isOpen, onClose, onSubmit, isLoading }) => {
  const [quizScore, setQuizScore] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    // Validate score if provided
    if (quizScore !== '') {
      const score = parseFloat(quizScore);
      if (isNaN(score) || score < 0 || score > 100) {
        setError('Quiz score must be between 0 and 100');
        return;
      }
    }

    onSubmit(quizScore ? parseFloat(quizScore) : null);
    setQuizScore('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Add Quiz Score (Optional)</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="quizScore" className="block text-sm font-medium text-gray-700 mb-2">
              Quiz Score (0-100)
            </label>
            <input
              type="number"
              id="quizScore"
              min="0"
              max="100"
              step="0.1"
              value={quizScore}
              onChange={(e) => {
                setQuizScore(e.target.value);
                setError('');
              }}
              placeholder="Enter score (optional)"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={isLoading}
            />
            {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-2 px-4 rounded-lg transition"
            >
              {isLoading ? 'Saving...' : 'Save Session'}
            </button>
            <button
              type="button"
              onClick={() => {
                setQuizScore('');
                setError('');
                onClose();
              }}
              disabled={isLoading}
              className="flex-1 bg-gray-300 hover:bg-gray-400 disabled:bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded-lg transition"
            >
              Cancel
            </button>
          </div>

          <p className="text-xs text-gray-500 text-center mt-3">
            You can skip the quiz score and add it later if needed.
          </p>
        </form>
      </div>
    </div>
  );
};

export default QuizScoreModal;
