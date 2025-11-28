<template>
  <div class="departments-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">部门管理</h1>
      <div class="page-actions">
        <el-button type="primary" @click="showCreateDialog = true">
          <el-icon><Plus /></el-icon>
          新建部门
        </el-button>
      </div>
    </div>

    <!-- 部门列表 -->
    <div class="table-container">
      <el-table
        v-loading="systemStore.loading"
        :data="systemStore.departmentTree"
        row-key="id"
        stripe
      >
        <el-table-column prop="name" label="部门名称" min-width="200" show-overflow-tooltip>
          <template #default="{ row }">
            <div class="department-name">
              <el-icon class="dept-icon"><OfficeBuilding /></el-icon>
              <span>{{ row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="code" label="部门编码" width="120" />
        <el-table-column prop="leaderName" label="负责人" width="140" />
        <el-table-column prop="phone" label="联系电话" width="140" />
        <el-table-column prop="userCount" label="人员数量" width="100" align="center">
          <template #default="{ row }">
            <span class="user-count">{{ getUserCount(row) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.createdAt, 'YYYY-MM-DD HH:mm:ss') }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right" align="center">
          <template #default="{ row }">
            <div class="table-actions">
              <el-button type="text" size="small" @click="editDepartment(row)">
                编辑
              </el-button>
              <el-button type="text" size="small" @click="viewUsers(row)">
                查看人员
              </el-button>
              <el-button type="text" size="small" class="delete-btn" @click="deleteDepartment(row)">
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 创建/编辑部门对话框 -->
    <el-dialog
      v-model="showCreateDialog"
      :title="dialogTitle"
      width="600px"
      @close="resetForm"
    >
      <el-form
        ref="deptFormRef"
        :model="deptForm"
        :rules="deptRules"
        label-width="100px"
      >
        <el-form-item label="部门名称" prop="name">
          <el-input v-model="deptForm.name" placeholder="请输入部门名称" />
        </el-form-item>
        <el-form-item label="部门编码" prop="code">
          <el-input v-model="deptForm.code" placeholder="请输入部门编码" />
        </el-form-item>
        <el-form-item label="负责人" prop="leaderId">
          <el-select v-model="deptForm.leaderId" placeholder="请选择负责人" style="width: 100%" clearable filterable>
            <el-option
              v-for="user in userOptions"
              :key="user.value"
              :label="user.label"
              :value="user.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="deptForm.phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="部门描述" prop="description">
          <el-input
            v-model="deptForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入部门描述"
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

    <!-- 部门人员对话框 -->
    <el-dialog
      v-model="showUsersDialog"
      title="部门人员"
      width="800px"
    >
      <div class="dept-users-header">
        <h4>{{ currentDepartment?.name }} - 人员列表</h4>
        <el-button type="primary" size="small" @click="assignUser">
          <el-icon><Plus /></el-icon>
          分配人员
        </el-button>
      </div>

      <el-table :data="departmentUsers" stripe>
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="realName" label="姓名" width="100" />
        <el-table-column prop="email" label="邮箱" min-width="180" show-overflow-tooltip />
        <el-table-column prop="phone" label="电话" width="130" />
        <el-table-column prop="role" label="角色" width="100">
          <template #default="{ row }">
            <el-tag :type="getRoleType(row.role)" size="small">
              {{ getRoleText(row.role) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'danger'" size="small">
              {{ row.status === 'active' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="text" size="small" @click="removeUser(row)">
              移除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useSystemStore } from '@/stores/system'
import { formatDate } from '@/utils'

const router = useRouter()
const systemStore = useSystemStore()

// 响应式数据
const showCreateDialog = ref(false)
const showUsersDialog = ref(false)
const isEdit = ref(false)
const submitting = ref(false)

const currentDepartment = ref(null)
const departmentUsers = ref([])

const deptFormRef = ref()

const deptForm = reactive({
  parentId: null,
  name: '',
  code: '',
  leaderId: null,
  phone: '',
  description: ''
})

// 表单验证规则
const deptRules = {
  name: [{ required: true, message: '请输入部门名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入部门编码', trigger: 'blur' }]
}

// 计算属性
const dialogTitle = computed(() => {
  return isEdit.value ? '编辑部门' : '新建部门'
})


const userOptions = computed(() => {
  return systemStore.users.map(user => ({
    value: user.id,
    label: `${user.realName} (${user.username})`
  }))
})

// 获取部门人员数量
const getUserCount = (department) => {
  // 只计算该部门的人员数量
  return systemStore.users.filter(user => user.departmentId === department.id).length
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


// 编辑部门
const editDepartment = (dept) => {
  isEdit.value = true
  Object.assign(deptForm, {
    parentId: dept.parentId,
    name: dept.name,
    code: dept.code,
    leaderId: dept.leaderId,
    phone: dept.phone,
    description: dept.description
  })
  showCreateDialog.value = true
}

// 删除部门
const deleteDepartment = async (dept) => {
  try {
    // 检查是否有子部门
    const hasChildren = systemStore.departments.some(d => d.parentId === dept.id)
    if (hasChildren) {
      ElMessage.error('该部门下有子部门，无法删除')
      return
    }

    // 检查是否有用户
    const hasUsers = systemStore.users.some(u => u.departmentId === dept.id)
    if (hasUsers) {
      ElMessage.error('该部门下有用户，无法删除')
      return
    }

    await ElMessageBox.confirm(
      `确定要删除部门"${dept.name}"吗？`,
      '提示',
      { type: 'warning' }
    )

    await systemStore.deleteDepartment(dept.id)
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除部门失败:', error)
    }
  }
}

// 查看部门人员
const viewUsers = async (dept) => {
  currentDepartment.value = dept
  departmentUsers.value = systemStore.users.filter(user => user.departmentId === dept.id)
  showUsersDialog.value = true
}

// 分配人员
const assignUser = () => {
  // 这里可以实现人员分配功能
  ElMessage.info('人员分配功能开发中')
}

// 移除人员
const removeUser = async (user) => {
  try {
    await ElMessageBox.confirm(
      `确定要将用户"${user.realName}"从部门中移除吗？`,
      '提示',
      { type: 'warning' }
    )
    // 调用移除API
    ElMessage.success('移除成功')
    await viewUsers(currentDepartment.value)
  } catch (error) {
    if (error !== 'cancel') {
      console.error('移除用户失败:', error)
    }
  }
}

// 处理表单提交
const handleSubmit = async () => {
  if (!deptFormRef.value) return

  try {
    await deptFormRef.value.validate()
    submitting.value = true

    if (isEdit.value) {
      await systemStore.updateDepartment(currentDepartment.value.id, deptForm)
    } else {
      await systemStore.createDepartment(deptForm)
    }

    showCreateDialog.value = false
    // 重置表单
    resetForm()
  } catch (error) {
    console.error('保存部门失败:', error)
  } finally {
    submitting.value = false
  }
}

// 重置表单
const resetForm = () => {
  if (deptFormRef.value) {
    deptFormRef.value.resetFields()
  }
  Object.assign(deptForm, {
    parentId: null,
    name: '',
    code: '',
    leaderId: null,
    phone: '',
    description: ''
  })
  isEdit.value = false
  currentDepartment.value = null
}

// 组件挂载时加载数据
onMounted(async () => {
  await Promise.all([
    systemStore.getDepartments(),
    systemStore.getUsers()
  ])
})
</script>

<style lang="scss" scoped>
.departments-container {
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

  .department-name {
    display: flex;
    align-items: center;
    gap: $spacing-sm;

    .dept-icon {
      color: $color-primary;
    }
  }

  .user-count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 24px;
    height: 24px;
    padding: 0 6px;
    font-size: $font-size-small;
    font-weight: 500;
    color: $color-primary;
    background-color: rgba($color-primary, 0.1);
    border-radius: $border-radius-small;
    border: 1px solid rgba($color-primary, 0.2);
  }

  .user-badge {
    :deep(.el-badge__content) {
      background-color: $color-primary;
    }
  }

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

.dept-users-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: $spacing-lg;

  h4 {
    margin: 0;
    color: $text-primary;
  }
}
</style>