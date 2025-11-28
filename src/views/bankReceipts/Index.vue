<template>
  <div class="bank-receipts-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">银行回单</h1>
      <div class="page-actions">
        <el-button type="primary" @click="showCreateDialog = true">
          <el-icon><Plus /></el-icon>
          上传回单
        </el-button>
      </div>
    </div>

    <!-- 搜索筛选 -->
    <div class="search-form">
      <el-form :model="searchForm" inline>
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="回单号/付款方/收款方"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="回单状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable style="width: 120px">
            <el-option
              v-for="item in bankReceiptsStore.receiptStatusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="匹配状态">
          <el-select v-model="searchForm.matchStatus" placeholder="请选择" clearable style="width: 120px">
            <el-option
              v-for="item in bankReceiptsStore.matchStatusOptions"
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

    <!-- 银行回单表格 -->
    <div class="table-container">
      <el-table
        v-loading="bankReceiptsStore.loading"
        :data="bankReceiptsStore.bankReceipts"
        stripe
        row-key="id"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="receiptNumber" label="回单号" width="140" />
        <el-table-column prop="transactionDate" label="交易日期" width="110" />
        <el-table-column prop="amount" label="金额" width="120" align="right">
          <template #default="{ row }">
            ¥{{ formatMoney(row.amount) }}
          </template>
        </el-table-column>
        <el-table-column prop="payerName" label="付款方" min-width="150" show-overflow-tooltip />
        <el-table-column prop="payeeName" label="收款方" min-width="150" show-overflow-tooltip />
        <el-table-column prop="matchStatus" label="匹配状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getMatchStatusType(row.matchStatus)">
              {{ getMatchStatusText(row.matchStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="invoiceNo" label="关联发票" width="120">
          <template #default="{ row }">
            <span v-if="row.invoiceNo">{{ row.invoiceNo }}</span>
            <el-button v-else type="text" size="small" @click="autoMatch(row)">
              自动匹配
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
              <el-button type="text" size="small" @click="viewReceipt(row)">
                查看
              </el-button>
              <el-button type="text" size="small" @click="editReceipt(row)">
                编辑
              </el-button>
              <el-button type="text" size="small" @click="previewFile(row)">
                预览
              </el-button>
              <el-button type="text" size="small" class="delete-btn" @click="deleteReceipt(row)">
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="bankReceiptsStore.pagination.page"
          v-model:page-size="bankReceiptsStore.pagination.limit"
          :total="bankReceiptsStore.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 上传回单对话框 -->
    <el-dialog
      v-model="showCreateDialog"
      title="上传银行回单"
      width="600px"
    >
      <el-tabs v-model="uploadTab">
        <!-- 手动上传 -->
        <el-tab-pane label="手动上传" name="manual">
          <FileUpload
            ref="fileUploadRef"
            accept=".pdf,.jpg,.jpeg,.png,.bmp,.tiff"
            :max-size="10"
            :limit="1"
            @success="handleUploadSuccess"
          />
        </el-tab-pane>

        <!-- OCR识别 -->
        <el-tab-pane label="OCR识别" name="ocr">
          <el-alert
            title="OCR识别功能"
            type="info"
            description="上传PDF或图片文件，系统将自动识别银行回单信息"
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
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useBankReceiptsStore } from '@/stores/bankReceipts'
import { formatMoney, formatDate } from '@/utils'
import FileUpload from '@/components/Upload/FileUpload.vue'

const router = useRouter()
const bankReceiptsStore = useBankReceiptsStore()

// 响应式数据
const searchForm = reactive({
  keyword: '',
  status: '',
  matchStatus: '',
  startDate: '',
  endDate: ''
})

const showCreateDialog = ref(false)
const uploadTab = ref('manual')

const selectedReceipts = ref([])

const fileUploadRef = ref()
const ocrUploadRef = ref()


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
  bankReceiptsStore.setFilters(searchForm)
  bankReceiptsStore.getBankReceipts()
}

// 重置
const handleReset = () => {
  Object.assign(searchForm, {
    keyword: '',
    status: '',
    matchStatus: '',
    startDate: '',
    endDate: ''
  })
  bankReceiptsStore.resetFilters()
  bankReceiptsStore.getBankReceipts()
}

// 分页
const handleSizeChange = (size) => {
  bankReceiptsStore.setPagination({ limit: size, page: 1 })
  bankReceiptsStore.getBankReceipts()
}

const handleCurrentChange = (page) => {
  bankReceiptsStore.setPagination({ page })
  bankReceiptsStore.getBankReceipts()
}

// 选择变化
const handleSelectionChange = (selection) => {
  selectedReceipts.value = selection
}

// 查看回单
const viewReceipt = (row) => {
  router.push(`/bank-receipts/${row.id}`)
}

// 编辑回单
const editReceipt = (row) => {
  router.push(`/bank-receipts/${row.id}?edit=true`)
}

// 预览文件
const previewFile = (row) => {
  if (row.attachmentPath) {
    window.open(row.attachmentPath, '_blank')
  } else {
    ElMessage.warning('文件不存在')
  }
}

// 删除回单
const deleteReceipt = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除回单"${row.receiptNumber}"吗？`,
      '提示',
      { type: 'warning' }
    )
    await bankReceiptsStore.deleteBankReceipt(row.id)
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除回单失败:', error)
    }
  }
}

// 自动匹配
const autoMatch = async (row) => {
  try {
    await bankReceiptsStore.autoMatchReceipt(row.id)
  } catch (error) {
    console.error('自动匹配失败:', error)
  }
}

// 上传成功
const handleUploadSuccess = (response) => {
  ElMessage.success('回单上传成功')
  bankReceiptsStore.getBankReceipts()
  showCreateDialog.value = false
}

// OCR识别成功
const handleOcrSuccess = (response) => {
  ElMessage.success('OCR识别成功')
  // 这里可以跳转到回单编辑页面，预填充识别结果
  router.push('/bank-receipts/create?ocr=true')
}

// 组件挂载时加载数据
onMounted(() => {
  bankReceiptsStore.getBankReceipts()
})
</script>

<style lang="scss" scoped>
.bank-receipts-container {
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
</style>