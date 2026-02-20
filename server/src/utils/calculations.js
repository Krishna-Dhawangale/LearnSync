/**
 * Calculate the date from N days ago
 * @param {number} daysAgo - Number of days in the past
 * @returns {Date}
 */
const getDateFromDaysAgo = (daysAgo) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(0, 0, 0, 0);
  return date;
};

/**
 * Format date as YYYY-MM-DD
 * @param {Date} date
 * @returns {string}
 */
const formatDate = (date) => {
  return date.toISOString().split('T')[0];
};

/**
 * Simple linear regression prediction
 * @param {array} features - Input features
 * @param {array} weights - Feature weights
 * @param {number} intercept - Intercept value
 * @returns {number}
 */
const linearRegression = (features, weights, intercept) => {
  let prediction = intercept;
  for (let i = 0; i < features.length; i++) {
    prediction += features[i] * weights[i];
  }
  return Math.min(100, Math.max(0, prediction)); // Clamp between 0 and 100
};

/**
 * Normalize a value between 0 and 1
 * @param {number} value
 * @param {number} maxValue
 * @returns {number}
 */
const normalize = (value, maxValue) => {
  return Math.min(1, value / maxValue);
};

module.exports = {
  getDateFromDaysAgo,
  formatDate,
  linearRegression,
  normalize,
};
