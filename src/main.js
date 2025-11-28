import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import App from './App.vue'
import router from './router'
import './styles/index.scss'

const app = createApp(App)

// 注册Element Plus图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(createPinia())
app.use(router)
app.use(ElementPlus, {
  locale: zhCn,
})

// 添加全局错误处理，忽略 Element Plus 的 port object 错误
app.config.errorHandler = (err, instance, info) => {
  // 忽略 Element Plus 的 disconnected port object 错误
  if (err.message && err.message.includes('Attempting to use a disconnected port object')) {
    console.warn('Ignoring Element Plus port object error:', err.message)
    return
  }

  // 其他错误正常处理
  console.error('Vue Error:', err)
  console.error('Error Info:', info)
}

// 全局未捕获错误处理
window.addEventListener('error', (event) => {
  if (event.message && event.message.includes('Attempting to use a disconnected port object')) {
    console.warn('Ignoring Element Plus port object error:', event.message)
    event.preventDefault()
  }
})

// 全局未处理的 Promise 拒绝
window.addEventListener('unhandledrejection', (event) => {
  if (event.reason && event.reason.message &&
      event.reason.message.includes('Attempting to use a disconnected port object')) {
    console.warn('Ignoring Element Plus port object error:', event.reason.message)
    event.preventDefault()
  }
})

app.mount('#app')