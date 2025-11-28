<template>
  <el-container class="layout-container">
    <!-- 侧边栏 -->
    <el-aside :width="isCollapse ? '64px' : '200px'" class="sidebar">
      <!-- Logo区域 -->
      <div class="logo-container">
        <img src="@/assets/logo.png" alt="Logo" class="logo" />
        <span v-show="!isCollapse" class="logo-text">财务管理系统</span>
      </div>

      <!-- 菜单 -->
      <el-menu
        :default-active="$route.path"
        :collapse="isCollapse"
        :unique-opened="true"
        class="sidebar-menu"
        router
      >
        <!-- 仪表板 -->
        <el-menu-item
          v-if="hasMenuPermission('Dashboard')"
          index="/dashboard"
        >
          <el-icon><Odometer /></el-icon>
          <template #title>仪表板</template>
        </el-menu-item>

        <!-- 项目管理 -->
        <el-menu-item
          v-if="hasMenuPermission('Projects')"
          index="/projects"
        >
          <el-icon><Files /></el-icon>
          <template #title>项目管理</template>
        </el-menu-item>

        <!-- 发票管理 -->
        <el-menu-item
          v-if="hasMenuPermission('Invoices')"
          index="/invoices"
        >
          <el-icon><Document /></el-icon>
          <template #title>发票管理</template>
        </el-menu-item>

        <!-- 银行回单 -->
        <el-menu-item
          v-if="hasMenuPermission('BankReceipts')"
          index="/bank-receipts"
        >
          <el-icon><CreditCard /></el-icon>
          <template #title>银行回单</template>
        </el-menu-item>

        <!-- 待办事项 -->
        <el-menu-item
          v-if="hasMenuPermission('Todos')"
          index="/todos"
        >
          <el-icon><Bell /></el-icon>
          <template #title>
            <div class="menu-title-container">
              <span>待办事项</span>
              <el-badge
                v-if="todosCount > 0"
                :value="todosCount"
                class="menu-badge"
              />
            </div>
          </template>
        </el-menu-item>

        <!-- 系统管理 (仅管理员) -->
        <el-sub-menu
          v-if="userStore.isAdmin"
          index="system"
        >
          <template #title>
            <el-icon><Setting /></el-icon>
            <span>系统管理</span>
          </template>
          <el-menu-item index="/system/users">用户管理</el-menu-item>
          <el-menu-item index="/system/departments">部门管理</el-menu-item>
          <el-menu-item index="/system/email-config">邮箱配置</el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-aside>

    <!-- 主体区域 -->
    <el-container>
      <!-- 头部 -->
      <el-header class="header">
        <div class="header-left">
          <!-- 折叠按钮 -->
          <el-button
            type="text"
            class="collapse-btn"
            @click="toggleSidebar"
          >
            <el-icon :size="20">
              <Fold v-if="!isCollapse" />
              <Expand v-else />
            </el-icon>
          </el-button>

          <!-- 面包屑 -->
          <el-breadcrumb separator="/">
            <el-breadcrumb-item
              v-for="item in breadcrumbList"
              :key="item.path"
              :to="item.path === $route.path ? '' : item.path"
            >
              {{ item.title }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <div class="header-right">
          <!-- 用户信息 -->
          <el-dropdown @command="handleUserCommand">
            <div class="user-info">
              <el-avatar :size="32" :src="userStore.userInfo.avatar">
                {{ userStore.userInfo.realName?.charAt(0) }}
              </el-avatar>
              <span class="username">{{ userStore.userInfo.realName }}</span>
              <el-icon class="el-icon--right"><arrow-down /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">
                  <el-icon><User /></el-icon>
                  个人中心
                </el-dropdown-item>
                <el-dropdown-item command="logout" divided>
                  <el-icon><SwitchButton /></el-icon>
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 主内容区 -->
      <el-main class="main-content">
        <router-view v-slot="{ Component, route }">
          <transition name="fade" mode="out-in">
            <component :is="Component" :key="route.path" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useTodosStore } from '@/stores/todos'
import { ElMessageBox } from 'element-plus'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const todosStore = useTodosStore()

// 侧边栏折叠状态
const isCollapse = ref(false)

// 待办事项数量
const todosCount = computed(() => todosStore.statistics.pending + todosStore.statistics.toPay)

// 面包屑导航
const breadcrumbList = computed(() => {
  const matched = route.matched.filter(item => item.meta && item.meta.title)
  return [
    { path: '/dashboard', title: '首页' },
    ...matched.map(item => ({
      path: item.path,
      title: item.meta.title
    }))
  ]
})

// 菜单权限检查
const hasMenuPermission = (menuName) => {
  const menuPermissions = {
    Dashboard: ['admin', 'project_finance', 'general_finance'],
    Projects: ['admin', 'project_finance', 'general_finance'],
    Invoices: ['admin', 'project_finance', 'general_finance'],
    BankReceipts: ['admin', 'project_finance', 'general_finance'],
    Todos: ['admin', 'project_finance', 'general_finance'],
    Users: ['admin'],
    Departments: ['admin'],
    EmailConfig: ['admin']
  }

  const requiredRoles = menuPermissions[menuName]
  return requiredRoles ? requiredRoles.includes(userStore.userInfo.role) : false
}

// 切换侧边栏
const toggleSidebar = () => {
  isCollapse.value = !isCollapse.value
}

// 用户操作
const handleUserCommand = async (command) => {
  switch (command) {
    case 'profile':
      router.push('/profile')
      break
    case 'logout':
      try {
        await ElMessageBox.confirm(
          '确定要退出登录吗？',
          '提示',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }
        )
        userStore.logout()
        router.push('/login')
      } catch {
        // 用户取消
      }
      break
  }
}

// 监听路由变化，自动展开对应菜单
watch(
  () => route.path,
  () => {
    // 移动端自动收起侧边栏
    if (window.innerWidth <= 768) {
      isCollapse.value = true
    }
  }
)
</script>

<style lang="scss" scoped>
.layout-container {
  height: 100vh;
}

.sidebar {
  background-color: $bg-primary;
  border-right: 1px solid $border-lighter;
  transition: width 0.3s ease;
  overflow: hidden;

  .logo-container {
    height: $header-height;
    display: flex;
    align-items: center;
    padding: 0 $spacing-lg;
    border-bottom: 1px solid $border-lighter;

    .logo {
      width: 32px;
      height: 32px;
    }

    .logo-text {
      margin-left: $spacing-md;
      font-size: $font-size-large;
      font-weight: 600;
      color: $color-primary;
      white-space: nowrap;
    }
  }

  .sidebar-menu {
    border-right: none;
    height: calc(100vh - #{$header-height});
    overflow-y: auto;

    .el-menu-item {
    position: relative;

    .menu-title-container {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;

      .menu-badge {
        display: inline-flex;
        margin-left: 8px;

        :deep(.el-badge__content) {
          background-color: #f56c6c;
          border: none;
          font-size: 10px;
          height: 16px;
          line-height: 12px;
          padding: 0 4px;
          min-width: 16px;
          transform: scale(0.9);
        }
      }
    }

    // 折叠状态下的处理
    &.el-menu--collapse {
      .menu-title-container {
        justify-content: center;

        span {
          display: none;
        }

        .menu-badge {
          position: absolute;
          top: 5px;
          right: 5px;
          margin-left: 0;

          :deep(.el-badge__content) {
            transform: scale(0.8);
            border: none;
          }
        }
      }
    }
  }
  }
}

.header {
  background-color: $bg-primary;
  border-bottom: 1px solid $border-lighter;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 $spacing-lg;

  .header-left {
    display: flex;
    align-items: center;
    gap: $spacing-lg;

    .collapse-btn {
      padding: $spacing-sm;
      color: $text-regular;

      &:hover {
        color: $color-primary;
      }
    }
  }

  .header-right {
    .user-info {
      display: flex;
      align-items: center;
      gap: $spacing-sm;
      padding: $spacing-sm $spacing-md;
      border-radius: $border-radius-base;
      cursor: pointer;
      transition: background-color 0.3s ease;

      &:hover {
        background-color: $bg-secondary;
      }

      .username {
        color: $text-primary;
        font-weight: 500;
      }
    }
  }
}

.main-content {
  background-color: $bg-secondary;
  padding: 0;
  overflow-y: auto;
}
</style>