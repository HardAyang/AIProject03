import request from './request'
import { mockUsers } from './mock'

// 登录
export const login = async (loginForm) => {
  console.log('Login attempt:', loginForm)

  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 1000))

  const user = mockUsers.find(u =>
    u.username === loginForm.username &&
    u.password === loginForm.password
  )

  console.log('Found user:', user)

  if (user) {
    const token = `mock_token_${user.id}_${Date.now()}`
    const userInfo = {
      id: user.id,
      username: user.username,
      realName: user.realName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
      departmentId: user.departmentId,
      departmentName: user.departmentName,
      permissions: user.permissions
    }

    console.log('Login successful, token:', token)

    // 直接返回数据，让响应拦截器处理
    return {
      data: {
        token,
        user: userInfo
      }
    }
  } else {
    console.log('Login failed: Invalid credentials')
    const error = new Error('用户名或密码错误')
    throw error
  }
}

// 获取用户信息
export const getUserInfo = async () => {
  console.log('Getting user info...')

  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 500))

  // 模拟从token解析用户信息
  const token = localStorage.getItem('finance_token')
  console.log('Token from storage:', token)

  if (!token) {
    const error = new Error('未找到登录token')
    console.error('No token found')
    throw error
  }

  // 从token中解析用户ID (token格式: mock_token_{userId}_{timestamp})
  const tokenParts = token.split('_')
  const userId = parseInt(tokenParts[2])
  console.log('Extracted user ID:', userId)

  const user = mockUsers.find(u => u.id === userId)
  console.log('Found user for info:', user)

  if (!user) {
    const error = new Error('用户不存在')
    console.error('User not found')
    throw error
  }

  // 直接返回数据，让响应拦截器处理
  return {
    data: {
      id: user.id,
      username: user.username,
      realName: user.realName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
      departmentId: user.departmentId,
      departmentName: user.departmentName,
      permissions: user.permissions
    }
  }
}

// 登出
export const logout = async () => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 300))

  return {
    success: true,
    data: null
  }
}

// 修改密码
export const changePassword = async (passwordData) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 800))

  return {
    success: true,
    data: null
  }
}