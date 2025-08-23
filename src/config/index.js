/**
 * Application Configuration
 * 
 * Centralizes all configuration values including environment-specific settings.
 * In production, these values should be replaced with proper environment variables.
 */

// Development/Demo credentials - NEVER use in production
const DEFAULT_CREDENTIALS = {
  username: 'app',
  password: '123qweQWE!@#'
}

// Application configuration
export const config = {
  // Authentication settings
  auth: {
    // For demo purposes only - replace with proper authentication in production
    demoCredentials: DEFAULT_CREDENTIALS,
    
    // Session settings
    sessionTimeout: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
    sessionStorageKey: 'authenticated',
    
    // Redirect URLs
    loginUrl: '/login.html',
    appUrl: '/app'
  },
  
  // API configuration
  api: {
    baseUrl: '/api',
    timeout: 10000, // 10 seconds
    retries: 3
  },
  
  // Storage settings
  storage: {
    appStateKey: 'app.state.v2',
    dbKey: 'trickster_db',
    chatOpenGroupsKey: 'chatOpenGroups'
  },
  
  // UI settings
  ui: {
    toastDuration: 3000, // 3 seconds
    skeletonDelay: 300, // 300ms
    animationDuration: 200,
    mobileBreakpoint: 768
  },
  
  // Feature flags
  features: {
    enableConsoleLogging: import.meta.env.DEV, // Only in development
    enableErrorReporting: import.meta.env.PROD, // Only in production
    enablePerformanceMonitoring: false
  },
  
  // Error handling
  errors: {
    defaultMessage: 'An unexpected error occurred. Please try again.',
    networkErrorMessage: 'Network error. Please check your connection.',
    validationErrorMessage: 'Please check your input and try again.'
  }
}

// Environment-specific overrides
if (import.meta.env.PROD) {
  // Production overrides
  config.features.enableConsoleLogging = false
  config.features.enableErrorReporting = true
  
  // In production, credentials should come from secure configuration
  // config.auth.demoCredentials = null
}

export default config