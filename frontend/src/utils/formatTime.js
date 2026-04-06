/**
 * formatTime.js — Game time formatting utilities
 */

/**
 * Convert game seconds to mm:ss format
 * @param {number} seconds - Game time in seconds
 * @returns {string} Formatted time string
 */
export function formatGameTime(seconds) {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${String(secs).padStart(2, '0')}`
}

/**
 * Convert mm:ss to seconds
 * @param {string} timeStr - Time string in mm:ss format
 * @returns {number} Seconds
 */
export function parseGameTime(timeStr) {
  const parts = timeStr.split(':')
  if (parts.length !== 2) return 0
  return parseInt(parts[0]) * 60 + parseInt(parts[1])
}

/**
 * Format a number with commas and optional decimals
 */
export function formatNumber(num, decimals = 0) {
  return Number(num).toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

/**
 * Format supply as "used/max"
 */
export function formatSupply(used, max) {
  return `${used}/${Math.min(max, 200)}`
}
