<template>
  <div 
    :class="containerClasses"
    role="status" 
    :aria-label="loadingText"
    aria-live="polite"
  >
    <div :class="spinnerClasses">
      <div class="animate-spin rounded-full border-2 border-t-2 border-gray-200 border-t-brand" 
           :style="{ width: spinnerSize, height: spinnerSize }">
      </div>
    </div>
    
    <div v-if="showText" class="mt-3 text-sm text-muted">
      {{ loadingText }}
    </div>
    
    <!-- Progress bar for longer operations -->
    <div v-if="showProgress && progress !== null" class="mt-4 w-full bg-gray-200 rounded-full h-2">
      <div 
        class="bg-brand h-2 rounded-full transition-all duration-300 ease-out"
        :style="{ width: `${Math.min(100, Math.max(0, progress))}%` }"
      ></div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import langStore from '@/stores/langStore'

const props = defineProps({
  // Size variants: xs, sm, md, lg, xl
  size: {
    type: String,
    default: 'md',
    validator: (value) => ['xs', 'sm', 'md', 'lg', 'xl'].includes(value)
  },
  
  // Layout variants: inline, centered, overlay
  variant: {
    type: String,
    default: 'centered',
    validator: (value) => ['inline', 'centered', 'overlay'].includes(value)
  },
  
  // Custom loading text
  text: {
    type: String,
    default: null
  },
  
  // Show/hide loading text
  showText: {
    type: Boolean,
    default: true
  },
  
  // Progress percentage (0-100)
  progress: {
    type: Number,
    default: null
  },
  
  // Show progress bar
  showProgress: {
    type: Boolean,
    default: false
  },
  
  // Minimum display time in ms to prevent flashing
  minDisplayTime: {
    type: Number,
    default: 300
  }
})

// Compute loading text with fallback to translations
const loadingText = computed(() => {
  if (props.text) return props.text
  return langStore.t('loading') || 'Loading...'
})

// Size mappings for spinner
const sizeMap = {
  xs: '16px',
  sm: '20px', 
  md: '32px',
  lg: '48px',
  xl: '64px'
}

const spinnerSize = computed(() => sizeMap[props.size])

// Container classes based on variant
const containerClasses = computed(() => {
  const base = 'flex flex-col items-center justify-center'
  
  switch (props.variant) {
    case 'inline':
      return `${base} inline-flex`
    case 'overlay':
      return `${base} fixed inset-0 bg-black bg-opacity-50 z-50`
    case 'centered':
    default:
      return `${base} py-8`
  }
})

// Spinner wrapper classes
const spinnerClasses = computed(() => {
  return 'flex items-center justify-center'
})
</script>

<style scoped>
.text-muted {
  color: var(--c-text-secondary);
}

.border-t-brand {
  border-top-color: var(--c-text-brand);
}

.bg-brand {
  background-color: var(--c-text-brand);
}

/* Smooth animation for spinner */
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.animate-spin {
  animation: spin 1s linear infinite;
}

/* Pulse animation for container when overlay */
.overlay-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.8;
  }
}
</style>