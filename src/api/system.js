import request from './request'
import { mockUsers, mockDepartments, mockEmailConfigs } from './mock'

// 用户管理
export const getUsers = async (params) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 500))

  let filteredUsers = [...mockUsers]

  // 模拟分页
  const total = filteredUsers.length
  const start = (params.page - 1) * params.limit
  const end = start + params.limit
  const list = filteredUsers.slice(start, end)

  // 不返回密码字段
  const listWithoutPassword = list.map(({ password, ...user }) => user)

  return {
    success: true,
    data: {
      list: listWithoutPassword,
      total,
      page: params.page,
      limit: params.limit
    }
  }
}

export const createUser = async (userData) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 800))

  const newUser = {
    id: mockUsers.length + 1,
    ...userData,
    status: 'active',
    createdAt: new Date().toISOString(),
    lastLoginAt: null
  }

  mockUsers.push(newUser)

  // 不返回密码字段
  const { password, ...userWithoutPassword } = newUser

  return {
    success: true,
    data: userWithoutPassword
  }
}

export const updateUser = async (userId, userData) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 800))

  const userIndex = mockUsers.findIndex(u => u.id === parseInt(userId))

  if (userIndex === -1) {
    throw new Error('用户不存在')
  }

  mockUsers[userIndex] = {
    ...mockUsers[userIndex],
    ...userData
  }

  // 不返回密码字段
  const { password, ...userWithoutPassword } = mockUsers[userIndex]

  return {
    success: true,
    data: userWithoutPassword
  }
}

export const deleteUser = async (userId) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 500))

  const userIndex = mockUsers.findIndex(u => u.id === parseInt(userId))

  if (userIndex === -1) {
    throw new Error('用户不存在')
  }

  mockUsers.splice(userIndex, 1)

  return {
    success: true,
    data: null
  }
}

// 部门管理
export const getDepartments = async () => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 300))

  return {
    success: true,
    data: mockDepartments
  }
}

export const createDepartment = async (deptData) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 600))

  // 只支持一级部门，强制设置 parentId 为 null
  const normalizedDeptData = {
    ...deptData,
    parentId: null, // 强制设置为一级部门
    leaderId: deptData.leaderId ? parseInt(deptData.leaderId) : null
  }

  const newDept = {
    id: Math.max(...mockDepartments.map(d => d.id)) + 1,
    ...normalizedDeptData,
    createdAt: new Date().toISOString()
  }

  // 添加到部门数组中
  mockDepartments.push(newDept)

  console.log('Created new department:', newDept)

  return {
    success: true,
    data: newDept
  }
}

export const updateDepartment = async (deptId, deptData) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 600))

  const deptIndex = mockDepartments.findIndex(d => d.id === parseInt(deptId))

  if (deptIndex === -1) {
    throw new Error('部门不存在')
  }

  mockDepartments[deptIndex] = {
    ...mockDepartments[deptIndex],
    ...deptData
  }

  return {
    success: true,
    data: mockDepartments[deptIndex]
  }
}

export const deleteDepartment = async (deptId) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 500))

  const deptIndex = mockDepartments.findIndex(d => d.id === parseInt(deptId))

  if (deptIndex === -1) {
    throw new Error('部门不存在')
  }

  // 检查是否有子部门
  const hasChildren = mockDepartments.some(d => d.parentId === parseInt(deptId))
  if (hasChildren) {
    throw new Error('该部门下有子部门，无法删除')
  }

  // 检查是否有用户
  const hasUsers = mockUsers.some(u => u.departmentId === parseInt(deptId))
  if (hasUsers) {
    throw new Error('该部门下有用户，无法删除')
  }

  mockDepartments.splice(deptIndex, 1)

  return {
    success: true,
    data: null
  }
}

// 邮箱配置管理
export const getEmailConfigs = async () => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 300))

  // 不返回密码字段
  const listWithoutPassword = mockEmailConfigs.map(({ password, ...config }) => config)

  return {
    success: true,
    data: listWithoutPassword
  }
}

export const createEmailConfig = async (configData) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 800))

  const newConfig = {
    id: mockEmailConfigs.length + 1,
    ...configData,
    isEncrypted: true,
    lastSyncTime: null,
    syncStatus: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }

  mockEmailConfigs.push(newConfig)

  // 不返回密码字段
  const { password, ...configWithoutPassword } = newConfig

  return {
    success: true,
    data: configWithoutPassword
  }
}

export const updateEmailConfig = async (configId, configData) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 800))

  const configIndex = mockEmailConfigs.findIndex(c => c.id === parseInt(configId))

  if (configIndex === -1) {
    throw new Error('邮箱配置不存在')
  }

  mockEmailConfigs[configIndex] = {
    ...mockEmailConfigs[configIndex],
    ...configData,
    updatedAt: new Date().toISOString()
  }

  // 不返回密码字段
  const { password, ...configWithoutPassword } = mockEmailConfigs[configIndex]

  return {
    success: true,
    data: configWithoutPassword
  }
}

export const deleteEmailConfig = async (configId) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 500))

  const configIndex = mockEmailConfigs.findIndex(c => c.id === parseInt(configId))

  if (configIndex === -1) {
    throw new Error('邮箱配置不存在')
  }

  mockEmailConfigs.splice(configIndex, 1)

  return {
    success: true,
    data: null
  }
}

export const testEmailConnection = async (configId) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 2000))

  // 模拟连接测试
  const success = Math.random() > 0.1 // 90% 成功率

  if (!success) {
    throw new Error('邮箱连接测试失败，请检查配置信息')
  }

  // 更新最后同步时间
  const configIndex = mockEmailConfigs.findIndex(c => c.id === parseInt(configId))
  if (configIndex !== -1) {
    mockEmailConfigs[configIndex].lastSyncTime = new Date().toISOString()
    mockEmailConfigs[configIndex].syncStatus = 'success'
  }

  return {
    success: true,
    data: {
      message: '邮箱连接测试成功',
      testTime: new Date().toISOString()
    }
  }
}