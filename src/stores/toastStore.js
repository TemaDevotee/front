import { reactive } from 'vue'
import config from '@/config'

/**
 * Enhanced store for managing toast notifications with accessibility features,
 * multiple types, and better control options.
 */
const toasts = reactive([])

let counter = 0
let maxToasts = 5 // Prevent too many toasts from overwhelming the UI

/**
 * Show a toast notification
 * @param {string} message - The message to display
 * @param {string} type - Type of toast: 'success', 'error', 'warning', 'info'
 * @param {number|null} duration - Duration in ms, null for persistent
 * @param {object} options - Additional options
 */
export function showToast(message, type = 'success', duration = null, options = {}) {
  const {
    dismissible = true,
    persistent = false,
    priority = 'normal', // 'low', 'normal', 'high'
    action = null // { label: string, handler: function }
  } = options

  // Use default duration from config if not specified
  const finalDuration = duration !== null ? duration : (persistent ? null : config.ui.toastDuration)

  const id = ++counter
  const toast = {
    id,
    message,
    type,
    dismissible,
    persistent,
    priority,
    action,
    createdAt: Date.now()
  }

  // Handle priority insertion
  if (priority === 'high') {
    toasts.unshift(toast)
  } else {
    toasts.push(toast)
  }

  // Enforce max toasts limit
  while (toasts.length > maxToasts) {
    // Remove oldest low priority toast
    const oldestLowPriority = toasts.findIndex(t => t.priority === 'low')
    if (oldestLowPriority !== -1) {
      toasts.splice(oldestLowPriority, 1)
    } else {
      // Remove oldest normal priority toast
      const oldestNormal = toasts.findIndex(t => t.priority === 'normal')
      if (oldestNormal !== -1) {
        toasts.splice(oldestNormal, 1)
      } else {
        break // Don't remove high priority toasts
      }
    }
  }

  // Auto-remove after timeout (unless persistent)
  if (finalDuration && !persistent) {
    setTimeout(() => {
      remove(id)
    }, finalDuration)
  }

  return id // Return ID for manual removal if needed
}

/**
 * Remove a specific toast by ID
 * @param {number} id - Toast ID to remove
 */
export function remove(id) {
  const index = toasts.findIndex(t => t.id === id)
  if (index !== -1) {
    toasts.splice(index, 1)
  }
}

/**
 * Clear all toasts
 * @param {boolean} includeHighPriority - Whether to also clear high priority toasts
 */
export function clearAll(includeHighPriority = false) {
  if (includeHighPriority) {
    toasts.splice(0, toasts.length)
  } else {
    for (let i = toasts.length - 1; i >= 0; i--) {
      if (toasts[i].priority !== 'high') {
        toasts.splice(i, 1)
      }
    }
  }
}

/**
 * Quick helper functions for common toast types
 */
export const showSuccess = (message, duration, options) => {
  return showToast(message, 'success', duration, options)
}

export const showError = (message, duration, options) => {
  return showToast(message, 'error', duration, { ...options, priority: 'high' })
}

export const showWarning = (message, duration, options) => {
  return showToast(message, 'warning', duration, options)
}

export const showInfo = (message, duration, options) => {
  return showToast(message, 'info', duration, options)
}

/**
 * Show a persistent toast that requires manual dismissal
 */
export const showPersistent = (message, type = 'info', options = {}) => {
  return showToast(message, type, null, { ...options, persistent: true })
}

/**
 * Show a toast with an action button
 */
export const showActionToast = (message, action, type = 'info', options = {}) => {
  return showToast(message, type, null, { ...options, action, persistent: true })
}

export default {
  toasts,
  showToast,
  showSuccess,
  showError,
  showWarning,
  showInfo,
  showPersistent,
  showActionToast,
  remove,
  clearAll
}
