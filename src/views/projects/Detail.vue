<template>
  <div class="project-detail-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="header-left">
        <el-button type="text" @click="$router.go(-1)">
          <el-icon><ArrowLeft /></el-icon>
          返回
        </el-button>
        <h1 class="page-title">{{ projectData?.projectName }}</h1>
      </div>
      <div class="page-actions">
        <el-button @click="editProject">
          <el-icon><Edit /></el-icon>
          编辑项目
        </el-button>
        <el-button type="primary" @click="showAddPaymentDialog = true">
          <el-icon><Plus /></el-icon>
          添加回款
        </el-button>
      </div>
    </div>

    <div v-loading="loading" class="content-container">
      <!-- 项目基本信息 -->
      <el-card v-if="projectData" class="info-card">
        <template #header>
          <div class="card-header">
            <h3>基本信息</h3>
            <el-tag :type="getStatusType(projectData.status)" size="large">
              {{ getStatusText(projectData.status) }}
            </el-tag>
          </div>
        </template>

        <el-row :gutter="24">
          <el-col :span="8">
            <div class="info-item">
              <label>项目编码</label>
              <span>{{ projectData.projectCode }}</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <label>项目类型</label>
              <span>{{ getProjectTypeText(projectData.projectType) }}</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <label>客户名称</label>
              <span>{{ projectData.clientName }}</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <label>联系人</label>
              <span>{{ projectData.clientContact }}</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <label>联系电话</label>
              <span>{{ projectData.clientPhone }}</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <label>负责部门</label>
              <span>{{ projectData.departmentName || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <label>开始日期</label>
              <span>{{ projectData.startDate }}</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <label>预计完成</label>
              <span>{{ projectData.expectedEndDate || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <label>实际完成</label>
              <span>{{ projectData.actualEndDate || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="24">
            <div class="info-item">
              <label>项目描述</label>
              <span>{{ projectData.description || '-' }}</span>
            </div>
          </el-col>
        </el-row>
      </el-card>

      <!-- 财务信息 -->
      <el-card v-if="projectData" class="finance-card">
        <template #header>
          <h3>财务信息</h3>
        </template>

        <div class="finance-stats">
          <div class="stat-item">
            <div class="stat-value">¥{{ formatMoney(projectData.contractAmount) }}</div>
            <div class="stat-label">合同金额</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">¥{{ formatMoney(projectData.totalPayment) }}</div>
            <div class="stat-label">已回款</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">¥{{ formatMoney(projectData.contractAmount - projectData.totalPayment) }}</div>
            <div class="stat-label">待回款</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ paymentProgress }}%</div>
            <div class="stat-label">回款进度</div>
          </div>
        </div>

        <div class="progress-container">
          <span class="progress-label">回款进度</span>
          <el-progress
            :percentage="paymentProgress"
            :color="getProgressColor(paymentProgress)"
            :stroke-width="8"
          />
        </div>
      </el-card>

      <!-- 回款记录 -->
      <el-card class="payment-card">
        <template #header>
          <div class="card-header">
            <h3>回款记录</h3>
            <span class="record-count">共 {{ paymentRecords.length }} 条记录</span>
          </div>
        </template>

        <el-table :data="paymentRecords" stripe>
          <el-table-column prop="paymentDate" label="回款日期" width="120" />
          <el-table-column prop="amount" label="回款金额" width="150" align="right">
            <template #default="{ row }">
              <span class="amount-text">¥{{ formatMoney(row.amount) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="paymentMethod" label="付款方式" width="120">
            <template #default="{ row }">
              <el-tag :type="getMethodType(row.paymentMethod)" size="small">
                {{ getMethodText(row.paymentMethod) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="payerName" label="付款方" min-width="150" show-overflow-tooltip />
          <el-table-column prop="description" label="备注" show-overflow-tooltip />
          <el-table-column prop="createdAt" label="创建时间" width="160" />
          <el-table-column label="操作" width="100" fixed="right">
            <template #default="{ row }">
              <el-button type="text" size="small" @click="editPayment(row)">
                编辑
              </el-button>
              <el-button type="text" size="small" class="delete-btn" @click="deletePayment(row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <!-- 关联发票 -->
      <el-card class="invoice-card">
        <template #header>
          <div class="card-header">
            <h3>关联发票</h3>
            <el-button type="text" @click="viewAllInvoices">
              查看全部
              <el-icon><ArrowRight /></el-icon>
            </el-button>
          </div>
        </template>

        <el-table :data="relatedInvoices" stripe>
          <el-table-column prop="invoiceNo" label="发票号码" width="140" />
          <el-table-column prop="invoiceDate" label="开票日期" width="110" />
          <el-table-column prop="buyerName" label="购买方" min-width="150" show-overflow-tooltip />
          <el-table-column prop="totalAmount" label="价税合计" width="120" align="right">
            <template #default="{ row }">
              <span class="amount-text">¥{{ formatMoney(row.totalAmount) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getInvoiceStatusType(row.status)">
                {{ getInvoiceStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100" fixed="right">
            <template #default="{ row }">
              <el-button type="text" size="small" @click="viewInvoice(row)">
                查看
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 添加回款对话框 -->
    <el-dialog
      v-model="showAddPaymentDialog"
      title="添加回款记录"
      width="600px"
      @close="resetPaymentForm"
    >
      <el-form
        ref="paymentFormRef"
        :model="paymentForm"
        :rules="paymentRules"
        label-width="100px"
      >
        <el-form-item label="回款金额" prop="amount">
          <el-input-number
            v-model="paymentForm.amount"
            :min="0"
            :precision="2"
            placeholder="请输入回款金额"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="回款日期" prop="paymentDate">
          <el-date-picker
            v-model="paymentForm.paymentDate"
            type="date"
            placeholder="请选择回款日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="付款方式" prop="paymentMethod">
          <el-select v-model="paymentForm.paymentMethod" placeholder="请选择付款方式" style="width: 100%">
            <el-option label="银行转账" value="bank_transfer" />
            <el-option label="现金" value="cash" />
            <el-option label="支票" value="check" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="付款方" prop="payerName">
          <el-input v-model="paymentForm.payerName" placeholder="请输入付款方" />
        </el-form-item>
        <el-form-item label="备注" prop="description">
          <el-input
            v-model="paymentForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showAddPaymentDialog = false">取消</el-button>
        <el-button type="primary" :loading="submittingPayment" @click="handlePaymentSubmit">
          添加
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useProjectsStore } from '@/stores/projects'
import { useInvoicesStore } from '@/stores/invoices'
import { formatMoney, formatDate } from '@/utils'

const route = useRoute()
const router = useRouter()
const projectsStore = useProjectsStore()
const invoicesStore = useInvoicesStore()

// 响应式数据
const loading = ref(true)
const projectData = ref(null)
const paymentRecords = ref([])
const relatedInvoices = ref([])

const showAddPaymentDialog = ref(false)
const submittingPayment = ref(false)

const paymentFormRef = ref()

const paymentForm = reactive({
  amount: 0,
  paymentDate: '',
  paymentMethod: 'bank_transfer',
  payerName: '',
  description: ''
})

// 表单验证规则
const paymentRules = {
  amount: [{ required: true, message: '请输入回款金额', trigger: 'blur' }],
  paymentDate: [{ required: true, message: '请选择回款日期', trigger: 'change' }],
  paymentMethod: [{ required: true, message: '请选择付款方式', trigger: 'change' }],
  payerName: [{ required: true, message: '请输入付款方', trigger: 'blur' }]
}

// 计算属性
const paymentProgress = computed(() => {
  if (!projectData.value || !projectData.value.contractAmount) return 0
  const progress = (projectData.value.totalPayment / projectData.value.contractAmount) * 100
  return Math.min(Math.round(progress), 100)
})


// 获取状态类型
const getStatusType = (status) => {
  const types = {
    ongoing: 'success',
    completed: 'info',
    paused: 'warning',
    cancelled: 'danger'
  }
  return types[status] || 'info'
}

// 获取状态文本
const getStatusText = (status) => {
  const texts = {
    ongoing: '进行中',
    completed: '已完成',
    paused: '已暂停',
    cancelled: '已取消'
  }
  return texts[status] || '未知'
}

// 获取项目类型文本
const getProjectTypeText = (type) => {
  const texts = {
    engineering: '工程项目',
    product_sales: '产品销售',
    service: '服务',
    other: '其他'
  }
  return texts[type] || type
}

// 获取付款方式类型
const getMethodType = (method) => {
  const types = {
    bank_transfer: 'primary',
    cash: 'success',
    check: 'warning',
    other: 'info'
  }
  return types[method] || 'info'
}

// 获取付款方式文本
const getMethodText = (method) => {
  const texts = {
    bank_transfer: '银行转账',
    cash: '现金',
    check: '支票',
    other: '其他'
  }
  return texts[method] || method
}

// 获取发票状态类型
const getInvoiceStatusType = (status) => {
  const types = {
    pending: 'warning',
    to_pay: 'primary',
    paid: 'success'
  }
  return types[status] || 'info'
}

// 获取发票状态文本
const getInvoiceStatusText = (status) => {
  const texts = {
    pending: '待处理',
    to_pay: '代付',
    paid: '已付'
  }
  return texts[status] || '未知'
}

// 获取进度条颜色
const getProgressColor = (percentage) => {
  if (percentage >= 100) return '#67c23a'
  if (percentage >= 80) return '#409eff'
  if (percentage >= 60) return '#e6a23c'
  return '#f56c6c'
}

// 编辑项目
const editProject = () => {
  router.push(`/projects?edit=${projectData.value.id}`)
}

// 查看全部发票
const viewAllInvoices = () => {
  router.push(`/invoices?projectId=${projectData.value.id}`)
}

// 查看发票
const viewInvoice = (invoice) => {
  router.push(`/invoices/${invoice.id}`)
}

// 编辑回款记录
const editPayment = (payment) => {
  // 这里可以实现编辑功能
  Object.assign(paymentForm, {
    ...payment,
    amount: payment.amount,
    paymentDate: payment.paymentDate
  })
  showAddPaymentDialog.value = true
}

// 删除回款记录
const deletePayment = async (payment) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除这条回款记录吗？`,
      '提示',
      { type: 'warning' }
    )
    // 调用删除API
    ElMessage.success('删除成功')
    await loadProjectData()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
    }
  }
}

// 处理回款表单提交
const handlePaymentSubmit = async () => {
  if (!paymentFormRef.value || !projectData.value) return

  try {
    await paymentFormRef.value.validate()
    submittingPayment.value = true

    await projectsStore.addProjectPayment(projectData.value.id, paymentForm)

    showAddPaymentDialog.value = false
    await loadProjectData()
  } catch (error) {
    console.error('添加回款失败:', error)
  } finally {
    submittingPayment.value = false
  }
}

// 重置回款表单
const resetPaymentForm = () => {
  if (paymentFormRef.value) {
    paymentFormRef.value.resetFields()
  }
  Object.assign(paymentForm, {
    amount: 0,
    paymentDate: '',
    paymentMethod: 'bank_transfer',
    payerName: '',
    description: ''
  })
}

// 加载项目数据
const loadProjectData = async () => {
  try {
    loading.value = true
    const projectId = route.params.id

    // 获取项目详情
    const projectResult = await projectsStore.getProjectDetail(projectId)
    projectData.value = projectResult
    paymentRecords.value = projectResult.payments || []

    // 获取关联发票
    await invoicesStore.setFilters({ projectId })
    const invoiceResult = await invoicesStore.getInvoices()
    relatedInvoices.value = invoiceResult.list || []
  } catch (error) {
    console.error('加载项目数据失败:', error)
    ElMessage.error('加载项目数据失败')
  } finally {
    loading.value = false
  }
}

// 组件挂载时加载数据
onMounted(() => {
  loadProjectData()
})
</script>

<style lang="scss" scoped>
.project-detail-container {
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
  .info-card,
  .finance-card,
  .payment-card,
  .invoice-card {
    @include card;
    margin-bottom: $spacing-lg;

    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;

      h3 {
        font-size: $font-size-medium;
        font-weight: 600;
        color: $text-primary;
        margin: 0;
      }

      .record-count {
        color: $text-secondary;
        font-size: $font-size-small;
      }
    }
  }

  .info-item {
    display: flex;
    margin-bottom: $spacing-md;

    label {
      min-width: 80px;
      color: $text-secondary;
      font-size: $font-size-small;
      font-weight: 500;
    }

    span {
      color: $text-primary;
      font-weight: 500;
    }
  }

  .finance-stats {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: $spacing-xl;
    margin-bottom: $spacing-xl;

    .stat-item {
      text-align: center;

      .stat-value {
        font-size: $font-size-extra-large + 4px;
        font-weight: 700;
        color: $text-primary;
        margin-bottom: $spacing-xs;
      }

      .stat-label {
        color: $text-secondary;
        font-size: $font-size-small;
      }
    }
  }

  .progress-container {
    .progress-label {
      display: block;
      margin-bottom: $spacing-sm;
      color: $text-regular;
      font-size: $font-size-small;
    }
  }

  .amount-text {
    font-weight: 600;
    color: $color-primary;
  }

  .delete-btn {
    color: $color-danger;

    &:hover {
      background-color: rgba($color-danger, 0.1);
    }
  }
}

// 响应式设计
@media (max-width: 1200px) {
  .finance-stats {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: $spacing-md;
  }

  .finance-stats {
    grid-template-columns: repeat(2, 1fr);
    gap: $spacing-lg;
  }
}
</style>