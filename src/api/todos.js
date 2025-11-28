import request from './request'
import { mockTodos, mockInvoices } from './mock'

// 获取待办事项列表
export const getTodoList = async () => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 500))

  // 统计数据
  const statistics = {
    pending: mockTodos.filter(todo => todo.status === 'pending').length,
    toPay: mockTodos.filter(todo => todo.status === 'to_pay').length,
    total: mockTodos.length
  }

  // 关联发票信息
  const listWithInvoice = mockTodos.map(todo => {
    const invoice = mockInvoices.find(i => i.id === todo.invoiceId)
    return {
      ...todo,
      invoice: invoice || null
    }
  })

  return {
    success: true,
    data: {
      list: listWithInvoice,
      statistics
    }
  }
}

// 更新待办事项状态
export const updateTodoStatus = async (todoId, updateData) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 600))

  const todoIndex = mockTodos.findIndex(t => t.id === parseInt(todoId))

  if (todoIndex === -1) {
    throw new Error('待办事项不存在')
  }

  mockTodos[todoIndex] = {
    ...mockTodos[todoIndex],
    ...updateData,
    processedTime: new Date().toISOString()
  }

  return {
    success: true,
    data: mockTodos[todoIndex]
  }
}

// 批量分配项目
export const batchAssignProjects = async (todoIds, projectId) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 1000))

  todoIds.forEach(todoId => {
    const todoIndex = mockTodos.findIndex(t => t.id === parseInt(todoId))
    if (todoIndex !== -1) {
      mockTodos[todoIndex].projectId = parseInt(projectId)
      mockTodos[todoIndex].status = 'to_pay'
      mockTodos[todoIndex].processedTime = new Date().toISOString()
    }
  })

  return {
    success: true,
    data: null
  }
}

// 批量更新状态
export const batchUpdateStatus = async (todoIds, status) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 1000))

  todoIds.forEach(todoId => {
    const todoIndex = mockTodos.findIndex(t => t.id === parseInt(todoId))
    if (todoIndex !== -1) {
      mockTodos[todoIndex].status = status
      mockTodos[todoIndex].processedTime = new Date().toISOString()
    }
  })

  return {
    success: true,
    data: null
  }
}