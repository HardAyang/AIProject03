import { defineStore } from 'pinia'
import { ElMessage } from 'element-plus'
import { login as loginApi, getUserInfo as getUserInfoApi } from '@/api/auth'
import { removeToken, setToken, getToken } from '@/utils/auth'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: getToken(),
    userInfo: {
      id: null,
      username: '',
      realName: '',
      email: '',
      phone: '',
      role: '',
      avatar: '',
      departmentId: null,
      departmentName: '',
      permissions: []
    },
    loginLoading: false
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
    isAdmin: (state) => state.userInfo.role === 'admin',
    isProjectFinance: (state) => state.userInfo.role === 'project_finance',
    isGeneralFinance: (state) => state.userInfo.role === 'general_finance',
    hasPermission: (state) => (permission) => {
      return state.userInfo.permissions.includes(permission)
    }
  },

  actions: {
    // 登录
    async login(loginForm) {
      this.loginLoading = true
      try {
        const response = await loginApi(loginForm)
        console.log('Login response:', response)

        const { token } = response.data
        console.log('Extracted token:', token)

        this.token = token
        setToken(token)

        // 获取用户信息
        await this.getUserInfo()

        ElMessage.success('登录成功')
        return true
      } catch (error) {
        console.error('Login error:', error)
        ElMessage.error(error.message || '登录失败')
        return false
      } finally {
        this.loginLoading = false
      }
    },

    // 获取用户信息
    async getUserInfo() {
      try {
        const response = await getUserInfoApi()
        const userInfo = response.data

        this.userInfo = {
          ...this.userInfo,
          ...userInfo
        }

        return userInfo
      } catch (error) {
        console.error('获取用户信息失败:', error)
        // 不要在这里调用logout，避免循环调用
        // 只清除token和用户信息，让调用方处理后续逻辑
        this.token = ''
        this.userInfo = {
          id: null,
          username: '',
          realName: '',
          email: '',
          phone: '',
          role: '',
          avatar: '',
          departmentId: null,
          departmentName: '',
          permissions: []
        }
        removeToken()
        throw error
      }
    },

    // 登出
    logout() {
      this.token = ''
      this.userInfo = {
        id: null,
        username: '',
        realName: '',
        email: '',
        phone: '',
        role: '',
        avatar: '',
        departmentId: null,
        departmentName: '',
        permissions: []
      }
      removeToken()
      ElMessage.success('已退出登录')
    },

    // 检查登录状态
    async checkLoginStatus() {
      if (this.token) {
        try {
          await this.getUserInfo()
        } catch (error) {
          this.logout()
        }
      }
    },

    // 更新用户信息
    updateUserInfo(userInfo) {
      this.userInfo = {
        ...this.userInfo,
        ...userInfo
      }
    }
  }
})