import './main.css'
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { workspaceStore } from '@/stores/workspaceStore'
import { clickOutside } from '@/directives/clickOutside'
import authManager from '@/utils/auth'

const app = createApp(App)

// Register global directives
app.directive('click-outside', clickOutside)

app.use(router)
app.mount('#app')

// ensure workspace store initializes and persists
void workspaceStore

// Initialize authentication system
authManager.init()
