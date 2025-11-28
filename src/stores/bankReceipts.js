import { defineStore } from 'pinia'
import { ElMessage } from 'element-plus'
import {
  getBankReceiptList,
  getBankReceiptDetail,
  createBankReceipt,
  updateBankReceipt,
  deleteBankReceipt,
  uploadBankReceipt,
  matchWithInvoice,
  autoMatch,
  unmatchReceipt,
  batchOperate
} from '@/api/bankReceipts'

export const useBankReceiptsStore = defineStore('bankReceipts', {
  state: () => ({
    bankReceipts: [],
    bankReceiptDetail: null,
    unmatchedReceipts: [],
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
      matchStatus: '',
      startDate: '',
      endDate: '',
      source: ''
    }
  }),

  getters: {
    receiptStatusOptions: () => [
      { label: '草稿', value: 'draft' },
      { label: '待审核', value: 'pending' },
      { label: '已确认', value: 'confirmed' },
      { label: '已取消', value: 'cancelled' }
    ],

    matchStatusOptions: () => [
      { label: '未匹配', value: 'unmatched' },
      { label: '已匹配', value: 'matched' },
      { label: '匹配失败', value: 'match_failed' }
    ],

    receiptSourceOptions: () => [
      { label: '邮件抓取', value: 'email' },
      { label: '手动上传', value: 'manual' },
      { label: 'OCR识别', value: 'ocr' }
    ],

    transactionTypeOptions: () => [
      { label: '转账', value: 'transfer' },
      { label: '支票', value: 'check' },
      { label: '现金', value: 'cash' },
      { label: '其他', value: 'other' }
    ],

    unmatchedReceiptsCount: (state) => {
      return state.bankReceipts.filter(receipt => receipt.matchStatus === 'unmatched').length
    },

    totalAmount: (state) => {
      return state.bankReceipts.reduce((sum, receipt) => sum + (receipt.amount || 0), 0)
    }
  },

  actions: {
    // 获取银行回单列表
    async getBankReceipts() {
      this.loading = true
      try {
        const params = {
          page: this.pagination.page,
          limit: this.pagination.limit,
          ...this.filters
        }
        const response = await getBankReceiptList(params)

        this.bankReceipts = response.data.list
        this.total = response.data.total
        return response.data
      } catch (error) {
        ElMessage.error('获取银行回单列表失败')
        return null
      } finally {
        this.loading = false
      }
    },

    // 获取银行回单详情
    async getBankReceiptDetail(id) {
      this.loading = true
      try {
        const response = await getBankReceiptDetail(id)
        this.bankReceiptDetail = response.data
        return response.data
      } catch (error) {
        ElMessage.error('获取银行回单详情失败')
        return null
      } finally {
        this.loading = false
      }
    },

    // 创建银行回单
    async createBankReceipt(receiptData) {
      try {
        const response = await createBankReceipt(receiptData)
        ElMessage.success('银行回单创建成功')
        await this.getBankReceipts()
        return response.data
      } catch (error) {
        ElMessage.error(error.message || '银行回单创建失败')
        throw error
      }
    },

    // 更新银行回单
    async updateBankReceipt(id, receiptData) {
      try {
        const response = await updateBankReceipt(id, receiptData)
        ElMessage.success('银行回单更新成功')
        await this.getBankReceipts()
        return response.data
      } catch (error) {
        ElMessage.error(error.message || '银行回单更新失败')
        throw error
      }
    },

    // 删除银行回单
    async deleteBankReceipt(id) {
      try {
        await deleteBankReceipt(id)
        ElMessage.success('银行回单删除成功')
        await this.getBankReceipts()
        return true
      } catch (error) {
        ElMessage.error('银行回单删除失败')
        return false
      }
    },

    // 上传银行回单文件
    async uploadBankReceiptFile(file) {
      this.uploading = true
      try {
        const formData = new FormData()
        formData.append('file', file)

        const response = await uploadBankReceipt(formData)
        ElMessage.success('银行回单上传成功')
        await this.getBankReceipts()
        return response.data
      } catch (error) {
        ElMessage.error(error.message || '银行回单上传失败')
        throw error
      } finally {
        this.uploading = false
      }
    },

    // OCR识别银行回单
    async recognizeBankReceipt(file) {
      this.uploading = true
      try {
        const formData = new FormData()
        formData.append('file', file)

        const response = await uploadBankReceipt(formData, { ocr: true })
        ElMessage.success('银行回单识别成功')
        return response.data
      } catch (error) {
        ElMessage.error(error.message || '银行回单识别失败')
        throw error
      } finally {
        this.uploading = false
      }
    },

    // 手动匹配回单与发票
    async matchWithInvoice(receiptId, invoiceId) {
      try {
        const response = await matchWithInvoice(receiptId, invoiceId)
        ElMessage.success('匹配成功')
        await this.getBankReceipts()
        return response.data
      } catch (error) {
        ElMessage.error('匹配失败')
        return false
      }
    },

    // 自动匹配
    async autoMatchReceipt(receiptId) {
      try {
        const response = await autoMatch(receiptId)
        ElMessage.success('自动匹配成功')
        await this.getBankReceipts()
        return response.data
      } catch (error) {
        ElMessage.error('自动匹配失败')
        return false
      }
    },

    // 取消匹配
    async cancelMatch(receiptId, reason = '') {
      try {
        const response = await unmatchReceipt(receiptId, reason)
        ElMessage.success('取消匹配成功')
        await this.getBankReceipts()
        return response.data
      } catch (error) {
        ElMessage.error('取消匹配失败')
        return false
      }
    },

    // 批量操作
    async batchOperation(ids, operation, operationData = {}) {
      try {
        const response = await batchOperate(ids, operation, operationData)
        ElMessage.success('批量操作成功')
        await this.getBankReceipts()
        return response.data
      } catch (error) {
        ElMessage.error('批量操作失败')
        return false
      }
    },

    // 获取未匹配的回单
    async getUnmatchedReceipts() {
      try {
        const response = await getBankReceiptList({ matchStatus: 'unmatched', limit: 100 })
        this.unmatchedReceipts = response.data.list
        return response.data
      } catch (error) {
        ElMessage.error('获取未匹配回单失败')
        return []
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
        matchStatus: '',
        startDate: '',
        endDate: '',
        source: ''
      }
      this.pagination.page = 1
    },

    // 清空银行回单详情
    clearBankReceiptDetail() {
      this.bankReceiptDetail = null
    }
  }
})