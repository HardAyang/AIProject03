<template>
  <div class="receipt-detail-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="header-left">
        <el-button type="text" @click="$router.go(-1)">
          <el-icon><ArrowLeft /></el-icon>
          返回
        </el-button>
        <h1 class="page-title">银行回单详情 - {{ receiptData?.receiptNumber }}</h1>
      </div>
      <div class="page-actions">
        <el-button @click="previewFile">
          <el-icon><View /></el-icon>
          预览文件
        </el-button>
        <el-button @click="downloadFile">
          <el-icon><Download /></el-icon>
          下载文件
        </el-button>
        <el-button type="primary" @click="editReceipt">
          <el-icon><Edit /></el-icon>
          编辑回单
        </el-button>
      </div>
    </div>

    <div v-loading="loading" class="content-container">
      <template v-if="receiptData">
      <!-- 回单状态卡片 -->
      <el-card class="status-card">
        <div class="status-content">
          <div class="status-left">
            <h3>回单状态</h3>
            <div class="status-tags">
              <el-tag :type="getStatusType(receiptData.receiptStatus)" size="large">
                {{ getStatusText(receiptData.receiptStatus) }}
              </el-tag>
              <el-tag :type="getMatchStatusType(receiptData.matchStatus)" size="large">
                {{ getMatchStatusText(receiptData.matchStatus) }}
              </el-tag>
            </div>
          </div>
          <div class="status-right">
            <div class="status-actions">
              <el-button
                v-if="receiptData.matchStatus === 'unmatched'"
                type="primary"
                @click="autoMatch"
              >
                自动匹配
              </el-button>
              <el-button
                v-if="receiptData.matchStatus === 'unmatched'"
                @click="showMatchDialog = true"
              >
                手动匹配
              </el-button>
              <el-button
                v-if="receiptData.matchStatus === 'matched'"
                type="warning"
                @click="cancelMatch"
              >
                取消匹配
              </el-button>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 回单基本信息 -->
      <el-card class="info-card">
        <template #header>
          <h3>回单基本信息</h3>
        </template>

        <el-row :gutter="24">
          <el-col :span="8">
            <div class="info-item">
              <label>回单号</label>
              <span class="important">{{ receiptData.receiptNumber }}</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <label>交易日期</label>
              <span>{{ receiptData.transactionDate }}</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <label>交易金额</label>
              <span class="amount-text">¥{{ formatMoney(receiptData.amount) }}</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <label>货币类型</label>
              <span>{{ receiptData.currency }}</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <label>交易类型</label>
              <el-tag :type="getTransactionTypeColor(receiptData.transactionType)">
                {{ getTransactionTypeText(receiptData.transactionType) }}
              </el-tag>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <label>来源</label>
              <el-tag :type="getSourceType(receiptData.source)" size="small">
                {{ getSourceText(receiptData.source) }}
              </el-tag>
            </div>
          </el-col>
          <el-col :span="24">
            <div class="info-item">
              <label>付款用途</label>
              <span>{{ receiptData.paymentPurpose || '-' }}</span>
            </div>
          </el-col>
        </el-row>
      </el-card>

      <!-- 付款方信息 -->
      <el-card class="party-card">
        <template #header>
          <h3>付款方信息</h3>
        </template>

        <el-row :gutter="24">
          <el-col :span="12">
            <div class="info-item">
              <label>付款方名称</label>
              <span class="important">{{ receiptData.payerName }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="info-item">
              <label>付款方账号</label>
              <span>{{ receiptData.payerAccount || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="info-item">
              <label>付款方银行</label>
              <span>{{ receiptData.payerBank || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="info-item">
              <label>付款方邮箱</label>
              <span>{{ receiptData.payerEmail || '-' }}</span>
            </div>
          </el-col>
        </el-row>
      </el-card>

      <!-- 收款方信息 -->
      <el-card class="party-card">
        <template #header>
          <h3>收款方信息</h3>
        </template>

        <el-row :gutter="24">
          <el-col :span="12">
            <div class="info-item">
              <label>收款方名称</label>
              <span class="important">{{ receiptData.payeeName }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="info-item">
              <label>收款方账号</label>
              <span>{{ receiptData.payeeAccount || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="info-item">
              <label>收款方银行</label>
              <span>{{ receiptData.payeeBank || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="info-item">
              <label>收款方邮箱</label>
              <span>{{ receiptData.payeeEmail || '-' }}</span>
            </div>
          </el-col>
        </el-row>
      </el-card>

      <!-- 发票关联 -->
      <el-card class="invoice-card">
        <template #header>
          <div class="card-header">
            <h3>发票关联</h3>
            <el-button
              v-if="receiptData.matchStatus === 'matched'"
              type="text"
              @click="viewInvoice"
            >
              查看发票
              <el-icon><ArrowRight /></el-icon>
            </el-button>
          </div>
        </template>

        <div v-if="receiptData.matchStatus === 'matched'" class="invoice-info">
          <div class="invoice-item">
            <label>关联发票</label>
            <span class="invoice-link" @click="viewInvoice">
              {{ invoiceInfo?.invoiceNo || receiptData.invoiceNo }}
            </span>
          </div>
          <div class="invoice-item" v-if="invoiceInfo">
            <label>开票日期</label>
            <span>{{ invoiceInfo.invoiceDate }}</span>
          </div>
          <div class="invoice-item" v-if="invoiceInfo">
            <label>发票金额</label>
            <span class="amount-text">¥{{ formatMoney(invoiceInfo.totalAmount) }}</span>
          </div>
          <div class="invoice-item" v-if="invoiceInfo">
            <label>销售方</label>
            <span>{{ invoiceInfo.sellerName }}</span>
          </div>
        </div>
        <div v-else class="no-invoice">
          <el-empty description="未关联发票" :image-size="60">
            <el-button type="primary" @click="showMatchDialog = true">
              匹配发票
            </el-button>
          </el-empty>
        </div>
      </el-card>

      <!-- 项目关联 -->
      <el-card class="project-card" v-if="receiptData && receiptData.projectId">
        <template #header>
          <h3>项目关联</h3>
        </template>

        <div class="project-info">
          <div class="project-item">
            <label>关联项目</label>
            <span class="project-link" @click="viewProject">
              {{ receiptData.projectCode }} - {{ receiptData.projectName }}
            </span>
          </div>
        </div>
      </el-card>

      <!-- 审核信息 -->
      <el-card v-if="receiptData.reviewedAt || receiptData.verifiedAt" class="audit-card">
        <template #header>
          <h3>审核信息</h3>
        </template>

        <div class="audit-info">
          <div class="audit-item" v-if="receiptData.reviewedAt">
            <label>审核时间</label>
            <span>{{ formatDate(receiptData.reviewedAt) }}</span>
          </div>
          <div class="audit-item" v-if="receiptData.verifiedAt">
            <label>验证时间</label>
            <span>{{ formatDate(receiptData.verifiedAt) }}</span>
          </div>
        </div>
      </el-card>

      <!-- 操作日志 -->
      <el-card class="log-card">
        <template #header>
          <h3>操作日志</h3>
        </template>

        <el-timeline>
          <el-timeline-item
            v-for="(log, index) in operationLogs"
            :key="index"
            :timestamp="log.timestamp"
            :type="log.type"
          >
            <div class="log-content">
              <div class="log-action">{{ log.action }}</div>
              <div v-if="log.note" class="log-note">{{ log.note }}</div>
            </div>
          </el-timeline-item>
        </el-timeline>
      </el-card>
      </template>
    </div>

    <!-- 手动匹配对话框 -->
    <el-dialog
      v-model="showMatchDialog"
      title="匹配发票"
      width="600px"
    >
      <div class="match-content">
        <el-alert
          title="匹配说明"
          type="info"
          description="系统将根据回单金额、交易日期等信息为您推荐最匹配的发票"
          show-icon
          :closable="false"
        />

        <div class="match-suggestions" v-if="matchSuggestions.length > 0">
          <h4>推荐匹配</h4>
          <el-table :data="matchSuggestions" @row-click="selectInvoice">
            <el-table-column prop="invoiceNo" label="发票号码" width="140" />
            <el-table-column prop="invoiceDate" label="开票日期" width="110" />
            <el-table-column prop="totalAmount" label="发票金额" width="120" align="right">
              <template #default="{ row }">
                <span class="amount-text">¥{{ formatMoney(row.totalAmount) }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="sellerName" label="销售方" min-width="150" show-overflow-tooltip />
            <el-table-column label="匹配度" width="100">
              <template #default="{ row }">
                <el-progress
                  :percentage="row.matchScore"
                  :color="getMatchScoreColor(row.matchScore)"
                  :stroke-width="6"
                  :show-text="false"
                  style="width: 60px;"
                />
                <span class="match-score">{{ row.matchScore }}%</span>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div class="manual-search">
          <h4>手动搜索</h4>
          <el-form inline>
            <el-form-item label="发票号码">
              <el-input
                v-model="searchForm.invoiceNo"
                placeholder="请输入发票号码"
                clearable
                style="width: 200px"
              />
            </el-form-item>
            <el-form-item label="金额">
              <el-input-number
                v-model="searchForm.amount"
                placeholder="请输入金额"
                style="width: 200px"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="searchInvoices">搜索</el-button>
            </el-form-item>
          </el-form>
        </div>

        <div class="search-results" v-if="searchResults.length > 0">
          <h4>搜索结果</h4>
          <el-table :data="searchResults" @row-click="selectInvoice">
            <el-table-column prop="invoiceNo" label="发票号码" width="140" />
            <el-table-column prop="invoiceDate" label="开票日期" width="110" />
            <el-table-column prop="totalAmount" label="发票金额" width="120" align="right">
              <template #default="{ row }">
                <span class="amount-text">¥{{ formatMoney(row.totalAmount) }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="sellerName" label="销售方" min-width="150" show-overflow-tooltip />
          </el-table>
        </div>
      </div>

      <template #footer>
        <el-button @click="showMatchDialog = false">取消</el-button>
      </template>
    </el-dialog>

    <!-- 回单编辑对话框 -->
    <el-dialog
      v-model="showEditDialog"
      title="编辑回单"
      width="800px"
      @close="resetEditForm"
    >
      <el-form
        ref="editFormRef"
        :model="editForm"
        :rules="editRules"
        label-width="120px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="回单号" prop="receiptNumber">
              <el-input v-model="editForm.receiptNumber" placeholder="请输入回单号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="交易日期" prop="transactionDate">
              <el-date-picker
                v-model="editForm.transactionDate"
                type="date"
                placeholder="选择交易日期"
                style="width: 100%"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="交易金额" prop="amount">
              <el-input-number
                v-model="editForm.amount"
                :precision="2"
                :step="0.01"
                :min="0"
                style="width: 100%"
                placeholder="请输入交易金额"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="货币类型" prop="currency">
              <el-select v-model="editForm.currency" placeholder="请选择货币类型" style="width: 100%">
                <el-option label="人民币" value="CNY" />
                <el-option label="美元" value="USD" />
                <el-option label="欧元" value="EUR" />
                <el-option label="港币" value="HKD" />
                <el-option label="日元" value="JPY" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="交易类型" prop="transactionType">
              <el-select v-model="editForm.transactionType" placeholder="请选择交易类型" style="width: 100%">
                <el-option label="转账" value="transfer" />
                <el-option label="现金" value="cash" />
                <el-option label="支票" value="check" />
                <el-option label="其他" value="other" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="付款方名称" prop="payerName">
              <el-input v-model="editForm.payerName" placeholder="请输入付款方名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="付款方账号" prop="payerAccount">
              <el-input v-model="editForm.payerAccount" placeholder="请输入付款方账号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="付款方银行" prop="payerBank">
              <el-input v-model="editForm.payerBank" placeholder="请输入付款方银行" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="付款方邮箱" prop="payerEmail">
              <el-input v-model="editForm.payerEmail" placeholder="请输入付款方邮箱" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="收款方名称" prop="payeeName">
              <el-input v-model="editForm.payeeName" placeholder="请输入收款方名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="收款方账号" prop="payeeAccount">
              <el-input v-model="editForm.payeeAccount" placeholder="请输入收款方账号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="收款方银行" prop="payeeBank">
              <el-input v-model="editForm.payeeBank" placeholder="请输入收款方银行" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="收款方邮箱" prop="payeeEmail">
              <el-input v-model="editForm.payeeEmail" placeholder="请输入收款方邮箱" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="付款用途" prop="paymentPurpose">
              <el-input
                v-model="editForm.paymentPurpose"
                type="textarea"
                :rows="3"
                placeholder="请输入付款用途"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <el-button @click="showEditDialog = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="confirmEdit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useBankReceiptsStore } from '@/stores/bankReceipts'
import { useInvoicesStore } from '@/stores/invoices'
import { formatMoney, formatDate } from '@/utils'
import { useProjectsStore } from '@/stores/projects'

const route = useRoute()
const router = useRouter()
const bankReceiptsStore = useBankReceiptsStore()
const invoicesStore = useInvoicesStore()
const projectsStore = useProjectsStore()

// 响应式数据
const loading = ref(true)
const receiptData = ref(null)
const invoiceInfo = ref(null)
const matchSuggestions = ref([])
const searchResults = ref([])

const showMatchDialog = ref(false)
const showEditDialog = ref(false)
const submitting = ref(false)

const searchForm = reactive({
  invoiceNo: '',
  amount: 0
})

const editFormRef = ref()
const editForm = reactive({
  receiptNumber: '',
  transactionDate: '',
  amount: 0,
  currency: '',
  transactionType: '',
  payerName: '',
  payerAccount: '',
  payerBank: '',
  payerEmail: '',
  payeeName: '',
  payeeAccount: '',
  payeeBank: '',
  payeeEmail: '',
  paymentPurpose: ''
})

// 表单验证规则
const editRules = {
  receiptNumber: [
    { required: true, message: '请输入回单号', trigger: 'blur' }
  ],
  transactionDate: [
    { required: true, message: '请选择交易日期', trigger: 'change' }
  ],
  amount: [
    { required: true, message: '请输入交易金额', trigger: 'blur' }
  ],
  payerName: [
    { required: true, message: '请输入付款方名称', trigger: 'blur' }
  ],
  payeeName: [
    { required: true, message: '请输入收款方名称', trigger: 'blur' }
  ]
}

// 操作日志
const operationLogs = computed(() => {
  if (!receiptData.value) return []

  const logs = []

  // 创建日志
  logs.push({
    timestamp: receiptData.value.createdAt,
    action: '回单创建',
    type: 'primary',
    note: `回单通过${getSourceText(receiptData.value.source)}创建`
  })

  // OCR处理日志
  if (receiptData.value.ocrStatus === 'recognized' && receiptData.value.ocrProcessedAt) {
    logs.push({
      timestamp: receiptData.value.ocrProcessedAt,
      action: 'OCR识别完成',
      type: 'success',
      note: `识别置信度: ${receiptData.value.ocrConfidence}%`
    })
  }

  // 匹配日志
  if (receiptData.value.matchStatus === 'matched') {
    logs.push({
      timestamp: receiptData.value.updatedAt,
      action: '发票匹配',
      type: 'info',
      note: `匹配到发票: ${receiptData.value.invoiceNo}`
    })
  }

  // 审核日志
  if (receiptData.value.reviewedAt) {
    logs.push({
      timestamp: receiptData.value.reviewedAt,
      action: '审核完成',
      type: 'warning',
      note: '回单已审核'
    })
  }

  return logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
})


// 获取状态类型
const getStatusType = (status) => {
  const types = {
    draft: 'info',
    pending: 'warning',
    confirmed: 'success',
    cancelled: 'danger'
  }
  return types[status] || 'info'
}

// 获取状态文本
const getStatusText = (status) => {
  const texts = {
    draft: '草稿',
    pending: '待审核',
    confirmed: '已确认',
    cancelled: '已取消'
  }
  return texts[status] || '未知'
}

// 获取匹配状态类型
const getMatchStatusType = (status) => {
  const types = {
    unmatched: 'warning',
    matched: 'success',
    match_failed: 'danger'
  }
  return types[status] || 'info'
}

// 获取匹配状态文本
const getMatchStatusText = (status) => {
  const texts = {
    unmatched: '未匹配',
    matched: '已匹配',
    match_failed: '匹配失败'
  }
  return texts[status] || '未知'
}

// 获取交易类型颜色
const getTransactionTypeColor = (type) => {
  const colors = {
    transfer: 'primary',
    check: 'success',
    cash: 'warning',
    other: 'info'
  }
  return colors[type] || 'info'
}

// 获取交易类型文本
const getTransactionTypeText = (type) => {
  const texts = {
    transfer: '银行转账',
    check: '支票',
    cash: '现金',
    other: '其他'
  }
  return texts[type] || type
}

// 获取来源类型
const getSourceType = (source) => {
  const types = {
    email: 'success',
    manual: 'primary',
    ocr: 'warning'
  }
  return types[source] || 'info'
}

// 获取来源文本
const getSourceText = (source) => {
  const texts = {
    email: '邮件抓取',
    manual: '手动上传',
    ocr: 'OCR识别'
  }
  return texts[source] || source
}

// 获取匹配度颜色
const getMatchScoreColor = (score) => {
  if (score >= 90) return '#67c23a'
  if (score >= 80) return '#e6a23c'
  return '#f56c6c'
}

// 编辑回单
const editReceipt = () => {
  // 填充编辑表单数据
  if (receiptData.value) {
    Object.assign(editForm, {
      receiptNumber: receiptData.value.receiptNumber || '',
      transactionDate: receiptData.value.transactionDate || '',
      amount: receiptData.value.amount || 0,
      currency: receiptData.value.currency || 'CNY',
      transactionType: receiptData.value.transactionType || 'transfer',
      payerName: receiptData.value.payerName || '',
      payerAccount: receiptData.value.payerAccount || '',
      payerBank: receiptData.value.payerBank || '',
      payerEmail: receiptData.value.payerEmail || '',
      payeeName: receiptData.value.payeeName || '',
      payeeAccount: receiptData.value.payeeAccount || '',
      payeeBank: receiptData.value.payeeBank || '',
      payeeEmail: receiptData.value.payeeEmail || '',
      paymentPurpose: receiptData.value.paymentPurpose || ''
    })
    showEditDialog.value = true
  }
}

// 确认编辑
const confirmEdit = async () => {
  if (!editFormRef.value) return

  try {
    await editFormRef.value.validate()
    submitting.value = true

    await bankReceiptsStore.updateBankReceipt(receiptData.value.id, editForm)

    showEditDialog.value = false
    await loadReceiptData() // 重新加载数据
    ElMessage.success('回单更新成功')
  } catch (error) {
    console.error('保存回单失败:', error)
    ElMessage.error(error.message || '保存回单失败')
  } finally {
    submitting.value = false
  }
}

// 重置编辑表单
const resetEditForm = () => {
  if (editFormRef.value) {
    editFormRef.value.resetFields()
  }
  Object.assign(editForm, {
    receiptNumber: '',
    transactionDate: '',
    amount: 0,
    currency: '',
    transactionType: '',
    payerName: '',
    payerAccount: '',
    payerBank: '',
    payerEmail: '',
    payeeName: '',
    payeeAccount: '',
    payeeBank: '',
    payeeEmail: '',
    paymentPurpose: ''
  })
}

// 预览文件
const previewFile = () => {
  if (receiptData.value?.attachmentPath) {
    window.open(receiptData.value.attachmentPath, '_blank')
  } else {
    ElMessage.warning('文件不存在')
  }
}

// 下载文件
const downloadFile = () => {
  if (receiptData.value?.attachmentPath) {
    const link = document.createElement('a')
    link.href = receiptData.value.attachmentPath
    link.download = `回单_${receiptData.value.receiptNumber}.pdf`
    link.click()
  } else {
    ElMessage.warning('文件不存在')
  }
}

// 自动匹配
const autoMatch = async () => {
  try {
    await bankReceiptsStore.autoMatchReceipt(receiptData.value.id)
    await loadReceiptData()
    ElMessage.success('自动匹配完成')
  } catch (error) {
    console.error('自动匹配失败:', error)
  }
}

// 取消匹配
const cancelMatch = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要取消匹配吗？',
      '提示',
      { type: 'warning' }
    )
    await bankReceiptsStore.cancelMatch(receiptData.value.id)
    await loadReceiptData()
    ElMessage.success('匹配已取消')
  } catch (error) {
    if (error !== 'cancel') {
      console.error('取消匹配失败:', error)
    }
  }
}

// 查看发票
const viewInvoice = () => {
  if (invoiceInfo.value) {
    router.push(`/invoices/${invoiceInfo.value.id}`)
  }
}

// 查看项目
const viewProject = () => {
  if (receiptData.value?.projectId) {
    router.push(`/projects/${receiptData.value.projectId}`)
  }
}

// 选择发票
const selectInvoice = async (row) => {
  try {
    await bankReceiptsStore.matchWithInvoice(receiptData.value.id, row.id)
    await loadReceiptData()
    showMatchDialog.value = false
    ElMessage.success('匹配成功')
  } catch (error) {
    console.error('匹配失败:', error)
  }
}

// 搜索发票
const searchInvoices = async () => {
  if (!searchForm.invoiceNo && !searchForm.amount) {
    ElMessage.warning('请输入搜索条件')
    return
  }

  try {
    const params = {}
    if (searchForm.invoiceNo) params.invoiceNo = searchForm.invoiceNo
    if (searchForm.amount) params.amount = searchForm.amount

    const result = await invoicesStore.getInvoices({ params })
    searchResults.value = result.list || []
  } catch (error) {
    console.error('搜索失败:', error)
  }
}

// 加载回单数据
const loadReceiptData = async () => {
  try {
    loading.value = true
    const receiptId = route.params.id

    // 获取回单详情
    const result = await bankReceiptsStore.getBankReceiptDetail(receiptId)
    receiptData.value = result

    // 获取关联发票信息
    if (result.invoiceId) {
      invoiceInfo.value = await invoicesStore.getInvoiceDetail(result.invoiceId)
    }

    // 获取匹配建议
    await getMatchSuggestions()
  } catch (error) {
    console.error('加载回单数据失败:', error)
    ElMessage.error('加载回单数据失败')
  } finally {
    loading.value = false
  }
}

// 获取匹配建议
const getMatchSuggestions = async () => {
  try {
    // 模拟获取匹配建议
    await new Promise(resolve => setTimeout(resolve, 500))

    // 这里应该调用获取匹配建议的API
    matchSuggestions.value = []
  } catch (error) {
    console.error('获取匹配建议失败:', error)
  }
}

// 组件挂载时加载数据
onMounted(() => {
  loadReceiptData()
})
</script>

<style lang="scss" scoped>
.receipt-detail-container {
  padding: $spacing-lg;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: $spacing-xl;

  .header-left {
    display: flex;
    align-items: center;
    gap: $spacing-md;

    .page-title {
      font-size: $font-size-extra-large;
      font-weight: 600;
      color: $text-primary;
      margin: 0;
    }
  }
}

.content-container {
  .status-card {
    @include card;
    margin-bottom: $spacing-lg;

    .status-content {
      display: flex;
      align-items: center;
      justify-content: space-between;

      .status-left {
        h3 {
          margin: 0 0 $spacing-md 0;
          color: $text-primary;
        }

        .status-tags {
          display: flex;
          gap: $spacing-md;
        }
      }

      .status-actions {
        display: flex;
        gap: $spacing-md;
      }
    }
  }

  .info-card,
  .party-card,
  .invoice-card,
  .project-card,
  .audit-card,
  .log-card {
    @include card;
    margin-bottom: $spacing-lg;

    h3 {
      font-size: $font-size-medium;
      font-weight: 600;
      color: $text-primary;
      margin: 0;
    }
  }

  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .info-item {
    display: flex;
    margin-bottom: $spacing-md;

    label {
      min-width: 100px;
      color: $text-secondary;
      font-size: $font-size-small;
      font-weight: 500;
    }

    span {
      color: $text-primary;
      font-weight: 500;

      &.important {
        color: $color-primary;
        font-weight: 600;
      }

      &.amount-text {
        font-weight: 600;
        color: $color-success;
      }
    }
  }

  .invoice-info,
  .project-info,
  .audit-info {
    .invoice-item,
    .project-item,
    .audit-item {
      display: flex;
      margin-bottom: $spacing-md;

      label {
        min-width: 80px;
        color: $text-secondary;
        font-size: $font-size-small;
        font-weight: 500;
      }

      .invoice-link,
      .project-link {
        color: $color-primary;
        cursor: pointer;
        font-weight: 500;

        &:hover {
          text-decoration: underline;
        }
      }
    }
  }

  .no-invoice {
    text-align: center;
    padding: $spacing-xl 0;
  }

  .match-content {
    .match-suggestions,
    .manual-search,
    .search-results {
      margin-bottom: $spacing-xl;

      h4 {
        margin-bottom: $spacing-md;
        color: $text-primary;
      }

      :deep(.el-table__row) {
        cursor: pointer;

        &:hover {
          background-color: $bg-secondary;
        }
      }
    }

    .match-score {
      margin-left: $spacing-sm;
      font-size: $font-size-small;
      color: $text-secondary;
    }
  }
}
</style>