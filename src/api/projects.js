import request from './request'
import { mockProjects, mockProjectPayments } from './mock'

// 获取项目列表
export const getProjectList = async (params) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 500))

  let filteredProjects = [...mockProjects]

  // 筛选
  if (params.keyword) {
    filteredProjects = filteredProjects.filter(project =>
      project.projectName.includes(params.keyword) ||
      project.projectCode.includes(params.keyword) ||
      project.clientName.includes(params.keyword)
    )
  }

  if (params.status) {
    filteredProjects = filteredProjects.filter(project =>
      project.status === params.status
    )
  }

  if (params.startDate) {
    filteredProjects = filteredProjects.filter(project =>
      project.startDate >= params.startDate
    )
  }

  if (params.endDate) {
    filteredProjects = filteredProjects.filter(project =>
      project.startDate <= params.endDate
    )
  }

  // 分页
  const total = filteredProjects.length
  const start = (params.page - 1) * params.limit
  const end = start + params.limit
  const list = filteredProjects.slice(start, end)

  return {
    success: true,
    data: {
      list,
      total,
      page: params.page,
      limit: params.limit
    }
  }
}

// 获取项目详情
export const getProjectDetail = async (id) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 300))

  const project = mockProjects.find(p => p.id === parseInt(id))

  if (!project) {
    throw new Error('项目不存在')
  }

  // 获取项目回款记录
  const payments = mockProjectPayments.filter(p => p.projectId === parseInt(id))

  return {
    success: true,
    data: {
      ...project,
      payments
    }
  }
}

// 创建项目
export const createProject = async (projectData) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 800))

  const newProject = {
    id: mockProjects.length + 1,
    ...projectData,
    totalPayment: 0,
    createdById: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }

  mockProjects.push(newProject)

  return {
    success: true,
    data: newProject
  }
}

// 更新项目
export const updateProject = async (id, projectData) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 800))

  const projectIndex = mockProjects.findIndex(p => p.id === parseInt(id))

  if (projectIndex === -1) {
    throw new Error('项目不存在')
  }

  mockProjects[projectIndex] = {
    ...mockProjects[projectIndex],
    ...projectData,
    updatedAt: new Date().toISOString()
  }

  return {
    success: true,
    data: mockProjects[projectIndex]
  }
}

// 删除项目
export const deleteProject = async (id) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 500))

  const projectIndex = mockProjects.findIndex(p => p.id === parseInt(id))

  if (projectIndex === -1) {
    throw new Error('项目不存在')
  }

  mockProjects.splice(projectIndex, 1)

  return {
    success: true,
    data: null
  }
}

// 获取项目回款记录
export const getProjectPayments = async (projectId) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 300))

  const payments = mockProjectPayments.filter(p => p.projectId === parseInt(projectId))

  return {
    success: true,
    data: payments
  }
}

// 添加项目回款
export const addProjectPayment = async (projectId, paymentData) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 600))

  const newPayment = {
    id: mockProjectPayments.length + 1,
    projectId: parseInt(projectId),
    ...paymentData,
    createdById: 1,
    createdAt: new Date().toISOString()
  }

  mockProjectPayments.push(newPayment)

  // 更新项目总回款
  const project = mockProjects.find(p => p.id === parseInt(projectId))
  if (project) {
    project.totalPayment = mockProjectPayments
      .filter(p => p.projectId === parseInt(projectId))
      .reduce((sum, p) => sum + p.amount, 0)
    project.updatedAt = new Date().toISOString()
  }

  return {
    success: true,
    data: newPayment
  }
}