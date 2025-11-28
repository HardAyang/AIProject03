import { defineStore } from 'pinia'
import { ElMessage } from 'element-plus'
import {
  getProjectList,
  getProjectDetail,
  createProject,
  updateProject,
  deleteProject,
  addProjectPayment,
  getProjectPayments
} from '@/api/projects'

export const useProjectsStore = defineStore('projects', {
  state: () => ({
    projects: [],
    projectDetail: null,
    projectPayments: [],
    loading: false,
    total: 0,
    pagination: {
      page: 1,
      limit: 20
    },
    filters: {
      keyword: '',
      status: '',
      startDate: '',
      endDate: ''
    }
  }),

  getters: {
    projectOptions: (state) => {
      return state.projects.map(project => ({
        label: `${project.projectCode} - ${project.projectName}`,
        value: project.id
      }))
    },

    projectStatusOptions: () => [
      { label: '进行中', value: 'ongoing' },
      { label: '已完成', value: 'completed' },
      { label: '已暂停', value: 'paused' },
      { label: '已取消', value: 'cancelled' }
    ],

    projectTypeOptions: () => [
      { label: '工程项目', value: 'engineering' },
      { label: '产品销售', value: 'product_sales' },
      { label: '服务', value: 'service' },
      { label: '其他', value: 'other' }
    ]
  },

  actions: {
    // 获取项目列表
    async getProjects() {
      this.loading = true
      try {
        const params = {
          page: this.pagination.page,
          limit: this.pagination.limit,
          ...this.filters
        }
        const response = await getProjectList(params)

        this.projects = response.data.list
        this.total = response.data.total
        return response.data
      } catch (error) {
        ElMessage.error('获取项目列表失败')
        return null
      } finally {
        this.loading = false
      }
    },

    // 获取项目详情
    async getProjectDetail(id) {
      this.loading = true
      try {
        const response = await getProjectDetail(id)
        this.projectDetail = response.data
        return response.data
      } catch (error) {
        ElMessage.error('获取项目详情失败')
        return null
      } finally {
        this.loading = false
      }
    },

    // 创建项目
    async createProject(projectData) {
      try {
        const response = await createProject(projectData)
        ElMessage.success('项目创建成功')
        await this.getProjects()
        return response.data
      } catch (error) {
        ElMessage.error(error.message || '项目创建失败')
        throw error
      }
    },

    // 更新项目
    async updateProject(id, projectData) {
      try {
        const response = await updateProject(id, projectData)
        ElMessage.success('项目更新成功')
        await this.getProjects()
        return response.data
      } catch (error) {
        ElMessage.error(error.message || '项目更新失败')
        throw error
      }
    },

    // 删除项目
    async deleteProject(id) {
      try {
        await deleteProject(id)
        ElMessage.success('项目删除成功')
        await this.getProjects()
        return true
      } catch (error) {
        ElMessage.error('项目删除失败')
        return false
      }
    },

    // 获取项目回款记录
    async getProjectPayments(projectId) {
      try {
        const response = await getProjectPayments(projectId)
        this.projectPayments = response.data
        return response.data
      } catch (error) {
        ElMessage.error('获取回款记录失败')
        return []
      }
    },

    // 添加项目回款
    async addProjectPayment(projectId, paymentData) {
      try {
        const response = await addProjectPayment(projectId, paymentData)
        ElMessage.success('回款记录添加成功')
        await this.getProjectPayments(projectId)
        return response.data
      } catch (error) {
        ElMessage.error(error.message || '回款记录添加失败')
        throw error
      }
    },

    // 设置筛选条件
    setFilters(filters) {
      this.filters = { ...this.filters, ...filters }
      this.pagination.page = 1
    },

    // 设置分页
    setPagination(pagination) {
      this.pagination = { ...this.pagination, ...pagination }
    },

    // 重置筛选条件
    resetFilters() {
      this.filters = {
        keyword: '',
        status: '',
        startDate: '',
        endDate: ''
      }
      this.pagination.page = 1
    },

    // 清空项目详情
    clearProjectDetail() {
      this.projectDetail = null
      this.projectPayments = []
    }
  }
})