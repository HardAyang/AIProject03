<template>
  <div class="projects-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">项目管理</h1>
      <div class="page-actions">
        <el-button type="primary" @click="showCreateDialog = true">
          <el-icon><Plus /></el-icon>
          新建项目
        </el-button>
      </div>
    </div>

    <!-- 搜索筛选 -->
    <div class="search-form">
      <el-form :model="searchForm" inline>
        <el-form-item label="项目名称">
          <el-input
            v-model="searchForm.keyword"
            placeholder="请输入项目名称/编码/客户"
            clearable
            style="width: 250px"
          />
        </el-form-item>
        <el-form-item label="项目状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable style="width: 150px">
            <el-option
              v-for="item in projectsStore.projectStatusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="开始日期">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            @change="handleDateChange"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 项目表格 -->
    <div class="table-container">
      <el-table
        v-loading="projectsStore.loading"
        :data="projectsStore.projects"
        stripe
        row-key="id"
      >
        <el-table-column prop="projectCode" label="项目编码" width="140" />
        <el-table-column prop="projectName" label="项目名称" min-width="200" show-overflow-tooltip />
        <el-table-column prop="clientName" label="客户名称" width="150" />
        <el-table-column prop="contractAmount" label="合同金额" width="120" align="right">
          <template #default="{ row }">
            ¥{{ formatMoney(row.contractAmount) }}
          </template>
        </el-table-column>
        <el-table-column prop="totalPayment" label="回款金额" width="120" align="right">
          <template #default="{ row }">
            ¥{{ formatMoney(row.totalPayment) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="startDate" label="开始日期" width="110" />
        <el-table-column prop="expectedEndDate" label="预计完成" width="110" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <div class="table-actions">
              <el-button type="text" size="small" @click="viewProject(row)">
                查看
              </el-button>
              <el-button type="text" size="small" @click="editProject(row)">
                编辑
              </el-button>
              <el-button type="text" size="small" @click="viewPayments(row)">
                回款
              </el-button>
              <el-button type="text" size="small" class="delete-btn" @click="deleteProject(row)">
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="projectsStore.pagination.page"
          v-model:page-size="projectsStore.pagination.limit"
          :total="projectsStore.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 创建/编辑项目对话框 -->
    <el-dialog
      v-model="showCreateDialog"
      :title="isEdit ? '编辑项目' : '新建项目'"
      width="800px"
      @close="handleDialogClose"
    >
      <el-form
        ref="projectFormRef"
        :model="projectForm"
        :rules="projectRules"
        label-width="120px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="项目编码" prop="projectCode">
              <el-input v-model="projectForm.projectCode" placeholder="请输入项目编码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="项目名称" prop="projectName">
              <el-input v-model="projectForm.projectName" placeholder="请输入项目名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="项目类型" prop="projectType">
              <el-select v-model="projectForm.projectType" placeholder="请选择项目类型" style="width: 100%">
                <el-option
                  v-for="item in projectsStore.projectTypeOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="项目状态" prop="status">
              <el-select v-model="projectForm.status" placeholder="请选择项目状态" style="width: 100%">
                <el-option
                  v-for="item in projectsStore.projectStatusOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客户名称" prop="clientName">
              <el-input v-model="projectForm.clientName" placeholder="请输入客户名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系人" prop="clientContact">
              <el-input v-model="projectForm.clientContact" placeholder="请输入联系人" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="联系电话" prop="clientPhone">
              <el-input v-model="projectForm.clientPhone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="合同金额" prop="contractAmount">
              <el-input-number
                v-model="projectForm.contractAmount"
                :min="0"
                :precision="2"
                placeholder="请输入合同金额"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="开始日期" prop="startDate">
              <el-date-picker
                v-model="projectForm.startDate"
                type="date"
                placeholder="请选择开始日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预计完成" prop="expectedEndDate">
              <el-date-picker
                v-model="projectForm.expectedEndDate"
                type="date"
                placeholder="请选择预计完成日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="项目描述" prop="description">
          <el-input
            v-model="projectForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入项目描述"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showCreateDialog = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          {{ isEdit ? '更新' : '创建' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 回款记录对话框 -->
    <el-dialog
      v-model="showPaymentDialog"
      title="回款记录"
      width="800px"
    >
      <div class="payment-info">
        <h3>{{ currentProject?.projectName }}</h3>
        <p>合同金额: ¥{{ formatMoney(currentProject?.contractAmount) }}</p>
        <p>已回款: ¥{{ formatMoney(currentProject?.totalPayment) }}</p>
      </div>

      <div class="payment-actions">
        <el-button type="primary" @click="showAddPaymentDialog = true">
          <el-icon><Plus /></el-icon>
          添加回款
        </el-button>
      </div>

      <el-table :data="projectPayments" stripe style="margin-top: 20px">
        <el-table-column prop="paymentDate" label="回款日期" width="120" />
        <el-table-column prop="amount" label="回款金额" width="120" align="right">
          <template #default="{ row }">
            ¥{{ formatMoney(row.amount) }}
          </template>
        </el-table-column>
        <el-table-column prop="paymentMethod" label="付款方式" width="100">
          <template #default="{ row }">
            {{ getPaymentMethodText(row.paymentMethod) }}
          </template>
        </el-table-column>
        <el-table-column prop="payerName" label="付款方" />
        <el-table-column prop="description" label="备注" show-overflow-tooltip />
      </el-table>
    </el-dialog>

    <!-- 添加回款对话框 -->
    <el-dialog
      v-model="showAddPaymentDialog"
      title="添加回款"
      width="500px"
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
import { ref, reactive, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useProjectsStore } from '@/stores/projects'
import { formatMoney, formatDate } from '@/utils'

const route = useRoute()
const router = useRouter()
const projectsStore = useProjectsStore()

// 响应式数据
const searchForm = reactive({
  keyword: '',
  status: '',
  startDate: '',
  endDate: ''
})

const dateRange = ref([])

const showCreateDialog = ref(false)
const showPaymentDialog = ref(false)
const showAddPaymentDialog = ref(false)

const isEdit = ref(false)
const currentProject = ref(null)
const projectPayments = ref([])

const submitting = ref(false)
const submittingPayment = ref(false)

const projectFormRef = ref()
const paymentFormRef = ref()

const projectForm = reactive({
  projectCode: '',
  projectName: '',
  projectType: '',
  status: 'ongoing',
  clientName: '',
  clientContact: '',
  clientPhone: '',
  contractAmount: 0,
  startDate: '',
  expectedEndDate: '',
  description: '',
  financeUserIds: []
})

const paymentForm = reactive({
  amount: 0,
  paymentDate: '',
  paymentMethod: 'bank_transfer',
  payerName: '',
  description: ''
})

// 表单验证规则
const projectRules = {
  projectCode: [{ required: true, message: '请输入项目编码', trigger: 'blur' }],
  projectName: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
  projectType: [{ required: true, message: '请选择项目类型', trigger: 'change' }],
  status: [{ required: true, message: '请选择项目状态', trigger: 'change' }],
  clientName: [{ required: true, message: '请输入客户名称', trigger: 'blur' }],
  contractAmount: [{ required: true, message: '请输入合同金额', trigger: 'blur' }],
  startDate: [{ required: true, message: '请选择开始日期', trigger: 'change' }]
}

const paymentRules = {
  amount: [{ required: true, message: '请输入回款金额', trigger: 'blur' }],
  paymentDate: [{ required: true, message: '请选择回款日期', trigger: 'change' }],
  paymentMethod: [{ required: true, message: '请选择付款方式', trigger: 'change' }],
  payerName: [{ required: true, message: '请输入付款方', trigger: 'blur' }]
}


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

// 获取付款方式文本
const getPaymentMethodText = (method) => {
  const texts = {
    bank_transfer: '银行转账',
    cash: '现金',
    check: '支票',
    other: '其他'
  }
  return texts[method] || method
}

// 处理日期范围变化
const handleDateChange = (dates) => {
  if (dates && dates.length === 2) {
    searchForm.startDate = dates[0]
    searchForm.endDate = dates[1]
  } else {
    searchForm.startDate = ''
    searchForm.endDate = ''
  }
}

// 搜索
const handleSearch = () => {
  projectsStore.setFilters(searchForm)
  projectsStore.getProjects()
}

// 重置
const handleReset = () => {
  Object.assign(searchForm, {
    keyword: '',
    status: '',
    startDate: '',
    endDate: ''
  })
  dateRange.value = []
  projectsStore.resetFilters()
  projectsStore.getProjects()
}

// 分页
const handleSizeChange = (size) => {
  projectsStore.setPagination({ limit: size, page: 1 })
  projectsStore.getProjects()
}

const handleCurrentChange = (page) => {
  projectsStore.setPagination({ page })
  projectsStore.getProjects()
}

// 查看项目
const viewProject = (row) => {
  router.push(`/projects/${row.id}`)
}

// 编辑项目
const editProject = (row) => {
  isEdit.value = true
  currentProject.value = row
  Object.assign(projectForm, row)
  showCreateDialog.value = true
}

// 删除项目
const deleteProject = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除项目"${row.projectName}"吗？`,
      '提示',
      { type: 'warning' }
    )
    await projectsStore.deleteProject(row.id)
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除项目失败:', error)
    }
  }
}

// 查看回款
const viewPayments = async (row) => {
  currentProject.value = row
  projectPayments.value = await projectsStore.getProjectPayments(row.id)
  showPaymentDialog.value = true
}

// 处理项目表单提交
const handleSubmit = async () => {
  if (!projectFormRef.value) return

  try {
    await projectFormRef.value.validate()
    submitting.value = true

    if (isEdit.value) {
      await projectsStore.updateProject(currentProject.value.id, projectForm)
    } else {
      await projectsStore.createProject(projectForm)
    }

    showCreateDialog.value = false
  } catch (error) {
    console.error('保存项目失败:', error)
  } finally {
    submitting.value = false
  }
}

// 处理回款表单提交
const handlePaymentSubmit = async () => {
  if (!paymentFormRef.value || !currentProject.value) return

  try {
    await paymentFormRef.value.validate()
    submittingPayment.value = true

    await projectsStore.addProjectPayment(currentProject.value.id, paymentForm)

    // 刷新回款列表
    projectPayments.value = await projectsStore.getProjectPayments(currentProject.value.id)

    showAddPaymentDialog.value = false

    // 重置表单
    Object.assign(paymentForm, {
      amount: 0,
      paymentDate: '',
      paymentMethod: 'bank_transfer',
      payerName: '',
      description: ''
    })
  } catch (error) {
    console.error('添加回款失败:', error)
  } finally {
    submittingPayment.value = false
  }
}

// 处理对话框关闭
const handleDialogClose = () => {
  if (projectFormRef.value) {
    projectFormRef.value.resetFields()
  }
  Object.assign(projectForm, {
    projectCode: '',
    projectName: '',
    projectType: '',
    status: 'ongoing',
    clientName: '',
    clientContact: '',
    clientPhone: '',
    contractAmount: 0,
    startDate: '',
    expectedEndDate: '',
    description: '',
    financeUserIds: []
  })
  isEdit.value = false
  currentProject.value = null
}

// 监听路由查询参数变化，处理编辑模式
watch(
  () => route.query.edit,
  async (editId) => {
    if (editId) {
      // 等待项目数据加载完成
      await projectsStore.getProjects()

      // 查找要编辑的项目
      const project = projectsStore.projects.find(p => p.id === parseInt(editId))
      if (project) {
        editProject(project)
        // 清除查询参数，避免重复触发
        router.replace({ query: {} })
      }
    }
  },
  { immediate: true }
)

// 组件挂载时加载数据
onMounted(() => {
  projectsStore.getProjects()
})
</script>

<style lang="scss" scoped>
.projects-container {
  padding: $spacing-lg;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: $spacing-xl;

  .page-title {
    font-size: $font-size-extra-large;
    font-weight: 600;
    color: $text-primary;
    margin: 0;
  }
}

.search-form {
  @include card;
  padding: $spacing-lg;
  margin-bottom: $spacing-lg;
}

.table-container {
  @include card;
  padding: $spacing-lg;

  // 表格操作按钮容器
  .table-actions {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: $spacing-xs;
    flex-wrap: nowrap;
    width: 100%;

    .el-button {
      padding: 4px 6px;
      margin: 0;
      min-width: auto;
      white-space: nowrap;
      flex-shrink: 0;

      &.delete-btn {
        color: $color-danger;

        &:hover {
          background-color: rgba($color-danger, 0.1);
        }
      }
    }
  }
}

.pagination-container {
  margin-top: $spacing-lg;
  display: flex;
  justify-content: center;
}

.payment-info {
  background-color: $bg-secondary;
  padding: $spacing-lg;
  border-radius: $border-radius-base;
  margin-bottom: $spacing-lg;

  h3 {
    margin: 0 0 $spacing-sm 0;
    color: $text-primary;
  }

  p {
    margin: $spacing-xs 0;
    color: $text-regular;
  }
}

.payment-actions {
  margin-bottom: $spacing-lg;
}
</style>