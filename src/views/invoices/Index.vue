<template>
  <div class="invoices-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">发票管理</h1>
      <div class="page-actions">
        <el-button @click="handleExport">
          <el-icon><Download /></el-icon>
          导出Excel
        </el-button>
        <el-button type="primary" @click="showCreateDialog = true">
          <el-icon><Plus /></el-icon>
          上传发票
        </el-button>
      </div>
    </div>

    <!-- 搜索筛选 -->
    <div class="search-form">
      <el-form :model="searchForm" inline>
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="发票号码/购买方/销售方"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="发票状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable style="width: 120px">
            <el-option
              v-for="item in invoicesStore.invoiceStatusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="关联项目">
          <el-select v-model="searchForm.projectId" placeholder="请选择" clearable style="width: 150px">
            <el-option
              v-for="item in projectsStore.projectOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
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

    <!-- 待办事项提示 -->
    <div v-if="invoicesStore.pendingInvoicesCount > 0" class="pending-notice">
      <el-alert
        :title="`有 ${invoicesStore.pendingInvoicesCount} 张待处理发票需要处理`"
        type="warning"
        show-icon
        :closable="false"
      />
    </div>

    <!-- 发票表格 -->
    <div class="table-container">
      <el-table
        v-loading="invoicesStore.loading"
        :data="invoicesStore.invoices"
        stripe
        row-key="id"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="invoiceNo" label="发票号码" width="140" />
        <el-table-column prop="invoiceDate" label="开票日期" width="110" />
        <el-table-column prop="buyerName" label="购买方" min-width="150" show-overflow-tooltip />
        <el-table-column prop="sellerName" label="销售方" min-width="150" show-overflow-tooltip />
        <el-table-column prop="totalAmount" label="价税合计" width="120" align="right">
          <template #default="{ row }">
            ¥{{ formatMoney(row.totalAmount) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="projectCode" label="关联项目" width="120">
          <template #default="{ row }">
            <span v-if="row.projectCode">{{ row.projectCode }}</span>
            <el-button v-else type="text" size="small" @click="matchToProject(row)">
              匹配项目
            </el-button>
          </template>
        </el-table-column>
        <el-table-column prop="source" label="来源" width="100">
          <template #default="{ row }">
            <el-tag :type="getSourceType(row.source)" size="small">
              {{ getSourceText(row.source) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <div class="table-actions">
              <el-button type="text" size="small" @click="viewInvoice(row)">
                查看
              </el-button>
              <el-button type="text" size="small" @click="editInvoice(row)">
                编辑
              </el-button>
              <el-button type="text" size="small" @click="previewFile(row)">
                预览
              </el-button>
              <el-button type="text" size="small" class="delete-btn" @click="deleteInvoice(row)">
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 批量操作 -->
      <div v-if="selectedInvoices.length > 0" class="batch-actions">
        <span>已选择 {{ selectedInvoices.length }} 项</span>
        <el-button size="small" @click="batchUpdateStatus('to_pay')">标记为代付</el-button>
        <el-button size="small" @click="batchUpdateStatus('paid')">标记为已付</el-button>
      </div>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="invoicesStore.pagination.page"
          v-model:page-size="invoicesStore.pagination.limit"
          :total="invoicesStore.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 上传发票对话框 -->
    <el-dialog
      v-model="showCreateDialog"
      title="上传发票"
      width="600px"
    >
      <el-tabs v-model="uploadTab">
        <!-- 手动上传 -->
        <el-tab-pane label="手动上传" name="manual">
          <el-form :model="uploadForm" label-width="100px">
            <el-form-item label="选择文件">
              <FileUpload
                ref="fileUploadRef"
                accept=".pdf,.jpg,.jpeg,.png,.bmp,.tiff"
                :max-size="10"
                :limit="1"
                @success="handleUploadSuccess"
              />
            </el-form-item>
            <el-form-item label="关联项目">
              <el-select v-model="uploadForm.projectId" placeholder="请选择项目" style="width: 100%">
                <el-option
                  v-for="item in projectsStore.projectOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- OCR识别 -->
        <el-tab-pane label="OCR识别" name="ocr">
          <el-alert
            title="OCR识别功能"
            type="info"
            description="上传PDF或图片文件，系统将自动识别发票信息并填充表单"
            show-icon
            :closable="false"
          />
          <div style="margin-top: 20px">
            <FileUpload
              ref="ocrUploadRef"
              accept=".pdf,.jpg,.jpeg,.png,.bmp,.tiff"
              :max-size="10"
              :limit="1"
              @success="handleOcrSuccess"
            />
          </div>
        </el-tab-pane>
      </el-tabs>

      <template #footer>
        <el-button @click="showCreateDialog = false">取消</el-button>
      </template>
    </el-dialog>

    <!-- 项目匹配对话框 -->
    <el-dialog
      v-model="showMatchDialog"
      title="匹配项目"
      width="500px"
    >
      <el-form :model="matchForm" label-width="80px">
        <el-form-item label="项目">
          <el-select v-model="matchForm.projectId" placeholder="请选择项目" style="width: 100%">
            <el-option
              v-for="item in projectsStore.projectOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showMatchDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmMatch">确认匹配</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useInvoicesStore } from '@/stores/invoices'
import { useProjectsStore } from '@/stores/projects'
import { formatMoney, formatDate } from '@/utils'
import FileUpload from '@/components/Upload/FileUpload.vue'

const router = useRouter()
const invoicesStore = useInvoicesStore()
const projectsStore = useProjectsStore()

// 响应式数据
const searchForm = reactive({
  keyword: '',
  status: '',
  projectId: '',
  startDate: '',
  endDate: ''
})

const showCreateDialog = ref(false)
const showMatchDialog = ref(false)
const uploadTab = ref('manual')

const selectedInvoices = ref([])
const currentInvoice = ref(null)

const fileUploadRef = ref()
const ocrUploadRef = ref()

const uploadForm = reactive({
  projectId: null
})

const matchForm = reactive({
  projectId: null
})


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

// 搜索
const handleSearch = () => {
  invoicesStore.setFilters(searchForm)
  invoicesStore.getInvoices()
}

// 重置
const handleReset = () => {
  Object.assign(searchForm, {
    keyword: '',
    status: '',
    projectId: '',
    startDate: '',
    endDate: ''
  })
  invoicesStore.resetFilters()
  invoicesStore.getInvoices()
}

// 分页
const handleSizeChange = (size) => {
  invoicesStore.setPagination({ limit: size, page: 1 })
  invoicesStore.getInvoices()
}

const handleCurrentChange = (page) => {
  invoicesStore.setPagination({ page })
  invoicesStore.getInvoices()
}

// 选择变化
const handleSelectionChange = (selection) => {
  selectedInvoices.value = selection
}

// 查看发票
const viewInvoice = (row) => {
  router.push(`/invoices/${row.id}`)
}

// 编辑发票
const editInvoice = (row) => {
  router.push(`/invoices/${row.id}?edit=true`)
}

// 预览文件
const previewFile = (row) => {
  if (row.filePath) {
    window.open(row.filePath, '_blank')
  } else {
    ElMessage.warning('文件不存在')
  }
}

// 删除发票
const deleteInvoice = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除发票"${row.invoiceNo}"吗？`,
      '提示',
      { type: 'warning' }
    )
    await invoicesStore.deleteInvoice(row.id)
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除发票失败:', error)
    }
  }
}

// 匹配到项目
const matchToProject = (row) => {
  currentInvoice.value = row
  matchForm.projectId = null
  showMatchDialog.value = true
}

// 确认匹配
const confirmMatch = async () => {
  if (!matchForm.projectId) {
    ElMessage.warning('请选择项目')
    return
  }

  try {
    await invoicesStore.matchToProject(currentInvoice.value.id, matchForm.projectId)
    showMatchDialog.value = false
  } catch (error) {
    console.error('匹配项目失败:', error)
  }
}

// 上传成功
const handleUploadSuccess = (response) => {
  ElMessage.success('发票上传成功')
  invoicesStore.getInvoices()
  showCreateDialog.value = false
}

// OCR识别成功
const handleOcrSuccess = (response) => {
  ElMessage.success('OCR识别成功')
  // 这里可以跳转到发票编辑页面，预填充识别结果
  router.push('/invoices/create?ocr=true')
}

// 批量更新状态
const batchUpdateStatus = async (status) => {
  const invoiceIds = selectedInvoices.value.map(item => item.id)
  await invoicesStore.batchUpdateStatus(invoiceIds, status)
  selectedInvoices.value = []
}

// 导出Excel
const handleExport = async () => {
  await invoicesStore.exportInvoiceData()
}

// 组件挂载时加载数据
onMounted(async () => {
  await Promise.all([
    invoicesStore.getInvoices(),
    projectsStore.getProjects()
  ])
})
</script>

<style lang="scss" scoped>
.invoices-container {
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

.pending-notice {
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

.batch-actions {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  margin-top: $spacing-lg;
  padding: $spacing-md;
  background-color: $bg-secondary;
  border-radius: $border-radius-base;

  span {
    color: $text-secondary;
    font-size: $font-size-small;
  }
}

.pagination-container {
  margin-top: $spacing-lg;
  display: flex;
  justify-content: center;
}
</style>