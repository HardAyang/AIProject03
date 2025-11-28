import { defineStore } from 'pinia'
import { ElMessage } from 'element-plus'
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getEmailConfigs,
  createEmailConfig,
  updateEmailConfig,
  deleteEmailConfig,
  testEmailConnection
} from '@/api/system'

export const useSystemStore = defineStore('system', {
  state: () => ({
    users: [],
    departments: [],
    emailConfigs: [],
    loading: false,
    pagination: {
      page: 1,
      limit: 20
    }
  }),

  getters: {
    userRoleOptions: () => [
      { label: '管理员', value: 'admin' },
      { label: '项目财务', value: 'project_finance' },
      { label: '总财务', value: 'general_finance' }
    ],

    userStatusOptions: () => [
      { label: '启用', value: 'active' },
      { label: '禁用', value: 'inactive' }
    ],

    emailTypeOptions: () => [
      { label: 'POP3', value: 'pop3' },
      { label: 'IMAP', value: 'imap' },
      { label: 'Exchange', value: 'exchange' }
    ],

    departmentTree: (state) => {
      // 简化：直接返回部门数组，不再构建树形结构
      return state.departments
    },

    departmentOptions: (state) => {
      // 简化：直接返回部门选项，不再有层级
      return state.departments.map(dept => ({
        label: dept.name,
        value: dept.id
      }))
    }
  },

  actions: {
    // 用户管理
    async getUsers() {
      this.loading = true
      try {
        const params = {
          page: this.pagination.page,
          limit: this.pagination.limit
        }
        const response = await getUsers(params)

        this.users = response.data.list
        return response.data
      } catch (error) {
        ElMessage.error('获取用户列表失败')
        return null
      } finally {
        this.loading = false
      }
    },

    async createUser(userData) {
      try {
        const response = await createUser(userData)
        ElMessage.success('用户创建成功')
        await this.getUsers()
        return response.data
      } catch (error) {
        ElMessage.error(error.message || '用户创建失败')
        throw error
      }
    },

    async updateUser(userId, userData) {
      try {
        const response = await updateUser(userId, userData)
        ElMessage.success('用户更新成功')
        await this.getUsers()
        return response.data
      } catch (error) {
        ElMessage.error(error.message || '用户更新失败')
        throw error
      }
    },

    async deleteUser(userId) {
      try {
        await deleteUser(userId)
        ElMessage.success('用户删除成功')
        await this.getUsers()
        return true
      } catch (error) {
        ElMessage.error('用户删除失败')
        return false
      }
    },

    // 部门管理
    async getDepartments() {
      try {
        const response = await getDepartments()
        this.departments = response.data
        return response.data
      } catch (error) {
        ElMessage.error('获取部门列表失败')
        return []
      }
    },

    async createDepartment(deptData) {
      try {
        const response = await createDepartment(deptData)
        ElMessage.success('部门创建成功')
        // 重新获取部门数据
        await this.getDepartments()
        return response.data
      } catch (error) {
        ElMessage.error(error.message || '部门创建失败')
        throw error
      }
    },

    async updateDepartment(deptId, deptData) {
      try {
        const response = await updateDepartment(deptId, deptData)
        ElMessage.success('部门更新成功')
        await this.getDepartments()
        return response.data
      } catch (error) {
        ElMessage.error(error.message || '部门更新失败')
        throw error
      }
    },

    async deleteDepartment(deptId) {
      try {
        await deleteDepartment(deptId)
        ElMessage.success('部门删除成功')
        await this.getDepartments()
        return true
      } catch (error) {
        ElMessage.error('部门删除失败')
        return false
      }
    },

    // 邮箱配置管理
    async getEmailConfigs() {
      try {
        const response = await getEmailConfigs()
        this.emailConfigs = response.data
        return response.data
      } catch (error) {
        ElMessage.error('获取邮箱配置失败')
        return []
      }
    },

    async createEmailConfig(configData) {
      try {
        const response = await createEmailConfig(configData)
        ElMessage.success('邮箱配置创建成功')
        await this.getEmailConfigs()
        return response.data
      } catch (error) {
        ElMessage.error(error.message || '邮箱配置创建失败')
        throw error
      }
    },

    async updateEmailConfig(configId, configData) {
      try {
        const response = await updateEmailConfig(configId, configData)
        ElMessage.success('邮箱配置更新成功')
        await this.getEmailConfigs()
        return response.data
      } catch (error) {
        ElMessage.error(error.message || '邮箱配置更新失败')
        throw error
      }
    },

    async deleteEmailConfig(configId) {
      try {
        await deleteEmailConfig(configId)
        ElMessage.success('邮箱配置删除成功')
        await this.getEmailConfigs()
        return true
      } catch (error) {
        ElMessage.error('邮箱配置删除失败')
        return false
      }
    },

    async testEmailConnection(configId) {
      try {
        const response = await testEmailConnection(configId)
        ElMessage.success('邮箱连接测试成功')
        return response.data
      } catch (error) {
        ElMessage.error('邮箱连接测试失败')
        return false
      }
    },

    // 设置分页
    setPagination(pagination) {
      this.pagination = { ...this.pagination, ...pagination }
    }
  }
})