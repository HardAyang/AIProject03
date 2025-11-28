<template>
  <div class="users-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">用户管理</h1>
      <div class="page-actions">
        <el-button type="primary" @click="showCreateDialog = true">
          <el-icon><Plus /></el-icon>
          新建用户
        </el-button>
      </div>
    </div>

    <!-- 搜索筛选 -->
    <div class="search-form">
      <el-form :model="searchForm" inline>
        <el-form-item label="用户名">
          <el-input
            v-model="searchForm.keyword"
            placeholder="请输入用户名/姓名"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="searchForm.role" placeholder="请选择" clearable style="width: 150px">
            <el-option
              v-for="item in userRoleOptions"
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

    <!-- 用户表格 -->
    <div class="table-container">
      <el-table
        v-loading="systemStore.loading"
        :data="systemStore.users"
        stripe
      >
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="realName" label="姓名" width="120" />
        <el-table-column prop="email" label="邮箱" min-width="180" show-overflow-tooltip />
        <el-table-column prop="phone" label="电话" width="130" />
        <el-table-column prop="role" label="角色" width="100">
          <template #default="{ row }">
            <el-tag :type="getRoleType(row.role)">
              {{ getRoleText(row.role) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="departmentName" label="部门" width="120" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'danger'" size="small">
              {{ row.status === 'active' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.createdAt, 'YYYY-MM-DD HH:mm:ss') }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right" align="center">
          <template #default="{ row }">
            <div class="table-actions">
              <el-button type="text" size="small" @click="editUser(row)">
                编辑
              </el-button>
              <el-button type="text" size="small" @click="resetPassword(row)">
                重置
              </el-button>
              <el-button
                type="text"
                size="small"
                :class="row.status === 'active' ? 'disable-btn' : 'enable-btn'"
                @click="toggleUserStatus(row)"
              >
                {{ row.status === 'active' ? '禁用' : '启用' }}
              </el-button>
              <el-button type="text" size="small" class="delete-btn" @click="deleteUser(row)">
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="systemStore.pagination.page"
          v-model:page-size="systemStore.pagination.limit"
          :total="systemStore.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 创建/编辑用户对话框 -->
    <el-dialog
      v-model="showCreateDialog"
      :title="isEdit ? '编辑用户' : '新建用户'"
      width="600px"
    >
      <el-form
        ref="userFormRef"
        :model="userForm"
        :rules="userRules"
        label-width="80px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input v-model="userForm.username" placeholder="请输入用户名" :disabled="isEdit" />
        </el-form-item>
        <el-form-item label="姓名" prop="realName">
          <el-input v-model="userForm.realName" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="userForm.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="电话" prop="phone">
          <el-input v-model="userForm.phone" placeholder="请输入电话" />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="userForm.role" placeholder="请选择角色" style="width: 100%">
            <el-option
              v-for="item in userRoleOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="部门" prop="departmentId">
          <el-select v-model="userForm.departmentId" placeholder="请选择部门" style="width: 100%">
            <el-option
              v-for="item in systemStore.departmentOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item v-if="!isEdit" label="密码" prop="password">
          <el-input v-model="userForm.password" type="password" placeholder="请输入密码" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showCreateDialog = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          {{ isEdit ? '更新' : '创建' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useSystemStore } from '@/stores/system'
import { formatDate } from '@/utils'

const systemStore = useSystemStore()

// 响应式数据
const searchForm = reactive({
  keyword: '',
  role: ''
})

const showCreateDialog = ref(false)
const isEdit = ref(false)
const submitting = ref(false)

const userFormRef = ref()

const userForm = reactive({
  username: '',
  realName: '',
  email: '',
  phone: '',
  role: '',
  departmentId: null,
  password: ''
})

// 计算属性
const userRoleOptions = computed(() => systemStore.userRoleOptions)

// 表单验证规则
const userRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  realName: [
    { required: true, message: '请输入姓名', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
  role: [
    { required: true, message: '请选择角色', trigger: 'change' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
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

// 搜索
const handleSearch = () => {
  // 这里实现搜索逻辑
  systemStore.getUsers()
}

// 重置
const handleReset = () => {
  Object.assign(searchForm, {
    keyword: '',
    role: ''
  })
  systemStore.getUsers()
}

// 分页
const handleSizeChange = (size) => {
  systemStore.setPagination({ limit: size, page: 1 })
  systemStore.getUsers()
}

const handleCurrentChange = (page) => {
  systemStore.setPagination({ page })
  systemStore.getUsers()
}

// 编辑用户
const editUser = (row) => {
  isEdit.value = true
  Object.assign(userForm, row)
  showCreateDialog.value = true
}

// 重置密码
const resetPassword = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要重置用户"${row.realName}"的密码吗？`,
      '提示',
      { type: 'warning' }
    )
    // 调用重置密码API
    ElMessage.success('密码重置成功，新密码为：123456')
  } catch (error) {
    if (error !== 'cancel') {
      console.error('重置密码失败:', error)
    }
  }
}

// 切换用户状态
const toggleUserStatus = async (row) => {
  try {
    const action = row.status === 'active' ? '禁用' : '启用'
    await ElMessageBox.confirm(
      `确定要${action}用户"${row.realName}"吗？`,
      '提示',
      { type: 'warning' }
    )
    // 调用切换状态API
    ElMessage.success(`${action}成功`)
    systemStore.getUsers()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('切换状态失败:', error)
    }
  }
}

// 删除用户
const deleteUser = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除用户"${row.realName}"吗？`,
      '提示',
      { type: 'warning' }
    )
    await systemStore.deleteUser(row.id)
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除用户失败:', error)
    }
  }
}

// 处理表单提交
const handleSubmit = async () => {
  if (!userFormRef.value) return

  try {
    await userFormRef.value.validate()
    submitting.value = true

    if (isEdit.value) {
      await systemStore.updateUser(userForm.id, userForm)
    } else {
      await systemStore.createUser(userForm)
    }

    showCreateDialog.value = false
  } catch (error) {
    console.error('保存用户失败:', error)
  } finally {
    submitting.value = false
  }
}

// 组件挂载时加载数据
onMounted(async () => {
  await Promise.all([
    systemStore.getUsers(),
    systemStore.getDepartments()
  ])
})
</script>

<style lang="scss" scoped>
.users-container {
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

  .disable-btn {
    color: $color-warning;

    &:hover {
      background-color: rgba($color-warning, 0.1);
    }
  }

  .enable-btn {
    color: $color-success;

    &:hover {
      background-color: rgba($color-success, 0.1);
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

      &.disable-btn {
        color: $color-warning;

        &:hover {
          background-color: rgba($color-warning, 0.1);
        }
      }

      &.enable-btn {
        color: $color-success;

        &:hover {
          background-color: rgba($color-success, 0.1);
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