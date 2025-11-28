import { defineStore } from 'pinia'
import { ElMessage } from 'element-plus'
import {
  getInvoiceList,
  getInvoiceDetail,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  uploadInvoice,
  matchInvoiceWithProject,
  batchUpdateInvoiceStatus,
  exportInvoices
} from '@/api/invoices'

export const useInvoicesStore = defineStore('invoices', {
  state: () => ({
    invoices: [],
    invoiceDetail: null,
    loading: false,
    uploading: false,
    total: 0,
    pagination: {
      page: 1,
      limit: 20
    },
    filters: {
      keyword: '',
      status: '',
      projectId: '',
      startDate: '',
      endDate: '',
      source: ''
    }
  }),

  getters: {
    invoiceStatusOptions: () => [
      { label: '待处理', value: 'pending' },
      { label: '代付', value: 'to_pay' },
      { label: '已付', value: 'paid' }
    ],

    invoiceSourceOptions: () => [
      { label: '邮件抓取', value: 'email' },
      { label: '手动上传', value: 'manual' },
      { label: 'OCR识别', value: 'ocr' }
    ],

    invoiceTypeOptions: () => [
      { label: '增值税专用发票', value: 'special_vat' },
      { label: '增值税普通发票', value: 'ordinary_vat' },
      { label: '其他', value: 'other' }
    ],

    pendingInvoicesCount: (state) => {
      return state.invoices.filter(invoice => invoice.status === 'pending').length
    },

    totalAmount: (state) => {
      return state.invoices.reduce((sum, invoice) => sum + (invoice.totalAmount || 0), 0)
    }
  },

  actions: {
    // 获取发票列表
    async getInvoices() {
      this.loading = true
      try {
        const params = {
          page: this.pagination.page,
          limit: this.pagination.limit,
          ...this.filters
        }
        const response = await getInvoiceList(params)

        this.invoices = response.data.list
        this.total = response.data.total
        return response.data
      } catch (error) {
        ElMessage.error('获取发票列表失败')
        return null
      } finally {
        this.loading = false
      }
    },

    // 获取发票详情
    async getInvoiceDetail(id) {
      this.loading = true
      try {
        const response = await getInvoiceDetail(id)
        this.invoiceDetail = response.data
        return response.data
      } catch (error) {
        ElMessage.error('获取发票详情失败')
        return null
      } finally {
        this.loading = false
      }
    },

    // 创建发票
    async createInvoice(invoiceData) {
      try {
        const response = await createInvoice(invoiceData)
        ElMessage.success('发票创建成功')
        await this.getInvoices()
        return response.data
      } catch (error) {
        ElMessage.error(error.message || '发票创建失败')
        throw error
      }
    },

    // 更新发票
    async updateInvoice(id, invoiceData) {
      try {
        const response = await updateInvoice(id, invoiceData)
        ElMessage.success('发票更新成功')
        await this.getInvoices()
        return response.data
      } catch (error) {
        ElMessage.error(error.message || '发票更新失败')
        throw error
      }
    },

    // 删除发票
    async deleteInvoice(id) {
      try {
        await deleteInvoice(id)
        ElMessage.success('发票删除成功')
        await this.getInvoices()
        return true
      } catch (error) {
        ElMessage.error('发票删除失败')
        return false
      }
    },

    // 上传发票文件
    async uploadInvoiceFile(file, projectId = null) {
      this.uploading = true
      try {
        const formData = new FormData()
        formData.append('file', file)
        if (projectId) {
          formData.append('projectId', projectId)
        }

        const response = await uploadInvoice(formData)
        ElMessage.success('发票上传成功')
        await this.getInvoices()
        return response.data
      } catch (error) {
        ElMessage.error(error.message || '发票上传失败')
        throw error
      } finally {
        this.uploading = false
      }
    },

    // OCR识别发票
    async recognizeInvoice(file) {
      this.uploading = true
      try {
        const formData = new FormData()
        formData.append('file', file)

        const response = await uploadInvoice(formData, { ocr: true })
        ElMessage.success('发票识别成功')
        return response.data
      } catch (error) {
        ElMessage.error(error.message || '发票识别失败')
        throw error
      } finally {
        this.uploading = false
      }
    },

    // 匹配发票到项目
    async matchToProject(invoiceId, projectId) {
      try {
        const response = await matchInvoiceWithProject(invoiceId, projectId)
        ElMessage.success('发票匹配成功')
        await this.getInvoices()
        return response.data
      } catch (error) {
        ElMessage.error('发票匹配失败')
        return false
      }
    },

    // 批量更新发票状态
    async batchUpdateStatus(invoiceIds, status) {
      try {
        const response = await batchUpdateInvoiceStatus(invoiceIds, status)
        ElMessage.success('状态更新成功')
        await this.getInvoices()
        return response.data
      } catch (error) {
        ElMessage.error('状态更新失败')
        return false
      }
    },

    // 导出发票
    async exportInvoiceData(exportParams = {}) {
      try {
        const params = { ...this.filters, ...exportParams }
        const response = await exportInvoices(params)

        // 下载文件
        const blob = new Blob([response.data], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `发票列表_${new Date().toLocaleDateString()}.xlsx`
        link.click()
        window.URL.revokeObjectURL(url)

        ElMessage.success('导出成功')
        return true
      } catch (error) {
        ElMessage.error('导出失败')
        return false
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
        projectId: '',
        startDate: '',
        endDate: '',
        source: ''
      }
      this.pagination.page = 1
    },

    // 清空发票详情
    clearInvoiceDetail() {
      this.invoiceDetail = null
    }
  }
})