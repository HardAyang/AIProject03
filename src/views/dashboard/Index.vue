<template>
  <div class="dashboard-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">仪表板</h1>
      <div class="page-actions">
        <el-button type="primary" @click="refreshData">
          <el-icon><Refresh /></el-icon>
          刷新数据
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon" style="color: #409eff;">
          <el-icon size="32"><Files /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.totalProjects }}</div>
          <div class="stat-label">总项目数</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon" style="color: #67c23a;">
          <el-icon size="32"><Money /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">¥{{ formatMoney(stats.totalAmount) }}</div>
          <div class="stat-label">总回款金额</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon" style="color: #e6a23c;">
          <el-icon size="32"><Document /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.totalInvoices }}</div>
          <div class="stat-label">总发票数</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon" style="color: #f56c6c;">
          <el-icon size="32"><Bell /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.pendingTodos }}</div>
          <div class="stat-label">待办事项</div>
        </div>
      </div>
    </div>

    <!-- 图表区域 -->
    <div class="charts-grid">
      <!-- 回款趋势图 -->
      <div class="chart-card">
        <div class="chart-header">
          <h3>回款趋势</h3>
          <el-radio-group v-model="paymentPeriod" size="small">
            <el-radio-button label="week">本周</el-radio-button>
            <el-radio-button label="month">本月</el-radio-button>
            <el-radio-button label="year">本年</el-radio-button>
          </el-radio-group>
        </div>
        <div class="chart-content">
          <v-chart class="chart" :option="paymentChartOption" />
        </div>
      </div>

      <!-- 发票状态分布 -->
      <div class="chart-card">
        <div class="chart-header">
          <h3>发票状态分布</h3>
        </div>
        <div class="chart-content">
          <v-chart class="chart" :option="invoiceStatusChartOption" />
        </div>
      </div>
    </div>

    <!-- 数据表格 -->
    <div class="tables-grid">
      <!-- 最近项目 -->
      <div class="table-card">
        <div class="table-header">
          <h3>最近项目</h3>
          <el-button type="text" @click="$router.push('/projects')">
            查看全部
            <el-icon><ArrowRight /></el-icon>
          </el-button>
        </div>
        <div class="table-content">
          <el-table :data="recentProjects" stripe>
            <el-table-column prop="projectCode" label="项目编码" width="120" />
            <el-table-column prop="projectName" label="项目名称" show-overflow-tooltip />
            <el-table-column prop="clientName" label="客户名称" width="150" />
            <el-table-column prop="totalPayment" label="回款金额" width="120">
              <template #default="{ row }">
                ¥{{ formatMoney(row.totalPayment) }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getProjectStatusType(row.status)">
                  {{ getProjectStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <!-- 待办事项 -->
      <div class="table-card">
        <div class="table-header">
          <h3>待办事项</h3>
          <el-button type="text" @click="$router.push('/todos')">
            查看全部
            <el-icon><ArrowRight /></el-icon>
          </el-button>
        </div>
        <div class="table-content">
          <el-table :data="recentTodos" stripe>
            <el-table-column prop="invoice.invoiceNo" label="发票号码" width="120" />
            <el-table-column prop="invoice.buyerName" label="购买方" show-overflow-tooltip />
            <el-table-column prop="invoice.totalAmount" label="金额" width="120">
              <template #default="{ row }">
                ¥{{ formatMoney(row.invoice.totalAmount) }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getTodoStatusType(row.status)">
                  {{ getTodoStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart, PieChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
} from 'echarts/components'
import VChart from 'vue-echarts'
import { useProjectsStore } from '@/stores/projects'
import { useInvoicesStore } from '@/stores/invoices'
import { useTodosStore } from '@/stores/todos'
import { formatMoney, formatDate } from '@/utils'

// 注册 ECharts 组件
use([
  CanvasRenderer,
  LineChart,
  PieChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
])

// Store
const projectsStore = useProjectsStore()
const invoicesStore = useInvoicesStore()
const todosStore = useTodosStore()

// 响应式数据
const paymentPeriod = ref('month')

// 统计数据
const stats = reactive({
  totalProjects: 0,
  totalAmount: 0,
  totalInvoices: 0,
  pendingTodos: 0
})

// 最近项目
const recentProjects = ref([])

// 最近待办事项
const recentTodos = ref([])

// 回款趋势图配置
const paymentChartOption = computed(() => ({
  tooltip: {
    trigger: 'axis',
    formatter: '{b}<br/>回款金额: ¥{c}'
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: getPaymentDates()
  },
  yAxis: {
    type: 'value',
    axisLabel: {
      formatter: '¥{value}'
    }
  },
  series: [
    {
      name: '回款金额',
      type: 'line',
      data: getPaymentData(),
      smooth: true,
      areaStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
          ]
        }
      },
      itemStyle: {
        color: '#409eff'
      }
    }
  ]
}))

// 发票状态分布图配置
const invoiceStatusChartOption = computed(() => ({
  tooltip: {
    trigger: 'item',
    formatter: '{a}<br/>{b}: {c} ({d}%)'
  },
  series: [
    {
      name: '发票状态',
      type: 'pie',
      radius: ['40%', '70%'],
      data: [
        { value: 30, name: '待处理', itemStyle: { color: '#e6a23c' } },
        { value: 45, name: '代付', itemStyle: { color: '#409eff' } },
        { value: 25, name: '已付', itemStyle: { color: '#67c23a' } }
      ],
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }
  ]
}))

// 获取回款趋势数据
const getPaymentDates = () => {
  const dates = []

  // 这里需要导入 dayjs 或者使用其他日期处理方法
  // 暂时简化处理，实际使用时需要确保日期处理正常
  const now = new Date()

  if (paymentPeriod.value === 'week') {
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now)
      date.setDate(date.getDate() - i)
      dates.push(`${date.getMonth() + 1}-${date.getDate()}`)
    }
  } else if (paymentPeriod.value === 'month') {
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now)
      date.setDate(date.getDate() - i)
      dates.push(`${date.getMonth() + 1}-${date.getDate()}`)
    }
  } else {
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now)
      date.setMonth(date.getMonth() - i)
      dates.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`)
    }
  }

  return dates
}

const getPaymentData = () => {
  // 模拟数据
  const data = []
  for (let i = 0; i < 7; i++) {
    data.push(Math.floor(Math.random() * 50000) + 10000)
  }
  return data
}


// 获取项目状态类型
const getProjectStatusType = (status) => {
  const types = {
    ongoing: 'success',
    completed: 'info',
    paused: 'warning',
    cancelled: 'danger'
  }
  return types[status] || 'info'
}

// 获取项目状态文本
const getProjectStatusText = (status) => {
  const texts = {
    ongoing: '进行中',
    completed: '已完成',
    paused: '已暂停',
    cancelled: '已取消'
  }
  return texts[status] || '未知'
}

// 获取待办状态类型
const getTodoStatusType = (status) => {
  const types = {
    pending: 'warning',
    to_pay: 'primary',
    paid: 'success'
  }
  return types[status] || 'info'
}

// 获取待办状态文本
const getTodoStatusText = (status) => {
  const texts = {
    pending: '待处理',
    to_pay: '代付',
    paid: '已付'
  }
  return texts[status] || '未知'
}

// 刷新数据
const refreshData = async () => {
  await loadDashboardData()
}

// 加载仪表板数据
const loadDashboardData = async () => {
  try {
    // 获取统计数据
    await Promise.all([
      projectsStore.getProjects(),
      invoicesStore.getInvoices(),
      todosStore.getTodos()
    ])

    // 计算统计
    stats.totalProjects = projectsStore.projects.length
    stats.totalAmount = projectsStore.projects.reduce(
      (sum, project) => sum + (project.totalPayment || 0),
      0
    )
    stats.totalInvoices = invoicesStore.invoices.length
    stats.pendingTodos = todosStore.statistics.pending + todosStore.statistics.toPay

    // 获取最近项目
    recentProjects.value = projectsStore.projects.slice(0, 5)

    // 获取最近待办事项
    recentTodos.value = todosStore.todos.slice(0, 5)
  } catch (error) {
    console.error('加载仪表板数据失败:', error)
  }
}

// 组件挂载时加载数据
onMounted(() => {
  loadDashboardData()
})
</script>

<style lang="scss" scoped>
.dashboard-container {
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

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: $spacing-lg;
  margin-bottom: $spacing-xl;
}

.stat-card {
  @include card;
  display: flex;
  align-items: center;
  padding: $spacing-lg;

  .stat-icon {
    margin-right: $spacing-lg;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 64px;
    height: 64px;
    border-radius: $border-radius-large;
    background-color: rgba(64, 158, 255, 0.1);
  }

  .stat-content {
    flex: 1;

    .stat-value {
      font-size: $font-size-extra-large;
      font-weight: 600;
      color: $text-primary;
      margin-bottom: $spacing-xs;
    }

    .stat-label {
      color: $text-secondary;
      font-size: $font-size-small;
    }
  }
}

.charts-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: $spacing-lg;
  margin-bottom: $spacing-xl;

  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
  }
}

.chart-card {
  @include card;

  .chart-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: $spacing-lg;

    h3 {
      font-size: $font-size-medium;
      font-weight: 600;
      color: $text-primary;
      margin: 0;
    }
  }

  .chart-content {
    .chart {
      height: 300px;
    }
  }
}

.tables-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: $spacing-lg;

  @media (max-width: 1100px) {
    grid-template-columns: 1fr;
  }
}

.table-card {
  @include card;

  .table-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: $spacing-lg;

    h3 {
      font-size: $font-size-medium;
      font-weight: 600;
      color: $text-primary;
      margin: 0;
    }
  }

  .table-content {
    :deep(.el-table) {
      font-size: $font-size-small;

      .el-table__header {
        th {
          background-color: $bg-tertiary;
          font-weight: 600;
        }
      }
    }
  }
}
</style>