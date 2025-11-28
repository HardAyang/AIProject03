import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'

// 路由组件
const Login = () => import('@/views/login/Index.vue')
const Layout = () => import('@/layouts/Index.vue')
const Dashboard = () => import('@/views/dashboard/Index.vue')
const Projects = () => import('@/views/projects/Index.vue')
const ProjectDetail = () => import('@/views/projects/Detail.vue')
const Invoices = () => import('@/views/invoices/Index.vue')
const InvoiceDetail = () => import('@/views/invoices/Detail.vue')
const BankReceipts = () => import('@/views/bankReceipts/Index.vue')
const BankReceiptDetail = () => import('@/views/bankReceipts/Detail.vue')
const Todos = () => import('@/views/todos/Index.vue')
const Users = () => import('@/views/system/Users.vue')
const Departments = () => import('@/views/system/Departments.vue')
const EmailConfig = () => import('@/views/system/EmailConfig.vue')
const Profile = () => import('@/views/profile/Index.vue')

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: {
      title: '登录',
      requiresAuth: false
    }
  },
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    meta: {
      requiresAuth: true
    },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: Dashboard,
        meta: {
          title: '仪表板',
          icon: 'Odometer',
          roles: ['admin', 'project_finance', 'general_finance']
        }
      },
      {
        path: 'projects',
        name: 'Projects',
        component: Projects,
        meta: {
          title: '项目管理',
          icon: 'Files',
          roles: ['admin', 'project_finance', 'general_finance']
        }
      },
      {
        path: 'projects/:id',
        name: 'ProjectDetail',
        component: ProjectDetail,
        meta: {
          title: '项目详情',
          hidden: true,
          roles: ['admin', 'project_finance', 'general_finance']
        }
      },
      {
        path: 'invoices',
        name: 'Invoices',
        component: Invoices,
        meta: {
          title: '发票管理',
          icon: 'Document',
          roles: ['admin', 'project_finance', 'general_finance']
        }
      },
      {
        path: 'invoices/:id',
        name: 'InvoiceDetail',
        component: InvoiceDetail,
        meta: {
          title: '发票详情',
          hidden: true,
          roles: ['admin', 'project_finance', 'general_finance']
        }
      },
      {
        path: 'bank-receipts',
        name: 'BankReceipts',
        component: BankReceipts,
        meta: {
          title: '银行回单',
          icon: 'CreditCard',
          roles: ['admin', 'project_finance', 'general_finance']
        }
      },
      {
        path: 'bank-receipts/:id',
        name: 'BankReceiptDetail',
        component: BankReceiptDetail,
        meta: {
          title: '回单详情',
          hidden: true,
          roles: ['admin', 'project_finance', 'general_finance']
        }
      },
      {
        path: 'todos',
        name: 'Todos',
        component: Todos,
        meta: {
          title: '待办事项',
          icon: 'Bell',
          roles: ['admin', 'project_finance', 'general_finance']
        }
      }
    ]
  },
  {
    path: '/system',
    component: Layout,
    redirect: '/system/users',
    meta: {
      requiresAuth: true,
      roles: ['admin']
    },
    children: [
      {
        path: 'users',
        name: 'Users',
        component: Users,
        meta: {
          title: '用户管理',
          icon: 'User',
          roles: ['admin']
        }
      },
      {
        path: 'departments',
        name: 'Departments',
        component: Departments,
        meta: {
          title: '部门管理',
          icon: 'OfficeBuilding',
          roles: ['admin']
        }
      },
      {
        path: 'email-config',
        name: 'EmailConfig',
        component: EmailConfig,
        meta: {
          title: '邮箱配置',
          icon: 'Message',
          roles: ['admin']
        }
      }
    ]
  },
  {
    path: '/profile',
    component: Layout,
    meta: {
      requiresAuth: true
    },
    children: [
      {
        path: '',
        name: 'Profile',
        component: Profile,
        meta: {
          title: '个人中心',
          hidden: true,
          roles: ['admin', 'project_finance', 'general_finance']
        }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

// 防止重复导航的标志
let isNavigating = false

// 路由守卫
router.beforeEach(async (to, from, next) => {
  // 防止重复导航
  if (isNavigating) {
    next(false)
    return
  }

  isNavigating = true

  try {
    const userStore = useUserStore()

    // 设置页面标题
    document.title = to.meta.title ? `${to.meta.title} - 项目财务管理系统` : '项目财务管理系统'

    // 已登录用户访问登录页面，重定向到首页
    if (to.path === '/login' && userStore.token) {
      next('/dashboard')
      return
    }

    // 检查是否需要登录
    if (to.meta.requiresAuth) {
      if (!userStore.token) {
        ElMessage.warning('请先登录')
        next('/login')
        return
      }

      // 确保用户信息已加载
      if (!userStore.userInfo || !userStore.userInfo.id) {
        try {
          await userStore.getUserInfo()
        } catch (error) {
          console.error('获取用户信息失败:', error)
          ElMessage.warning('获取用户信息失败，请重新登录')
          next('/login')
          return
        }
      }

      // 检查角色权限 - 只有当userInfo存在时才检查
      if (to.meta.roles && userStore.userInfo && !to.meta.roles.includes(userStore.userInfo.role)) {
        ElMessage.error('权限不足')
        next('/dashboard')
        return
      }
    }

    next()
  } finally {
    // 延迟重置导航标志，确保路由切换完成
    setTimeout(() => {
      isNavigating = false
    }, 100)
  }
})

export default router