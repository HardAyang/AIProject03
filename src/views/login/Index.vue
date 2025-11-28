<template>
  <div class="login-container">
    <!-- 背景装饰 -->
    <div class="login-bg">
      <div class="bg-shape bg-shape-1"></div>
      <div class="bg-shape bg-shape-2"></div>
      <div class="bg-shape bg-shape-3"></div>
    </div>

    <!-- 登录表单 -->
    <div class="login-form-container">
      <div class="login-form">
        <!-- Logo和标题 -->
        <div class="login-header">
          <img src="@/assets/logo.png" alt="Logo" class="logo" />
          <h1 class="title">项目财务管理系统</h1>
          <p class="subtitle">Project Financial Management System</p>
        </div>

        <!-- 登录表单 -->
        <el-form
          ref="loginFormRef"
          :model="loginForm"
          :rules="loginRules"
          class="login-form-content"
          size="large"
        >
          <el-form-item prop="username">
            <el-input
              v-model="loginForm.username"
              placeholder="请输入用户名"
              prefix-icon="User"
              clearable
              @keyup.enter="handleLogin"
            />
          </el-form-item>

          <el-form-item prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              prefix-icon="Lock"
              show-password
              clearable
              @keyup.enter="handleLogin"
            />
          </el-form-item>

          <el-form-item>
            <el-button
              type="primary"
              class="login-btn"
              :loading="userStore.loginLoading"
              @click="handleLogin"
            >
              {{ userStore.loginLoading ? '登录中...' : '登录' }}
            </el-button>
          </el-form-item>
        </el-form>

        <!-- 演示账号信息 -->
        <div class="demo-accounts">
          <el-divider>
            <span class="demo-text">演示账号</span>
          </el-divider>
          <div class="account-list">
            <div class="account-item">
              <el-tag type="danger" size="small">管理员</el-tag>
              <span class="account-info">admin / admin123</span>
            </div>
            <div class="account-item">
              <el-tag type="warning" size="small">项目财务</el-tag>
              <span class="account-info">project_finance / finance123</span>
            </div>
            <div class="account-item">
              <el-tag type="success" size="small">总财务</el-tag>
              <span class="account-info">general_finance / finance123</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()

// 表单引用
const loginFormRef = ref()

// 登录表单数据
const loginForm = reactive({
  username: '',
  password: ''
})

// 表单验证规则
const loginRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 20, message: '用户名长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ]
}

// 处理登录
const handleLogin = async () => {
  try {
    // 表单验证
    const valid = await loginFormRef.value.validate()
    if (!valid) return

    // 调用登录接口
    const success = await userStore.login(loginForm)
    if (success) {
      // 登录成功，跳转到首页
      router.push('/dashboard')
    }
  } catch (error) {
    console.error('登录失败:', error)
  }
}

// 快速填充演示账号
const fillDemoAccount = (username, password) => {
  loginForm.username = username
  loginForm.password = password
}

// 如果已经登录，直接跳转到首页
if (userStore.isLoggedIn) {
  router.push('/dashboard')
}
</script>

<style lang="scss" scoped>
.login-container {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
}

.login-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;

  .bg-shape {
    position: absolute;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.1);
    animation: float 6s ease-in-out infinite;

    &.bg-shape-1 {
      width: 200px;
      height: 200px;
      top: 10%;
      left: 10%;
      animation-delay: 0s;
    }

    &.bg-shape-2 {
      width: 150px;
      height: 150px;
      top: 70%;
      right: 10%;
      animation-delay: 2s;
    }

    &.bg-shape-3 {
      width: 100px;
      height: 100px;
      bottom: 10%;
      left: 20%;
      animation-delay: 4s;
    }
  }
}

@keyframes float {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-20px);
  }
}

.login-form-container {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 400px;
  padding: 0 $spacing-xl;
}

.login-form {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: $border-radius-large;
  padding: $spacing-xxl;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);

  .login-header {
    text-align: center;
    margin-bottom: $spacing-xxl;

    .logo {
      width: 64px;
      height: 64px;
      margin-bottom: $spacing-lg;
    }

    .title {
      font-size: $font-size-extra-large + 8px;
      font-weight: 600;
      color: $text-primary;
      margin-bottom: $spacing-sm;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .subtitle {
      font-size: $font-size-small;
      color: $text-secondary;
      margin: 0;
    }
  }

  .login-form-content {
    .login-btn {
      width: 100%;
      height: 44px;
      font-size: $font-size-medium;
      font-weight: 500;
      border: none;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: $border-radius-base;
      transition: all 0.3s ease;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
      }

      &.is-loading {
        transform: none;
      }
    }

    .el-form-item {
      margin-bottom: $spacing-xl;

      :deep(.el-input__wrapper) {
        border-radius: $border-radius-base;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        border: 1px solid $border-light;
        transition: all 0.3s ease;

        &:hover {
          border-color: $color-primary;
        }

        &.is-focus {
          border-color: $color-primary;
          box-shadow: 0 0 0 2px rgba($color-primary, 0.2);
        }
      }
    }
  }

  .demo-accounts {
    margin-top: $spacing-xl;

    .demo-text {
      color: $text-secondary;
      font-size: $font-size-small;
    }

    .account-list {
      margin-top: $spacing-md;

      .account-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: $spacing-sm 0;
        color: $text-regular;
        font-size: $font-size-small;

        .account-info {
          font-family: 'Courier New', monospace;
          color: $text-secondary;
        }
      }
    }
  }
}

// 响应式设计
@media (max-width: 480px) {
  .login-form-container {
    padding: 0 $spacing-lg;
  }

  .login-form {
    padding: $spacing-xl;

    .login-header {
      .title {
        font-size: $font-size-extra-large;
      }
    }
  }
}
</style>