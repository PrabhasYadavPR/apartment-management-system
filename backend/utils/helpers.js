const crypto = require('crypto');

/**
 * Generate unique document / record numbers
 */
const generateReferenceNumber = (prefix = 'REF') => {
  const year = new Date().getFullYear();
  const random = crypto.randomInt(1000, 9999);
  return `${prefix}-${year}-${random}`;
};

/**
 * Format currency amount for display
 */
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(amount || 0);
};

/**
 * Validate email format
 */
const isValidEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
};

/**
 * Format ISO or SQL date to YYYY-MM-DD
 */
const formatDate = (dateString) => {
  if (!dateString) return '';
  const d = new Date(dateString);
  return d.toISOString().split('T')[0];
};

module.exports = {
  generateReferenceNumber,
  formatCurrency,
  isValidEmail,
  formatDate
};
