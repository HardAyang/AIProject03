<template>
  <div class="todos-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">待办事项</h1>
      <div class="page-actions">
        <el-button @click="refreshData">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <!-- 统计信息 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon" style="color: #e6a23c;">
          <el-icon size="32"><Clock /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ todosStore.statistics.pending }}</div>
          <div class="stat-label">待处理</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon" style="color: #409eff;">
          <el-icon size="32"><Money /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ todosStore.statistics.toPay }}</div>
          <div class="stat-label">代付</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon" style="color: #67c23a;">
          <el-icon size="32"><Check /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ todosStore.statistics.total }}</div>
          <div class="stat-label">总计</div>
        </div>
      </div>
    </div>

    <!-- 待办事项列表 -->
    <div class="tabs-container">
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <!-- 待处理 -->
        <el-tab-pane label="待处理" name="pending">
          <div class="todo-list">
            <div
              v-for="todo in pendingTodos"
              :key="todo.id"
              class="todo-item"
            >
              <div class="todo-content">
                <div class="todo-header">
                  <span class="todo-invoice">{{ todo.invoice?.invoiceNo }}</span>
                  <el-tag type="warning" size="small">待处理</el-tag>
                </div>
                <div class="todo-info">
                  <p><strong>购买方:</strong> {{ todo.invoice?.buyerName }}</p>
                  <p><strong>金额:</strong> ¥{{ formatMoney(todo.invoice?.totalAmount) }}</p>
                  <p><strong>创建时间:</strong> {{ formatDate(todo.createdAt) }}</p>
                </div>
                <div class="todo-actions">
                  <el-button size="small" @click="assignProject(todo)">分配项目</el-button>
                  <el-button type="primary" size="small" @click="updateStatus(todo, 'to_pay')">
                    标记为代付
                  </el-button>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- 代付 -->
        <el-tab-pane label="代付" name="toPay">
          <div class="todo-list">
            <div
              v-for="todo in toPayTodos"
              :key="todo.id"
              class="todo-item"
            >
              <div class="todo-content">
                <div class="todo-header">
                  <span class="todo-invoice">{{ todo.invoice?.invoiceNo }}</span>
                  <el-tag type="primary" size="small">代付</el-tag>
                </div>
                <div class="todo-info">
                  <p><strong>项目:</strong> {{ todo.invoice?.projectCode || '未分配' }}</p>
                  <p><strong>购买方:</strong> {{ todo.invoice?.buyerName }}</p>
                  <p><strong>金额:</strong> ¥{{ formatMoney(todo.invoice?.totalAmount) }}</p>
                </div>
                <div class="todo-actions">
                  <el-button type="success" size="small" @click="updateStatus(todo, 'paid')">
                    标记为已付
                  </el-button>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- 已付 -->
        <el-tab-pane label="已付" name="paid">
          <div class="todo-list">
            <div
              v-for="todo in paidTodos"
              :key="todo.id"
              class="todo-item completed"
            >
              <div class="todo-content">
                <div class="todo-header">
                  <span class="todo-invoice">{{ todo.invoice?.invoiceNo }}</span>
                  <el-tag type="success" size="small">已付</el-tag>
                </div>
                <div class="todo-info">
                  <p><strong>项目:</strong> {{ todo.invoice?.projectCode || '未分配' }}</p>
                  <p><strong>购买方:</strong> {{ todo.invoice?.buyerName }}</p>
                  <p><strong>金额:</strong> ¥{{ formatMoney(todo.invoice?.totalAmount) }}</p>
                  <p><strong>处理时间:</strong> {{ formatDate(todo.processedTime) }}</p>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 批量操作 -->
    <div class="batch-actions">
      <el-button @click="batchAssignProject">批量分配项目</el-button>
      <el-button type="primary" @click="batchUpdateStatus('to_pay')">批量标记代付</el-button>
      <el-button type="success" @click="batchUpdateStatus('paid')">批量标记已付</el-button>
    </div>

    <!-- 分配项目对话框 -->
    <el-dialog
      v-model="showAssignDialog"
      title="分配项目"
      width="500px"
    >
      <el-form :model="assignForm" label-width="80px">
        <el-form-item label="项目">
          <el-select v-model="assignForm.projectId" placeholder="请选择项目" style="width: 100%">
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
        <el-button @click="showAssignDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmAssign">确认分配</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useTodosStore } from '@/stores/todos'
import { useProjectsStore } from '@/stores/projects'
import { formatMoney, formatDate } from '@/utils'

const todosStore = useTodosStore()
const projectsStore = useProjectsStore()

// 响应式数据
const activeTab = ref('pending')
const showAssignDialog = ref(false)

const assignForm = reactive({
  projectId: null
})

const selectedTodos = ref([])

// 计算属性
const pendingTodos = computed(() => todosStore.pendingTodos)
const toPayTodos = computed(() => todosStore.toPayTodos)
const paidTodos = computed(() => todosStore.paidTodos)


// 刷新数据
const refreshData = async () => {
  await todosStore.getTodos()
}

// 标签页变化
const handleTabChange = (tabName) => {
  activeTab.value = tabName
}

// 更新状态
const updateStatus = async (todo, status) => {
  try {
    await todosStore.updateTodoStatus(todo.id, { status })
    ElMessage.success('状态更新成功')
  } catch (error) {
    console.error('更新状态失败:', error)
  }
}

// 分配项目
const assignProject = (todo) => {
  selectedTodos.value = [todo]
  assignForm.projectId = null
  showAssignDialog.value = true
}

// 确认分配
const confirmAssign = async () => {
  if (!assignForm.projectId) {
    ElMessage.warning('请选择项目')
    return
  }

  try {
    const todoIds = selectedTodos.value.map(todo => todo.id)
    await todosStore.batchAssignProject(todoIds, assignForm.projectId)
    showAssignDialog.value = false
    selectedTodos.value = []
  } catch (error) {
    console.error('分配项目失败:', error)
  }
}

// 批量分配项目
const batchAssignProject = () => {
  const todos = activeTab.value === 'pending' ? pendingTodos.value : toPayTodos.value
  if (todos.length === 0) {
    ElMessage.warning('没有可分配的待办事项')
    return
  }
  selectedTodos.value = todos
  assignForm.projectId = null
  showAssignDialog.value = true
}

// 批量更新状态
const batchUpdateStatus = async (status) => {
  let todos = []
  if (status === 'to_pay') {
    todos = pendingTodos.value
  } else if (status === 'paid') {
    todos = toPayTodos.value
  }

  if (todos.length === 0) {
    ElMessage.warning('没有可操作的待办事项')
    return
  }

  try {
    const todoIds = todos.map(todo => todo.id)
    await todosStore.batchUpdateStatus(todoIds, status)
    ElMessage.success('批量操作成功')
  } catch (error) {
    console.error('批量操作失败:', error)
  }
}

// 组件挂载时加载数据
onMounted(async () => {
  await Promise.all([
    todosStore.getTodos(),
    projectsStore.getProjects()
  ])
})
</script>

<style lang="scss" scoped>
.todos-container {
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
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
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
    width: 48px;
    height: 48px;
    border-radius: $border-radius-base;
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

.tabs-container {
  @include card;
  padding: $spacing-lg;
  margin-bottom: $spacing-xl;

  .todo-list {
    margin-top: $spacing-lg;
  }

  .todo-item {
    border: 1px solid $border-lighter;
    border-radius: $border-radius-base;
    margin-bottom: $spacing-md;
    transition: all 0.3s ease;

    &:hover {
      border-color: $color-primary;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    &.completed {
      opacity: 0.7;
      background-color: $bg-secondary;
    }

    .todo-content {
      padding: $spacing-lg;

      .todo-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: $spacing-md;

        .todo-invoice {
          font-weight: 600;
          color: $text-primary;
          font-size: $font-size-medium;
        }
      }

      .todo-info {
        margin-bottom: $spacing-md;

        p {
          margin: $spacing-xs 0;
          color: $text-regular;
          font-size: $font-size-small;

          strong {
            color: $text-primary;
            min-width: 80px;
            display: inline-block;
          }
        }
      }

      .todo-actions {
        display: flex;
        gap: $spacing-sm;
      }
    }
  }
}

.batch-actions {
  display: flex;
  gap: $spacing-md;
  justify-content: center;
}
</style>