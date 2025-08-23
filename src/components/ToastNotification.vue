<template>
  <!-- Toast container placed at the top right of the viewport -->
  <!-- Use aria-live to politely announce notifications to screen readers and
       role="status" to ensure they are conveyed as status messages.  Without
       these attributes assistive technologies may never announce toasts. -->
  <div
    class="fixed top-4 right-4 z-50 space-y-2"
    role="status"
    aria-live="polite"
    aria-atomic="false"
  >
    <transition-group
      name="toast"
      tag="div"
      enter-active-class="transition transform duration-300 ease-out"
      leave-active-class="transition transform duration-300 ease-in"
      enter-from-class="opacity-0 translate-y-2 scale-95"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-from-class="opacity-100 translate-y-0 scale-100"
      leave-to-class="opacity-0 translate-y-2 scale-95"
    >
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="toast-item"
        :class="getToastClasses(toast)"
        :role="toast.type === 'error' ? 'alert' : 'status'"
        :aria-labelledby="`toast-${toast.id}`"
        @click="dismissToast(toast.id)"
        tabindex="0"
        @keydown.enter="dismissToast(toast.id)"
        @keydown.space="dismissToast(toast.id)"
      >
        <span 
          class="material-icons-outlined mr-2 flex-shrink-0" 
          :class="getIconClasses(toast)"
          aria-hidden="true"
        >
          {{ getToastIcon(toast.type) }}
        </span>
        <span :id="`toast-${toast.id}`" class="flex-1 text-sm font-medium">
          {{ toast.message }}
        </span>
        <button
          v-if="toast.dismissible !== false"
          @click.stop="dismissToast(toast.id)"
          class="ml-2 p-1 rounded-full hover:bg-black hover:bg-opacity-10 transition-colors focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50"
          :aria-label="'Dismiss notification'"
          tabindex="0"
        >
          <span class="material-icons-outlined text-sm" aria-hidden="true">close</span>
        </button>
      </div>
    </transition-group>
  </div>
</template>

<script setup>
import toastStore from '@/stores/toastStore.js'

// Reactive array of toasts
const toasts = toastStore.toasts

// Get toast icon based on type
const getToastIcon = (type) => {
  switch (type) {
    case 'error':
      return 'error'
    case 'warning':
      return 'warning'
    case 'info':
      return 'info'
    case 'success':
    default:
      return 'check_circle'
  }
}

// Get toast CSS classes based on type
const getToastClasses = (toast) => {
  const baseClasses = 'toast-item cursor-pointer'
  switch (toast.type) {
    case 'error':
      return `${baseClasses} toast-error`
    case 'warning':
      return `${baseClasses} toast-warning`
    case 'info':
      return `${baseClasses} toast-info`
    case 'success':
    default:
      return `${baseClasses} toast-success`
  }
}

// Get icon color classes
const getIconClasses = (toast) => {
  switch (toast.type) {
    case 'error':
      return 'text-red-600 dark:text-red-400'
    case 'warning':
      return 'text-amber-600 dark:text-amber-400'
    case 'info':
      return 'text-blue-600 dark:text-blue-400'
    case 'success':
    default:
      return 'text-green-600 dark:text-green-400'
  }
}

// Dismiss toast function
const dismissToast = (id) => {
  toastStore.remove(id)
}
</script>

<style scoped>
.toast-item {
  display: flex;
  align-items: center;
  max-width: 24rem;
  min-width: 20rem;
  padding: 1rem;
  border-radius: 0.75rem;
  background-color: var(--c-bg-secondary);
  border: 1px solid var(--c-border);
  color: var(--c-text-primary);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  backdrop-filter: blur(8px);
  transition: all 0.2s ease-in-out;
}

.toast-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 12px -2px rgba(0, 0, 0, 0.15), 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.toast-success {
  border-left: 4px solid #16a34a; /* green */
  background: linear-gradient(135deg, rgba(22, 163, 74, 0.05), transparent);
}

.toast-error {
  border-left: 4px solid #dc2626; /* red */
  background: linear-gradient(135deg, rgba(220, 38, 38, 0.05), transparent);
}

.toast-warning {
  border-left: 4px solid #d97706; /* amber */
  background: linear-gradient(135deg, rgba(217, 119, 6, 0.05), transparent);
}

.toast-info {
  border-left: 4px solid #2563eb; /* blue */
  background: linear-gradient(135deg, rgba(37, 99, 235, 0.05), transparent);
}

.material-icons-outlined {
  font-size: 1.25rem;
}

/* Enhanced animations */
.toast-move,
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.toast-enter-from {
  opacity: 0;
  transform: translateY(-8px) scale(0.95);
}

.toast-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.95);
}

.toast-leave-active {
  position: absolute;
  right: 0;
}

/* Dark mode adjustments */
@media (prefers-color-scheme: dark) {
  .toast-item {
    background-color: rgba(0, 0, 0, 0.8);
    border-color: rgba(255, 255, 255, 0.1);
  }
}

/* Focus styles for accessibility */
.toast-item:focus {
  outline: 2px solid var(--c-text-brand);
  outline-offset: 2px;
}

/* Responsive design */
@media (max-width: 640px) {
  .toast-item {
    max-width: calc(100vw - 2rem);
    min-width: auto;
  }
}
</style>
