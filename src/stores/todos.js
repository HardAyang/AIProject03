import { defineStore } from 'pinia'
import { ElMessage } from 'element-plus'
import {
  getTodoList,
  updateTodoStatus,
  batchAssignProjects,
  batchUpdateStatus
} from '@/api/todos'

export const useTodosStore = defineStore('todos', {
  state: () => ({
    todos: [],
    loading: false,
    statistics: {
      pending: 0,
      toPay: 0,
      total: 0
    }
  }),

  getters: {
    todoStatusOptions: () => [
      { label: '待处理', value: 'pending' },
      { label: '代付', value: 'to_pay' },
      { label: '已付', value: 'paid' }
    ],

    pendingTodos: (state) => {
      return state.todos.filter(todo => todo.status === 'pending')
    },

    toPayTodos: (state) => {
      return state.todos.filter(todo => todo.status === 'to_pay')
    },

    paidTodos: (state) => {
      return state.todos.filter(todo => todo.status === 'paid')
    }
  },

  actions: {
    // 获取待办事项列表
    async getTodos() {
      this.loading = true
      try {
        const response = await getTodoList()

        this.todos = response.data.list
        this.statistics = response.data.statistics

        return response.data
      } catch (error) {
        ElMessage.error('获取待办事项失败')
        return null
      } finally {
        this.loading = false
      }
    },

    // 更新待办事项状态
    async updateTodoStatus(todoId, status, note = '') {
      try {
        const response = await updateTodoStatus(todoId, { status, note })
        ElMessage.success('状态更新成功')

        // 更新本地数据
        const todo = this.todos.find(item => item.id === todoId)
        if (todo) {
          todo.status = status
          todo.note = note
          todo.processedTime = new Date().toISOString()
        }

        // 更新统计
        await this.getTodos()

        return response.data
      } catch (error) {
        ElMessage.error('状态更新失败')
        return false
      }
    },

    // 批量分配项目
    async batchAssignProject(todoIds, projectId) {
      try {
        const response = await batchAssignProjects(todoIds, projectId)
        ElMessage.success('项目分配成功')

        // 更新本地数据
        todoIds.forEach(todoId => {
          const todo = this.todos.find(item => item.id === todoId)
          if (todo) {
            todo.projectId = projectId
            todo.status = 'to_pay'
          }
        })

        // 更新统计
        await this.getTodos()

        return response.data
      } catch (error) {
        ElMessage.error('项目分配失败')
        return false
      }
    },

    // 批量更新状态
    async batchUpdateStatus(todoIds, status) {
      try {
        const response = await batchUpdateStatus(todoIds, status)
        ElMessage.success('批量状态更新成功')

        // 更新本地数据
        todoIds.forEach(todoId => {
          const todo = this.todos.find(item => item.id === todoId)
          if (todo) {
            todo.status = status
            todo.processedTime = new Date().toISOString()
          }
        })

        // 更新统计
        await this.getTodos()

        return response.data
      } catch (error) {
        ElMessage.error('批量状态更新失败')
        return false
      }
    },

    // 获取未匹配发票的待办事项
    getUnmatchedInvoices() {
      return this.todos.filter(todo =>
        todo.status === 'pending' && !todo.projectId
      )
    },

    // 获取需要处理的项目发票
    getProjectInvoices() {
      return this.todos.filter(todo =>
        todo.projectId && todo.status !== 'paid'
      )
    }
  }
})