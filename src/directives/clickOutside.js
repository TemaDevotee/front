/**
 * Click Outside Directive
 * 
 * A reusable Vue directive that handles clicks outside of elements,
 * commonly used for closing dropdowns, menus, and modals.
 */

/**
 * Creates the click outside handler function
 */
function createClickOutsideHandler(el, binding) {
  return function(event) {
    // Check if the click target is outside the element
    if (!(el === event.target || el.contains(event.target))) {
      // Check for excluded elements if provided
      if (binding.arg) {
        const excludeSelector = binding.arg
        const excludeElement = event.target.closest(excludeSelector)
        if (excludeElement) {
          return // Don't trigger if clicking on excluded element
        }
      }
      
      // Call the handler function
      if (typeof binding.value === 'function') {
        binding.value(event)
      }
    }
  }
}

/**
 * Click Outside Directive
 * 
 * Usage examples:
 * 
 * Basic usage:
 * <div v-click-outside="closeMenu">Menu content</div>
 * 
 * With excluded elements:
 * <div v-click-outside:".menu-trigger"="closeMenu">Menu content</div>
 * 
 * With multiple excluded selectors:
 * <div v-click-outside="{ handler: closeMenu, exclude: ['.trigger', '.button'] }">Menu content</div>
 */
export const clickOutside = {
  beforeMount(el, binding) {
    // Support for complex binding value with exclude selectors
    if (binding.value && typeof binding.value === 'object' && binding.value.handler) {
      const { handler, exclude } = binding.value
      
      el.clickOutsideHandler = function(event) {
        // Check if click is outside the element
        if (!(el === event.target || el.contains(event.target))) {
          // Check excluded selectors if provided
          if (exclude && Array.isArray(exclude)) {
            const isExcluded = exclude.some(selector => {
              return event.target.closest(selector)
            })
            if (isExcluded) return
          }
          
          handler(event)
        }
      }
    } else {
      // Simple function binding
      el.clickOutsideHandler = createClickOutsideHandler(el, binding)
    }
    
    // Add event listener
    document.addEventListener('click', el.clickOutsideHandler)
    document.addEventListener('touchstart', el.clickOutsideHandler)
  },
  
  updated(el, binding) {
    // Remove old handler
    if (el.clickOutsideHandler) {
      document.removeEventListener('click', el.clickOutsideHandler)
      document.removeEventListener('touchstart', el.clickOutsideHandler)
    }
    
    // Add new handler with updated binding
    if (binding.value && typeof binding.value === 'object' && binding.value.handler) {
      const { handler, exclude } = binding.value
      
      el.clickOutsideHandler = function(event) {
        if (!(el === event.target || el.contains(event.target))) {
          if (exclude && Array.isArray(exclude)) {
            const isExcluded = exclude.some(selector => {
              return event.target.closest(selector)
            })
            if (isExcluded) return
          }
          
          handler(event)
        }
      }
    } else {
      el.clickOutsideHandler = createClickOutsideHandler(el, binding)
    }
    
    document.addEventListener('click', el.clickOutsideHandler)
    document.addEventListener('touchstart', el.clickOutsideHandler)
  },
  
  beforeUnmount(el) {
    // Clean up event listeners
    if (el.clickOutsideHandler) {
      document.removeEventListener('click', el.clickOutsideHandler)
      document.removeEventListener('touchstart', el.clickOutsideHandler)
      delete el.clickOutsideHandler
    }
  }
}

/**
 * Composable function for click outside functionality
 * For use with Composition API
 */
export function useClickOutside(targetRef, handler, options = {}) {
  const { exclude = [] } = options
  
  function onClickOutside(event) {
    const target = targetRef.value
    if (!target) return
    
    // Check if click is outside the target element
    if (!(target === event.target || target.contains(event.target))) {
      // Check excluded elements
      if (exclude.length > 0) {
        const isExcluded = exclude.some(selector => {
          return event.target.closest(selector)
        })
        if (isExcluded) return
      }
      
      handler(event)
    }
  }
  
  // Return setup and cleanup functions
  return {
    start() {
      document.addEventListener('click', onClickOutside)
      document.addEventListener('touchstart', onClickOutside)
    },
    stop() {
      document.removeEventListener('click', onClickOutside)
      document.removeEventListener('touchstart', onClickOutside)
    }
  }
}

export default clickOutside