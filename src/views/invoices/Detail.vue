<template>
  <div class="invoice-detail-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="header-left">
        <el-button type="text" @click="$router.go(-1)">
          <el-icon><ArrowLeft /></el-icon>
          返回
        </el-button>
        <h1 class="page-title">发票详情 - {{ invoiceData?.invoiceNo }}</h1>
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
        <el-button type="primary" @click="editInvoice">
          <el-icon><Edit /></el-icon>
          编辑发票
        </el-button>
      </div>
    </div>

    <div v-loading="loading" class="content-container">
      <!-- 发票状态卡片 -->
      <el-card v-if="invoiceData" class="status-card">
        <div class="status-content">
          <div class="status-left">
            <h3>发票状态</h3>
            <el-tag :type="getStatusType(invoiceData.status)" size="large">
              {{ getStatusText(invoiceData.status) }}
            </el-tag>
          </div>
          <div class="status-right">
            <div class="status-actions">
              <el-button
                v-if="invoiceData.status === 'pending'"
                type="primary"
                @click="updateStatus('to_pay')"
              >
                标记为代付
              </el-button>
              <el-button
                v-if="invoiceData.status === 'to_pay'"
                type="success"
                @click="updateStatus('paid')"
              >
                标记为已付
              </el-button>
              <el-button
                v-if="invoiceData.bankReceiptId"
                type="info"
                @click="viewBankReceipt"
              >
                查看回单
              </el-button>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 发票基本信息 -->
      <el-card class="info-card">
        <template #header>
          <h3>发票基本信息</h3>
        </template>

        <el-row :gutter="24">
          <el-col :span="8">
            <div class="info-item">
              <label>发票号码</label>
              <span class="important">{{ invoiceData?.invoiceNo || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <label>发票代码</label>
              <span>{{ invoiceData?.invoiceCode || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <label>校验码</label>
              <span>{{ invoiceData?.checkCode || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <label>机器编号</label>
              <span>{{ invoiceData?.machineCode || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <label>开票日期</label>
              <span>{{ invoiceData?.invoiceDate || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <label>发票类型</label>
              <span>{{ getInvoiceTypeText(invoiceData?.invoiceType) }}</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <label>来源</label>
              <el-tag v-if="invoiceData?.source" :type="getSourceType(invoiceData.source)" size="small">
                {{ getSourceText(invoiceData.source) }}
              </el-tag>
              <span v-else>-</span>
            </div>
          </el-col>
          <el-col :span="8" v-if="invoiceData?.ocrConfidence">
            <div class="info-item">
              <label>OCR置信度</label>
              <el-progress
                :percentage="invoiceData.ocrConfidence"
                :color="getOcrColor(invoiceData.ocrConfidence)"
                :stroke-width="6"
                :show-text="false"
                style="width: 100px; margin-right: 8px;"
              />
              <span>{{ invoiceData.ocrConfidence }}%</span>
            </div>
          </el-col>
          <el-col :span="24" v-if="invoiceData?.remarks">
            <div class="info-item">
              <label>备注</label>
              <span class="remarks-text">{{ invoiceData.remarks }}</span>
            </div>
          </el-col>
        </el-row>
      </el-card>

      <!-- 金额信息 -->
      <el-card class="amount-card">
        <template #header>
          <h3>金额信息</h3>
        </template>

        <div class="amount-grid">
          <div class="amount-item">
            <div class="amount-label">不含税金额</div>
            <div class="amount-value">¥{{ formatMoney(invoiceData?.amountWithoutTax) }}</div>
          </div>
          <div class="amount-item">
            <div class="amount-label">税额</div>
            <div class="amount-value tax-amount">¥{{ formatMoney(invoiceData?.taxAmount) }}</div>
          </div>
          <div class="amount-item total">
            <div class="amount-label">价税合计</div>
            <div class="amount-value">¥{{ formatMoney(invoiceData?.totalAmount) }}</div>
          </div>
          <div class="amount-item">
            <div class="amount-label">价税合计(大写)</div>
            <div class="amount-value chinese">{{ numberToChinese(invoiceData?.totalAmount) }}</div>
          </div>
        </div>
      </el-card>

      <!-- 购买方信息 -->
      <el-card class="party-card">
        <template #header>
          <h3>购买方信息</h3>
        </template>

        <el-row :gutter="24">
          <el-col :span="12">
            <div class="info-item">
              <label>名称</label>
              <span class="important">{{ invoiceData?.buyerName }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="info-item">
              <label>纳税人识别号</label>
              <span>{{ invoiceData?.buyerTaxNo }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="info-item">
              <label>开户银行</label>
              <span>{{ invoiceData?.buyerBank || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="info-item">
              <label>银行账号</label>
              <span>{{ invoiceData?.buyerAccount || '-' }}</span>
            </div>
          </el-col>
        </el-row>
      </el-card>

      <!-- 销售方信息 -->
      <el-card class="party-card">
        <template #header>
          <h3>销售方信息</h3>
        </template>

        <el-row :gutter="24">
          <el-col :span="12">
            <div class="info-item">
              <label>名称</label>
              <span class="important">{{ invoiceData?.sellerName }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="info-item">
              <label>纳税人识别号</label>
              <span>{{ invoiceData?.sellerTaxNo }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="info-item">
              <label>开户银行</label>
              <span>{{ invoiceData?.sellerBank || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="info-item">
              <label>银行账号</label>
              <span>{{ invoiceData?.sellerAccount || '-' }}</span>
            </div>
          </el-col>
        </el-row>
      </el-card>

      <!-- 项目关联 -->
      <el-card class="project-card">
        <template #header>
          <div class="card-header">
            <h3>项目关联</h3>
            <el-button
              v-if="!invoiceData?.projectId"
              type="primary"
              size="small"
              @click="showProjectDialog = true"
            >
              匹配项目
            </el-button>
          </div>
        </template>

        <div v-if="invoiceData?.projectId" class="project-info">
          <div class="project-item">
            <label>关联项目</label>
            <span class="project-link" @click="viewProject">
              {{ invoiceData?.projectCode }} - {{ invoiceData?.projectName }}
            </span>
          </div>
        </div>
        <div v-else class="no-project">
          <el-empty description="未关联项目" :image-size="60">
            <el-button type="primary" @click="showProjectDialog = true">
              匹配项目
            </el-button>
          </el-empty>
        </div>
      </el-card>

      <!-- 银行回单关联 -->
      <el-card class="receipt-card" v-if="invoiceData?.bankReceiptId">
        <template #header>
          <h3>银行回单</h3>
        </template>

        <div class="receipt-info">
          <div class="receipt-item">
            <label>回单号</label>
            <span class="receipt-link" @click="viewBankReceipt">
              {{ bankReceiptInfo?.receiptNumber }}
            </span>
          </div>
          <div class="receipt-item">
            <label>交易金额</label>
            <span>¥{{ formatMoney(bankReceiptInfo?.amount) }}</span>
          </div>
          <div class="receipt-item">
            <label>交易日期</label>
            <span>{{ bankReceiptInfo?.transactionDate }}</span>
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
    </div>

    <!-- 项目匹配对话框 -->
    <el-dialog
      v-model="showProjectDialog"
      title="匹配项目"
      width="500px"
    >
      <el-form :model="matchForm" label-width="80px">
        <el-form-item label="项目">
          <el-select v-model="matchForm.projectId" placeholder="请选择项目" style="width: 100%">
            <el-option
              v-for="item in projectOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showProjectDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmMatch">确认匹配</el-button>
      </template>
    </el-dialog>

    <!-- 发票编辑对话框 -->
    <el-dialog
      v-model="showEditDialog"
      title="编辑发票"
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
            <el-form-item label="发票号码" prop="invoiceNo">
              <el-input v-model="editForm.invoiceNo" placeholder="请输入发票号码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发票代码" prop="invoiceCode">
              <el-input v-model="editForm.invoiceCode" placeholder="请输入发票代码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="校验码" prop="checkCode">
              <el-input v-model="editForm.checkCode" placeholder="请输入校验码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="机器编号" prop="machineCode">
              <el-input v-model="editForm.machineCode" placeholder="请输入机器编号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="开票日期" prop="invoiceDate">
              <el-date-picker
                v-model="editForm.invoiceDate"
                type="date"
                placeholder="选择开票日期"
                style="width: 100%"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发票类型" prop="invoiceType">
              <el-select v-model="editForm.invoiceType" placeholder="请选择发票类型" style="width: 100%">
                <el-option label="增值税专用发票" value="special_vat" />
                <el-option label="增值税普通发票" value="ordinary_vat" />
                <el-option label="其他" value="other" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="不含税金额" prop="amountWithoutTax">
              <el-input-number
                v-model="editForm.amountWithoutTax"
                :precision="2"
                :step="0.01"
                :min="0"
                style="width: 100%"
                placeholder="请输入不含税金额"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="税额" prop="taxAmount">
              <el-input-number
                v-model="editForm.taxAmount"
                :precision="2"
                :step="0.01"
                :min="0"
                style="width: 100%"
                placeholder="请输入税额"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="购买方名称" prop="buyerName">
              <el-input v-model="editForm.buyerName" placeholder="请输入购买方名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="购买方税号" prop="buyerTaxNo">
              <el-input v-model="editForm.buyerTaxNo" placeholder="请输入购买方税号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="购买方开户银行" prop="buyerBank">
              <el-input v-model="editForm.buyerBank" placeholder="请输入购买方开户银行" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="购买方银行账号" prop="buyerAccount">
              <el-input v-model="editForm.buyerAccount" placeholder="请输入购买方银行账号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="销售方名称" prop="sellerName">
              <el-input v-model="editForm.sellerName" placeholder="请输入销售方名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="销售方税号" prop="sellerTaxNo">
              <el-input v-model="editForm.sellerTaxNo" placeholder="请输入销售方税号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="销售方开户银行" prop="sellerBank">
              <el-input v-model="editForm.sellerBank" placeholder="请输入销售方开户银行" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="销售方银行账号" prop="sellerAccount">
              <el-input v-model="editForm.sellerAccount" placeholder="请输入销售方银行账号" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注" prop="remarks">
              <el-input
                v-model="editForm.remarks"
                type="textarea"
                :rows="3"
                placeholder="请输入备注信息"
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
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useInvoicesStore } from '@/stores/invoices'
import { useProjectsStore } from '@/stores/projects'
import { useBankReceiptsStore } from '@/stores/bankReceipts'
import { formatMoney } from '@/utils'

const route = useRoute()
const router = useRouter()
const invoicesStore = useInvoicesStore()
const projectsStore = useProjectsStore()
const bankReceiptsStore = useBankReceiptsStore()

// 响应式数据
const loading = ref(true)
const invoiceData = ref(null)
const bankReceiptInfo = ref(null)
const projectOptions = ref([])

const showProjectDialog = ref(false)
const showEditDialog = ref(false)
const submitting = ref(false)

const matchForm = reactive({
  projectId: null
})

const editFormRef = ref()
const editForm = reactive({
  invoiceNo: '',
  invoiceCode: '',
  checkCode: '',
  machineCode: '',
  invoiceDate: '',
  invoiceType: '',
  amountWithoutTax: 0,
  taxAmount: 0,
  totalAmount: 0,
  buyerName: '',
  buyerTaxNo: '',
  buyerBank: '',
  buyerAccount: '',
  sellerName: '',
  sellerTaxNo: '',
  sellerBank: '',
  sellerAccount: '',
  remarks: ''
})

// 表单验证规则
const editRules = {
  invoiceNo: [
    { required: true, message: '请输入发票号码', trigger: 'blur' }
  ],
  buyerName: [
    { required: true, message: '请输入购买方名称', trigger: 'blur' }
  ],
  sellerName: [
    { required: true, message: '请输入销售方名称', trigger: 'blur' }
  ],
  amountWithoutTax: [
    { required: true, message: '请输入不含税金额', trigger: 'blur' }
  ]
}

// 操作日志
const operationLogs = computed(() => {
  if (!invoiceData.value) return []

  const logs = []

  // 创建日志
  logs.push({
    timestamp: invoiceData.value.createdAt,
    action: '发票创建',
    type: 'primary',
    note: `发票通过${getSourceText(invoiceData.value.source)}创建`
  })

  // OCR处理日志
  if (invoiceData.value.ocrStatus === 'recognized' && invoiceData.value.ocrProcessedAt) {
    logs.push({
      timestamp: invoiceData.value.ocrProcessedAt,
      action: 'OCR识别完成',
      type: 'success',
      note: `识别置信度: ${invoiceData.value.ocrConfidence}%`
    })
  }

  // 项目匹配日志
  if (invoiceData.value.projectId) {
    logs.push({
      timestamp: invoiceData.value.updatedAt,
      action: '项目匹配',
      type: 'info',
      note: `匹配到项目: ${invoiceData.value.projectCode}`
    })
  }

  // 状态变更日志
  if (invoiceData.value.status === 'to_pay') {
    logs.push({
      timestamp: invoiceData.value.updatedAt,
      action: '状态变更',
      type: 'warning',
      note: '标记为代付'
    })
  } else if (invoiceData.value.status === 'paid') {
    logs.push({
      timestamp: invoiceData.value.updatedAt,
      action: '状态变更',
      type: 'success',
      note: '标记为已付'
    })
  }

  return logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
})


// 数字转中文
const numberToChinese = (num) => {
  if (!num) return '零元整'
  // 这里应该实现完整的数字转中文逻辑
  return `${num}元整` // 简化版本
}

// 获取状态类型
const getStatusType = (status) => {
  const types = {
    pending: 'warning',
    to_pay: 'primary',
    paid: 'success'
  }
  return types[status] || 'info'
}

// 获取状态文本
const getStatusText = (status) => {
  const texts = {
    pending: '待处理',
    to_pay: '代付',
    paid: '已付'
  }
  return texts[status] || '未知'
}

// 获取发票类型文本
const getInvoiceTypeText = (type) => {
  const texts = {
    special_vat: '增值税专用发票',
    ordinary_vat: '增值税普通发票',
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

// 获取OCR置信度颜色
const getOcrColor = (confidence) => {
  if (confidence >= 95) return '#67c23a'
  if (confidence >= 85) return '#e6a23c'
  return '#f56c6c'
}

// 编辑发票
const editInvoice = () => {
  // 填充编辑表单数据
  if (invoiceData.value) {
    Object.assign(editForm, {
      invoiceNo: invoiceData.value.invoiceNo || '',
      invoiceCode: invoiceData.value.invoiceCode || '',
      checkCode: invoiceData.value.checkCode || '',
      machineCode: invoiceData.value.machineCode || '',
      invoiceDate: invoiceData.value.invoiceDate || '',
      invoiceType: invoiceData.value.invoiceType || '',
      amountWithoutTax: invoiceData.value.amountWithoutTax || 0,
      taxAmount: invoiceData.value.taxAmount || 0,
      totalAmount: invoiceData.value.totalAmount || 0,
      buyerName: invoiceData.value.buyerName || '',
      buyerTaxNo: invoiceData.value.buyerTaxNo || '',
      buyerBank: invoiceData.value.buyerBank || '',
      buyerAccount: invoiceData.value.buyerAccount || '',
      sellerName: invoiceData.value.sellerName || '',
      sellerTaxNo: invoiceData.value.sellerTaxNo || '',
      sellerBank: invoiceData.value.sellerBank || '',
      sellerAccount: invoiceData.value.sellerAccount || '',
      remarks: invoiceData.value.remarks || ''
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

    // 计算总价税合计
    const totalAmount = (parseFloat(editForm.amountWithoutTax) || 0) + (parseFloat(editForm.taxAmount) || 0)

    await invoicesStore.updateInvoice(invoiceData.value.id, {
      ...editForm,
      totalAmount
    })

    showEditDialog.value = false
    await loadInvoiceData() // 重新加载数据
    ElMessage.success('发票更新成功')
  } catch (error) {
    console.error('保存发票失败:', error)
    ElMessage.error(error.message || '保存发票失败')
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
    invoiceNo: '',
    invoiceCode: '',
    checkCode: '',
    machineCode: '',
    invoiceDate: '',
    invoiceType: '',
    amountWithoutTax: 0,
    taxAmount: 0,
    totalAmount: 0,
    buyerName: '',
    buyerTaxNo: '',
    buyerBank: '',
    buyerAccount: '',
    sellerName: '',
    sellerTaxNo: '',
    sellerBank: '',
    sellerAccount: '',
    remarks: ''
  })
}

// 预览文件
const previewFile = () => {
  if (invoiceData.value?.filePath) {
    window.open(invoiceData.value.filePath, '_blank')
  } else {
    ElMessage.warning('文件不存在')
  }
}

// 下载文件
const downloadFile = () => {
  if (invoiceData.value?.filePath) {
    const link = document.createElement('a')
    link.href = invoiceData.value.filePath
    link.download = `发票_${invoiceData.value.invoiceNo}.pdf`
    link.click()
  } else {
    ElMessage.warning('文件不存在')
  }
}

// 更新状态
const updateStatus = async (status) => {
  try {
    const statusText = status === 'to_pay' ? '代付' : '已付'
    await ElMessageBox.confirm(
      `确定要将发票状态更改为"${statusText}"吗？`,
      '提示',
      { type: 'warning' }
    )

    await invoicesStore.updateInvoice(invoiceData.value.id, { status })
    await loadInvoiceData()
    ElMessage.success('状态更新成功')
  } catch (error) {
    if (error !== 'cancel') {
      console.error('更新状态失败:', error)
    }
  }
}

// 查看项目
const viewProject = () => {
  if (invoiceData.value?.projectId) {
    router.push(`/projects/${invoiceData.value.projectId}`)
  }
}

// 查看银行回单
const viewBankReceipt = () => {
  if (invoiceData.value?.bankReceiptId) {
    router.push(`/bank-receipts/${invoiceData.value.bankReceiptId}`)
  }
}

// 确认匹配
const confirmMatch = async () => {
  if (!matchForm.projectId) {
    ElMessage.warning('请选择项目')
    return
  }

  try {
    await invoicesStore.matchToProject(invoiceData.value.id, matchForm.projectId)
    showProjectDialog.value = false
    await loadInvoiceData()
    ElMessage.success('项目匹配成功')
  } catch (error) {
    console.error('项目匹配失败:', error)
  }
}

// 加载发票数据
const loadInvoiceData = async () => {
  try {
    loading.value = true
    const invoiceId = route.params.id

    // 获取发票详情
    const result = await invoicesStore.getInvoiceDetail(invoiceId)
    invoiceData.value = result

    // 获取银行回单信息
    if (result.bankReceiptId) {
      bankReceiptInfo.value = await bankReceiptsStore.getBankReceiptDetail(result.bankReceiptId)
    }
  } catch (error) {
    console.error('加载发票数据失败:', error)
    ElMessage.error('加载发票数据失败')
  } finally {
    loading.value = false
  }
}


// 组件挂载时加载数据
onMounted(async () => {
  await Promise.all([
    loadInvoiceData(),
    projectsStore.getProjects().then(() => {
      projectOptions.value = projectsStore.projectOptions
    })
  ])
})
</script>

<style lang="scss" scoped>
.invoice-detail-container {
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
      }

      .status-actions {
        display: flex;
        gap: $spacing-md;
      }
    }
  }

  .info-card,
  .amount-card,
  .party-card,
  .project-card,
  .receipt-card,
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

      &.remarks-text {
        line-height: 1.5;
        padding: $spacing-xs $spacing-sm;
        background-color: $bg-secondary;
        border-radius: $border-radius-small;
        border-left: 3px solid $color-primary;
      }
    }
  }

  .amount-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: $spacing-xl;

    .amount-item {
      &.total {
        grid-column: span 2;
        border-top: 2px solid $color-primary;
        padding-top: $spacing-lg;
        margin-top: $spacing-lg;
      }

      .amount-label {
        color: $text-secondary;
        font-size: $font-size-small;
        margin-bottom: $spacing-xs;
      }

      .amount-value {
        font-size: $font-size-large;
        font-weight: 600;
        color: $text-primary;

        &.tax-amount {
          color: $color-warning;
        }

        &.chinese {
          font-size: $font-size-medium;
          color: $text-regular;
        }
      }
    }
  }

  .project-info,
  .receipt-info {
    .project-item,
    .receipt-item {
      display: flex;
      margin-bottom: $spacing-md;

      label {
        min-width: 80px;
        color: $text-secondary;
        font-size: $font-size-small;
        font-weight: 500;
      }

      .project-link,
      .receipt-link {
        color: $color-primary;
        cursor: pointer;
        font-weight: 500;

        &:hover {
          text-decoration: underline;
        }
      }
    }
  }

  .no-project {
    text-align: center;
    padding: $spacing-xl 0;
  }

  .log-content {
    .log-action {
      font-weight: 500;
      color: $text-primary;
      margin-bottom: $spacing-xs;
    }

    .log-note {
      font-size: $font-size-small;
      color: $text-secondary;
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: $spacing-md;
  }

  .amount-grid {
    grid-template-columns: 1fr;
    gap: $spacing-lg;
  }

  .amount-item.total {
    grid-column: span 1;
  }
}
</style>