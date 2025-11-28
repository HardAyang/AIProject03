<template>
  <div class="profile-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">个人中心</h1>
    </div>

    <div class="content-container">
      <el-row :gutter="24">
        <!-- 左侧个人信息 -->
        <el-col :span="8">
          <el-card class="profile-card">
            <div class="profile-header">
              <div class="avatar-section">
                <el-avatar :size="100" :src="userStore.userInfo.avatar" class="user-avatar">
                  {{ userStore.userInfo.realName?.charAt(0) }}
                </el-avatar>
                <el-button type="primary" size="small" @click="showAvatarDialog = true">
                  更换头像
                </el-button>
              </div>
              <div class="user-info">
                <h3>{{ userStore.userInfo.realName }}</h3>
                <el-tag :type="getRoleType(userStore.userInfo.role)" size="large">
                  {{ getRoleText(userStore.userInfo.role) }}
                </el-tag>
              </div>
            </div>

            <div class="profile-stats">
              <div class="stat-item">
                <div class="stat-value">{{ userStore.userInfo.departmentName || '-' }}</div>
                <div class="stat-label">所属部门</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ formatDate(userStore.userInfo.lastLoginAt) }}</div>
                <div class="stat-label">最后登录</div>
              </div>
            </div>
          </el-card>

          <!-- 快捷操作 -->
          <el-card class="quick-actions-card">
            <template #header>
              <h3>快捷操作</h3>
            </template>
            <div class="action-list">
              <div class="action-item" @click="showPasswordDialog = true">
                <el-icon class="action-icon"><Lock /></el-icon>
                <span>修改密码</span>
              </div>
              <div class="action-item" @click="exportData">
                <el-icon class="action-icon"><Download /></el-icon>
                <span>导出数据</span>
              </div>
              <div class="action-item" @click="viewLogs">
                <el-icon class="action-icon"><Document /></el-icon>
                <span>操作日志</span>
              </div>
              <div class="action-item" @click="showHelp">
                <el-icon class="action-icon"><QuestionFilled /></el-icon>
                <span>帮助中心</span>
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 右侧表单 -->
        <el-col :span="16">
          <!-- 基本信息 -->
          <el-card class="info-card">
            <template #header>
              <div class="card-header">
                <h3>基本信息</h3>
                <el-button type="primary" @click="editMode = !editMode">
                  <el-icon><Edit /></el-icon>
                  {{ editMode ? '取消编辑' : '编辑信息' }}
                </el-button>
              </div>
            </template>

            <el-form
              ref="profileFormRef"
              :model="profileForm"
              :rules="profileRules"
              label-width="120px"
              :disabled="!editMode"
            >
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="用户名">
                    <el-input v-model="profileForm.username" disabled />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="真实姓名" prop="realName">
                    <el-input v-model="profileForm.realName" placeholder="请输入真实姓名" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="邮箱" prop="email">
                    <el-input v-model="profileForm.email" placeholder="请输入邮箱" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="手机号" prop="phone">
                    <el-input v-model="profileForm.phone" placeholder="请输入手机号" />
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="个人简介">
                    <el-input
                      v-model="profileForm.bio"
                      type="textarea"
                      :rows="4"
                      placeholder="请输入个人简介"
                    />
                  </el-form-item>
                </el-col>
              </el-row>

              <el-form-item v-if="editMode">
                <el-button type="primary" :loading="submitting" @click="handleSaveProfile">
                  保存修改
                </el-button>
                <el-button @click="editMode = false">取消</el-button>
              </el-form-item>
            </el-form>
          </el-card>

          <!-- 系统设置 -->
          <el-card class="settings-card">
            <template #header>
              <h3>系统设置</h3>
            </template>

            <el-form label-width="120px">
              <el-form-item label="界面主题">
                <el-radio-group v-model="settings.theme" @change="handleThemeChange">
                  <el-radio-button label="light">浅色</el-radio-button>
                  <el-radio-button label="dark">深色</el-radio-button>
                  <el-radio-button label="auto">跟随系统</el-radio-button>
                </el-radio-group>
              </el-form-item>

              <el-form-item label="语言设置">
                <el-select v-model="settings.language" @change="handleLanguageChange" style="width: 200px">
                  <el-option label="简体中文" value="zh-CN" />
                  <el-option label="English" value="en-US" />
                </el-select>
              </el-form-item>

              <el-form-item label="消息通知">
                <div class="notification-settings">
                  <el-switch
                    v-model="settings.notifications.email"
                    active-text="邮件通知"
                  />
                  <el-switch
                    v-model="settings.notifications.system"
                    active-text="系统消息"
                  />
                  <el-switch
                    v-model="settings.notifications.reminder"
                    active-text="任务提醒"
                  />
                </div>
              </el-form-item>

              <el-form-item label="自动保存">
                <el-switch
                  v-model="settings.autoSave"
                  active-text="启用自动保存"
                  @change="handleAutoSaveChange"
                />
              </el-form-item>
            </el-form>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 修改密码对话框 -->
    <el-dialog
      v-model="showPasswordDialog"
      title="修改密码"
      width="500px"
      @close="resetPasswordForm"
    >
      <el-form
        ref="passwordFormRef"
        :model="passwordForm"
        :rules="passwordRules"
        label-width="100px"
      >
        <el-form-item label="当前密码" prop="currentPassword">
          <el-input
            v-model="passwordForm.currentPassword"
            type="password"
            placeholder="请输入当前密码"
            show-password
          />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input
            v-model="passwordForm.newPassword"
            type="password"
            placeholder="请输入新密码"
            show-password
          />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            v-model="passwordForm.confirmPassword"
            type="password"
            placeholder="请再次输入新密码"
            show-password
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showPasswordDialog = false">取消</el-button>
        <el-button type="primary" :loading="submittingPassword" @click="handlePasswordChange">
          确认修改
        </el-button>
      </template>
    </el-dialog>

    <!-- 头像上传对话框 -->
    <el-dialog
      v-model="showAvatarDialog"
      title="更换头像"
      width="500px"
    >
      <div class="avatar-upload">
        <div class="current-avatar">
          <el-avatar :size="120" :src="profileForm.avatar">
            {{ profileForm.realName?.charAt(0) }}
          </el-avatar>
        </div>
        <div class="upload-section">
          <FileUpload
            ref="avatarUploadRef"
            accept=".jpg,.jpeg,.png,.bmp"
            :max-size="2"
            :limit="1"
            @success="handleAvatarSuccess"
          />
          <p class="upload-tip">支持 JPG、PNG 格式，文件大小不超过 2MB</p>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import FileUpload from '@/components/Upload/FileUpload.vue'
import { formatDate } from '@/utils'

const userStore = useUserStore()

// 响应式数据
const editMode = ref(false)
const submitting = ref(false)
const submittingPassword = ref(false)
const showPasswordDialog = ref(false)
const showAvatarDialog = ref(false)

const profileFormRef = ref()
const passwordFormRef = ref()
const avatarUploadRef = ref()

const profileForm = reactive({
  username: '',
  realName: '',
  email: '',
  phone: '',
  bio: '',
  avatar: ''
})

const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const settings = reactive({
  theme: 'light',
  language: 'zh-CN',
  notifications: {
    email: true,
    system: true,
    reminder: true
  },
  autoSave: true
})

// 表单验证规则
const profileRules = {
  realName: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ]
}

const passwordRules = {
  currentPassword: [{ required: true, message: '请输入当前密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}


// 获取角色类型
const getRoleType = (role) => {
  const types = {
    admin: 'danger',
    project_finance: 'warning',
    general_finance: 'success'
  }
  return types[role] || 'info'
}

// 获取角色文本
const getRoleText = (role) => {
  const texts = {
    admin: '管理员',
    project_finance: '项目财务',
    general_finance: '总财务'
  }
  return texts[role] || role
}

// 保存个人信息
const handleSaveProfile = async () => {
  if (!profileFormRef.value) return

  try {
    await profileFormRef.value.validate()
    submitting.value = true

    // 调用更新个人信息API
    await new Promise(resolve => setTimeout(resolve, 1000))

    userStore.updateUserInfo(profileForm)
    ElMessage.success('个人信息更新成功')
    editMode.value = false
  } catch (error) {
    console.error('更新个人信息失败:', error)
  } finally {
    submitting.value = false
  }
}

// 修改密码
const handlePasswordChange = async () => {
  if (!passwordFormRef.value) return

  try {
    await passwordFormRef.value.validate()
    submittingPassword.value = true

    // 调用修改密码API
    await new Promise(resolve => setTimeout(resolve, 1000))

    ElMessage.success('密码修改成功，请重新登录')
    showPasswordDialog.value = false
    resetPasswordForm()

    // 延迟后退出登录
    setTimeout(() => {
      userStore.logout()
      router.push('/login')
    }, 2000)
  } catch (error) {
    console.error('修改密码失败:', error)
  } finally {
    submittingPassword.value = false
  }
}

// 重置密码表单
const resetPasswordForm = () => {
  if (passwordFormRef.value) {
    passwordFormRef.value.resetFields()
  }
  Object.assign(passwordForm, {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
}

// 头像上传成功
const handleAvatarSuccess = (response) => {
  profileForm.avatar = response.data.filePath
  ElMessage.success('头像上传成功')
  showAvatarDialog.value = false
}

// 主题变更
const handleThemeChange = (theme) => {
  // 实现主题切换逻辑
  ElMessage.info(`主题已切换为${theme === 'light' ? '浅色' : theme === 'dark' ? '深色' : '跟随系统'}`)
  localStorage.setItem('theme', theme)
}

// 语言变更
const handleLanguageChange = (language) => {
  // 实现语言切换逻辑
  ElMessage.info(`语言已切换为${language === 'zh-CN' ? '中文' : 'English'}`)
  localStorage.setItem('language', language)
}

// 自动保存变更
const handleAutoSaveChange = (enabled) => {
  // 实现自动保存逻辑
  ElMessage.info(`自动保存已${enabled ? '启用' : '禁用'}`)
  localStorage.setItem('autoSave', enabled)
}

// 导出数据
const exportData = () => {
  // 实现数据导出逻辑
  ElMessage.info('数据导出功能开发中')
}

// 查看日志
const viewLogs = () => {
  // 实现查看日志逻辑
  ElMessage.info('操作日志功能开发中')
}

// 显示帮助
const showHelp = () => {
  // 实现帮助中心逻辑
  ElMessage.info('帮助中心功能开发中')
}

// 初始化表单数据
const initProfileForm = () => {
  const userInfo = userStore.userInfo
  Object.assign(profileForm, {
    username: userInfo.username,
    realName: userInfo.realName,
    email: userInfo.email,
    phone: userInfo.phone,
    bio: userInfo.bio || '',
    avatar: userInfo.avatar
  })
}

// 初始化设置
const initSettings = () => {
  // 从localStorage读取设置
  settings.theme = localStorage.getItem('theme') || 'light'
  settings.language = localStorage.getItem('language') || 'zh-CN'
  settings.autoSave = localStorage.getItem('autoSave') !== 'false'
}

// 组件挂载时初始化
onMounted(() => {
  initProfileForm()
  initSettings()
})
</script>

<style lang="scss" scoped>
.profile-container {
  padding: $spacing-lg;
}

.page-header {
  margin-bottom: $spacing-xl;

  .page-title {
    font-size: $font-size-extra-large;
    font-weight: 600;
    color: $text-primary;
    margin: 0;
  }
}

.content-container {
  .profile-card {
    @include card;
    margin-bottom: $spacing-lg;

    .profile-header {
      text-align: center;

      .avatar-section {
        margin-bottom: $spacing-lg;

        .user-avatar {
          display: block;
          margin: 0 auto $spacing-md;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          font-size: 40px;
          font-weight: 600;
        }
      }

      .user-info {
        h3 {
          margin: $spacing-sm 0;
          color: $text-primary;
        }
      }
    }

    .profile-stats {
      margin-top: $spacing-xl;

      .stat-item {
        text-align: center;
        padding: $spacing-md 0;
        border-top: 1px solid $border-lighter;

        &:first-child {
          border-top: none;
        }

        .stat-value {
          font-size: $font-size-medium;
          font-weight: 600;
          color: $text-primary;
          margin-bottom: $spacing-xs;
        }

        .stat-label {
          font-size: $font-size-small;
          color: $text-secondary;
        }
      }
    }
  }

  .quick-actions-card {
    @include card;

    .action-list {
      .action-item {
        display: flex;
        align-items: center;
        padding: $spacing-md;
        margin-bottom: $spacing-sm;
        border-radius: $border-radius-base;
        cursor: pointer;
        transition: all 0.3s ease;

        &:hover {
          background-color: $bg-secondary;
          transform: translateX(4px);
        }

        .action-icon {
          font-size: 16px;
          color: $color-primary;
          margin-right: $spacing-md;
        }

        span {
          color: $text-primary;
          font-weight: 500;
        }
      }
    }
  }

  .info-card,
  .settings-card {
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
    }
  }

  .notification-settings {
    display: flex;
    flex-direction: column;
    gap: $spacing-md;
  }

  .avatar-upload {
    display: flex;
    align-items: center;
    gap: $spacing-xl;

    .current-avatar {
      flex-shrink: 0;
    }

    .upload-section {
      flex: 1;

      .upload-tip {
        margin-top: $spacing-sm;
        font-size: $font-size-small;
        color: $text-secondary;
        text-align: center;
      }
    }
  }
}
</style>