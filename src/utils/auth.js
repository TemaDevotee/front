/**
 * Authentication Utility
 * 
 * Handles authentication logic, session management, and security checks.
 * Replaces hardcoded credentials with a more secure approach.
 */

import config from '@/config'
import { handleError, ErrorTypes } from '@/utils/errorHandler'

/**
 * Authentication state management
 */
class AuthManager {
  constructor() {
    this.sessionKey = config.auth.sessionStorageKey
    this.isInitialized = false
  }

  /**
   * Initialize authentication system
   */
  init() {
    if (this.isInitialized) return
    
    // Check session validity on init
    this.validateSession()
    this.isInitialized = true
  }

  /**
   * Validate current session
   */
  validateSession() {
    const isAuthenticated = localStorage.getItem(this.sessionKey) === 'true'
    const sessionTimestamp = localStorage.getItem(`${this.sessionKey}_timestamp`)
    
    if (isAuthenticated && sessionTimestamp) {
      const sessionAge = Date.now() - parseInt(sessionTimestamp, 10)
      
      // Check if session has expired
      if (sessionAge > config.auth.sessionTimeout) {
        this.logout('Session expired')
        return false
      }
      
      // Refresh timestamp for active sessions
      this.refreshSession()
      return true
    }
    
    return isAuthenticated
  }

  /**
   * Authenticate user with credentials
   */
  async authenticate(username, password) {
    try {
      // Input validation
      const validationError = this.validateCredentials(username, password)
      if (validationError) {
        throw new Error(validationError)
      }

      // For demo purposes, check against configured credentials
      // In production, this would be an API call
      const isValid = await this.verifyCredentials(username, password)
      
      if (isValid) {
        this.createSession()
        return {
          success: true,
          redirectUrl: config.auth.appUrl
        }
      } else {
        throw new Error('Invalid credentials')
      }
    } catch (error) {
      handleError(error, {
        context: 'authentication',
        customMessage: 'Login failed. Please check your credentials.',
        severity: 'medium'
      })
      return {
        success: false,
        error: error.message
      }
    }
  }

  /**
   * Validate credential format
   */
  validateCredentials(username, password) {
    if (!username || !username.trim()) {
      return 'Username is required'
    }
    
    if (!password || password.length < 8) {
      return 'Password must be at least 8 characters long'
    }
    
    // Additional validation rules
    if (username.length < 3) {
      return 'Username must be at least 3 characters long'
    }
    
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      return 'Username can only contain letters, numbers, and underscores'
    }
    
    return null
  }

  /**
   * Verify credentials against configured values
   * In production, this would make an API call
   */
  async verifyCredentials(username, password) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // For demo purposes only - remove in production
    const demoCredentials = config.auth.demoCredentials
    if (demoCredentials) {
      return username === demoCredentials.username && password === demoCredentials.password
    }
    
    // In production, make API call to verify credentials
    // const response = await apiClient.post('/auth/login', { username, password })
    // return response.data.success
    
    return false
  }

  /**
   * Create authenticated session
   */
  createSession() {
    const timestamp = Date.now().toString()
    localStorage.setItem(this.sessionKey, 'true')
    localStorage.setItem(`${this.sessionKey}_timestamp`, timestamp)
  }

  /**
   * Refresh session timestamp
   */
  refreshSession() {
    if (this.isAuthenticated()) {
      const timestamp = Date.now().toString()
      localStorage.setItem(`${this.sessionKey}_timestamp`, timestamp)
    }
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated() {
    return this.validateSession()
  }

  /**
   * Log out user
   */
  logout(reason = 'User logout') {
    try {
      // Clear session data
      localStorage.removeItem(this.sessionKey)
      localStorage.removeItem(`${this.sessionKey}_timestamp`)
      
      // Clear all application data if needed
      if (reason === 'Session expired' || reason === 'Security logout') {
        localStorage.clear()
        sessionStorage.clear()
      }
      
      // Log the logout
      if (config.features.enableConsoleLogging) {
        console.info('User logged out:', reason)
      }
      
      return true
    } catch (error) {
      handleError(error, {
        context: 'logout',
        showToUser: false
      })
      return false
    }
  }

  /**
   * Redirect to login page
   */
  redirectToLogin() {
    window.location.href = config.auth.loginUrl
  }

  /**
   * Redirect to app
   */
  redirectToApp() {
    window.location.href = config.auth.appUrl
  }

  /**
   * Check authentication and redirect if needed
   */
  requireAuth() {
    if (!this.isAuthenticated()) {
      this.redirectToLogin()
      return false
    }
    return true
  }

  /**
   * Redirect authenticated users away from login page
   */
  redirectIfAuthenticated() {
    if (this.isAuthenticated()) {
      this.redirectToApp()
      return true
    }
    return false
  }
}

// Create singleton instance
const authManager = new AuthManager()

// Auto-initialize
authManager.init()

export default authManager

// Named exports for convenience
export const authenticate = authManager.authenticate.bind(authManager)
export const isAuthenticated = authManager.isAuthenticated.bind(authManager)
export const logout = authManager.logout.bind(authManager)
export const requireAuth = authManager.requireAuth.bind(authManager)
export const redirectIfAuthenticated = authManager.redirectIfAuthenticated.bind(authManager)