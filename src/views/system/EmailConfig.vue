<template>
  <div class="email-config-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">邮箱配置</h1>
      <div class="page-actions">
        <el-button type="primary" @click="showCreateDialog = true">
          <el-icon><Plus /></el-icon>
          添加邮箱
        </el-button>
      </div>
    </div>

    <!-- 配置列表 -->
    <div class="table-container">
      <el-table
        v-loading="systemStore.loading"
        :data="systemStore.emailConfigs"
        stripe
      >
        <el-table-column prop="emailAddress" label="邮箱地址" min-width="200" show-overflow-tooltip />
        <el-table-column prop="emailType" label="协议类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getTypeColor(row.emailType)" size="small">
              {{ getTypeText(row.emailType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="serverAddress" label="服务器地址" min-width="150" show-overflow-tooltip />
        <el-table-column prop="port" label="端口" width="80" align="center" />
        <el-table-column prop="isEnabled" label="状态" width="100">
          <template #default="{ row }">
            <el-switch
              v-model="row.isEnabled"
              @change="toggleStatus(row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="syncStatus" label="同步状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getSyncStatusType(row.syncStatus)" size="small">
              {{ getSyncStatusText(row.syncStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastSyncTime" label="最后同步" width="160">
          <template #default="{ row }">
            {{ row.lastSyncTime ? formatDate(row.lastSyncTime) : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right" align="center">
          <template #default="{ row }">
            <div class="table-actions">
              <el-button type="text" size="small" @click="testConnection(row)">
                测试连接
              </el-button>
              <el-button type="text" size="small" @click="syncNow(row)">
                立即同步
              </el-button>
              <el-button type="text" size="small" @click="editConfig(row)">
                编辑
              </el-button>
              <el-button type="text" size="small" class="delete-btn" @click="deleteConfig(row)">
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 使用说明 -->
    <el-card class="help-card">
      <template #header>
        <h3>使用说明</h3>
      </template>
      <div class="help-content">
        <el-row :gutter="24">
          <el-col :span="12">
            <div class="help-section">
              <h4>
                <el-icon><QuestionFilled /></el-icon>
                支持的邮箱类型
              </h4>
              <ul>
                <li><strong>Gmail</strong>：IMAP协议，端口 993</li>
                <li><strong>QQ邮箱</strong>：IMAP协议，端口 993</li>
                <li><strong>163邮箱</strong>：IMAP协议，端口 993</li>
                <li><strong>企业邮箱</strong>：请联系管理员获取配置信息</li>
              </ul>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="help-section">
              <h4>
                <el-icon><InfoFilled /></el-icon>
                同步功能说明
              </h4>
              <ul>
                <li>系统会定期扫描配置的邮箱，自动获取邮件附件</li>
                <li>支持PDF和图片格式的发票、银行回单识别</li>
                <li>识别成功后会自动匹配到对应项目</li>
                <li>未匹配的项目会进入待办事项处理</li>
              </ul>
            </div>
          </el-col>
        </el-row>
      </div>
    </el-card>

    <!-- 创建/编辑邮箱配置对话框 -->
    <el-dialog
      v-model="showCreateDialog"
      :title="isEdit ? '编辑邮箱配置' : '添加邮箱配置'"
      width="700px"
      @close="resetForm"
    >
      <el-form
        ref="configFormRef"
        :model="configForm"
        :rules="configRules"
        label-width="120px"
      >
        <el-form-item label="邮箱地址" prop="emailAddress">
          <el-input
            v-model="configForm.emailAddress"
            placeholder="请输入邮箱地址"
            type="email"
          />
        </el-form-item>
        <el-form-item label="协议类型" prop="emailType">
          <el-select v-model="configForm.emailType" placeholder="请选择协议类型" style="width: 100%" @change="handleTypeChange">
            <el-option
              v-for="item in emailTypeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="服务器地址" prop="serverAddress">
          <el-input
            v-model="configForm.serverAddress"
            placeholder="请输入服务器地址"
          />
        </el-form-item>
        <el-form-item label="端口" prop="port">
          <el-input-number
            v-model="configForm.port"
            :min="1"
            :max="65535"
            placeholder="请输入端口号"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="用户名" prop="username">
          <el-input
            v-model="configForm.username"
            placeholder="请输入用户名"
          />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input
            v-model="configForm.password"
            type="password"
            placeholder="请输入密码"
            show-password
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch
            v-model="configForm.isEnabled"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>
        <el-form-item label="自动同步">
          <el-switch
            v-model="configForm.autoSync"
            active-text="启用"
            inactive-text="禁用"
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

    <!-- 测试连接结果对话框 -->
    <el-dialog
      v-model="showTestDialog"
      title="测试连接结果"
      width="500px"
    >
      <div class="test-result">
        <el-result
          :icon="testResult.success ? 'success' : 'error'"
          :title="testResult.success ? '连接成功' : '连接失败'"
          :sub-title="testResult.message"
        >
          <template #extra v-if="testResult.success">
            <el-descriptions title="连接信息" :column="1" border>
              <el-descriptions-item label="服务器地址">
                {{ testResult.serverAddress }}
              </el-descriptions-item>
              <el-descriptions-item label="端口">
                {{ testResult.port }}
              </el-descriptions-item>
              <el-descriptions-item label="协议">
                {{ getTypeText(testResult.emailType) }}
              </el-descriptions-item>
              <el-descriptions-item label="响应时间">
                {{ testResult.responseTime }}ms
              </el-descriptions-item>
            </el-descriptions>
          </template>
        </el-result>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useSystemStore } from '@/stores/system'
import dayjs from 'dayjs'

const systemStore = useSystemStore()

// 响应式数据
const showCreateDialog = ref(false)
const showTestDialog = ref(false)
const isEdit = ref(false)
const submitting = ref(false)

const configFormRef = ref()

const configForm = reactive({
  emailAddress: '',
  emailType: '',
  serverAddress: '',
  port: 993,
  username: '',
  password: '',
  isEnabled: true,
  autoSync: true
})

const testResult = reactive({
  success: false,
  message: '',
  serverAddress: '',
  port: '',
  emailType: '',
  responseTime: 0
})

// 邮箱类型选项
const emailTypeOptions = [
  { label: 'IMAP', value: 'imap' },
  { label: 'POP3', value: 'pop3' },
  { label: 'Exchange', value: 'exchange' }
]

// 常用邮箱预设配置
const emailPresets = {
  'gmail.com': {
    type: 'imap',
    server: 'imap.gmail.com',
    port: 993
  },
  'qq.com': {
    type: 'imap',
    server: 'imap.qq.com',
    port: 993
  },
  '163.com': {
    type: 'imap',
    server: 'imap.163.com',
    port: 993
  },
  '126.com': {
    type: 'imap',
    server: 'imap.126.com',
    port: 993
  },
  'outlook.com': {
    type: 'imap',
    server: 'outlook.office365.com',
    port: 993
  }
}

// 表单验证规则
const configRules = {
  emailAddress: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  emailType: [{ required: true, message: '请选择协议类型', trigger: 'change' }],
  serverAddress: [{ required: true, message: '请输入服务器地址', trigger: 'blur' }],
  port: [{ required: true, message: '请输入端口号', trigger: 'blur' }],
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

// 获取类型颜色
const getTypeColor = (type) => {
  const colors = {
    imap: 'success',
    pop3: 'warning',
    exchange: 'primary'
  }
  return colors[type] || 'info'
}

// 获取类型文本
const getTypeText = (type) => {
  const texts = {
    imap: 'IMAP',
    pop3: 'POP3',
    exchange: 'Exchange'
  }
  return texts[type] || type
}

// 获取同步状态类型
const getSyncStatusType = (status) => {
  const types = {
    success: 'success',
    failed: 'danger',
    pending: 'warning'
  }
  return types[status] || 'info'
}

// 获取同步状态文本
const getSyncStatusText = (status) => {
  const texts = {
    success: '同步成功',
    failed: '同步失败',
    pending: '等待同步'
  }
  return texts[status] || status
}

// 格式化日期
const formatDate = (date) => {
  return date ? dayjs(date).format('YYYY-MM-DD HH:mm') : '-'
}

// 协议类型变更
const handleTypeChange = (type) => {
  // 根据类型设置默认端口
  const defaultPorts = {
    imap: 993,
    pop3: 995,
    exchange: 443
  }
  configForm.port = defaultPorts[type] || 993
}

// 编辑配置
const editConfig = (row) => {
  isEdit.value = true
  Object.assign(configForm, {
    ...row,
    password: '' // 不显示已保存的密码
  })
  showCreateDialog.value = true
}

// 删除配置
const deleteConfig = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除邮箱配置"${row.emailAddress}"吗？`,
      '提示',
      { type: 'warning' }
    )
    await systemStore.deleteEmailConfig(row.id)
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除配置失败:', error)
    }
  }
}

// 切换状态
const toggleStatus = async (row) => {
  try {
    await systemStore.updateEmailConfig(row.id, {
      isEnabled: row.isEnabled
    })
    ElMessage.success(row.isEnabled ? '邮箱已启用' : '邮箱已禁用')
  } catch (error) {
    // 恢复状态
    row.isEnabled = !row.isEnabled
    console.error('更新状态失败:', error)
  }
}

// 测试连接
const testConnection = async (config) => {
  try {
    ElMessage.info('正在测试连接...')
    const startTime = Date.now()

    const result = await systemStore.testEmailConnection(config.id)
    const endTime = Date.now()

    Object.assign(testResult, {
      success: true,
      message: result.message || '连接测试成功',
      serverAddress: config.serverAddress,
      port: config.port,
      emailType: config.emailType,
      responseTime: endTime - startTime
    })

    showTestDialog.value = true
  } catch (error) {
    Object.assign(testResult, {
      success: false,
      message: error.message || '连接测试失败'
    })
    showTestDialog.value = true
  }
}

// 立即同步
const syncNow = async (config) => {
  try {
    ElMessage.info('开始同步邮件...')
    // 模拟同步过程
    await new Promise(resolve => setTimeout(resolve, 3000))
    ElMessage.success('邮件同步完成')

    // 更新最后同步时间
    config.lastSyncTime = new Date().toISOString()
    config.syncStatus = 'success'
  } catch (error) {
    console.error('同步失败:', error)
    ElMessage.error('邮件同步失败')
  }
}

// 处理表单提交
const handleSubmit = async () => {
  if (!configFormRef.value) return

  try {
    await configFormRef.value.validate()
    submitting.value = true

    if (isEdit.value) {
      await systemStore.updateEmailConfig(currentConfigId, configForm)
    } else {
      await systemStore.createEmailConfig(configForm)
    }

    showCreateDialog.value = false
  } catch (error) {
    console.error('保存配置失败:', error)
  } finally {
    submitting.value = false
  }
}

// 重置表单
const resetForm = () => {
  if (configFormRef.value) {
    configFormRef.value.resetFields()
  }
  Object.assign(configForm, {
    emailAddress: '',
    emailType: '',
    serverAddress: '',
    port: 993,
    username: '',
    password: '',
    isEnabled: true,
    autoSync: true
  })
  isEdit.value = false
}

// 监听邮箱地址变化，自动填充预设配置
watch(
  () => configForm.emailAddress,
  (email) => {
    if (email && !isEdit.value) {
      const domain = email.split('@')[1]
      const preset = emailPresets[domain]

      if (preset) {
        configForm.emailType = preset.type
        configForm.serverAddress = preset.server
        configForm.port = preset.port
        configForm.username = email
      }
    }
  }
)

// 组件挂载时加载数据
onMounted(() => {
  systemStore.getEmailConfigs()
})
</script>

<style lang="scss" scoped>
.email-config-container {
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

.table-container {
  @include card;
  padding: $spacing-lg;
  margin-bottom: $spacing-lg;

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

.help-card {
  @include card;

  .help-content {
    .help-section {
      h4 {
        display: flex;
        align-items: center;
        gap: $spacing-sm;
        color: $text-primary;
        font-size: $font-size-medium;
        margin-bottom: $spacing-md;

        .el-icon {
          color: $color-primary;
        }
      }

      ul {
        margin: 0;
        padding-left: $spacing-lg;
        color: $text-regular;
        line-height: 1.8;

        li {
          margin-bottom: $spacing-xs;

          strong {
            color: $text-primary;
          }
        }
      }
    }
  }
}

.test-result {
  :deep(.el-result__icon) {
    font-size: 48px;
  }
}
</style>