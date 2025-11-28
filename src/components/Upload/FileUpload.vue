<template>
  <div class="file-upload">
    <el-upload
      ref="uploadRef"
      :action="uploadUrl"
      :headers="uploadHeaders"
      :data="uploadData"
      :before-upload="beforeUpload"
      :on-success="handleSuccess"
      :on-error="handleError"
      :on-progress="handleProgress"
      :file-list="fileList"
      :multiple="multiple"
      :accept="accept"
      :drag="drag"
      :limit="limit"
      :disabled="disabled"
      class="upload-container"
    >
      <div v-if="drag" class="upload-dragger">
        <el-icon class="upload-icon"><upload-filled /></el-icon>
        <div class="upload-text">
          <p>将文件拖到此处，或<em>点击上传</em></p>
          <p class="upload-hint">{{ hintText }}</p>
        </div>
      </div>
      <template v-else>
        <el-button type="primary">
          <el-icon><Upload /></el-icon>
          选择文件
        </el-button>
      </template>

      <template #tip>
        <div class="upload-tip">{{ hintText }}</div>
      </template>
    </el-upload>

    <!-- 上传进度 -->
    <div v-if="uploading" class="upload-progress">
      <el-progress :percentage="uploadPercentage" :status="uploadStatus" />
      <p class="progress-text">{{ progressText }}</p>
    </div>

    <!-- 文件列表 -->
    <div v-if="showFileList && fileList.length > 0" class="file-list">
      <h4>已上传文件</h4>
      <div class="file-item" v-for="file in fileList" :key="file.uid">
        <div class="file-info">
          <el-icon class="file-icon"><Document /></el-icon>
          <span class="file-name">{{ file.name }}</span>
          <span class="file-size">({{ formatFileSize(file.size) }})</span>
        </div>
        <div class="file-actions">
          <el-button type="text" size="small" @click="previewFile(file)">
            预览
          </el-button>
          <el-button type="text" size="small" @click="downloadFile(file)">
            下载
          </el-button>
          <el-button
            type="text"
            size="small"
            class="delete-btn"
            @click="removeFile(file)"
          >
            删除
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { getToken } from '@/utils/auth'

const props = defineProps({
  // 上传地址
  action: {
    type: String,
    default: '/api/upload'
  },
  // 上传时附带的额外参数
  data: {
    type: Object,
    default: () => ({})
  },
  // 是否支持多选
  multiple: {
    type: Boolean,
    default: false
  },
  // 接受的文件类型
  accept: {
    type: String,
    default: '.pdf,.jpg,.jpeg,.png,.bmp,.tiff'
  },
  // 是否启用拖拽上传
  drag: {
    type: Boolean,
    default: true
  },
  // 最大允许上传个数
  limit: {
    type: Number,
    default: 5
  },
  // 文件大小限制 (MB)
  maxSize: {
    type: Number,
    default: 10
  },
  // 是否禁用
  disabled: {
    type: Boolean,
    default: false
  },
  // 是否显示文件列表
  showFileList: {
    type: Boolean,
    default: true
  },
  // 提示文本
  hint: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['success', 'error', 'change', 'progress', 'preview', 'download'])

// Refs
const uploadRef = ref()

// 响应式数据
const fileList = ref([])
const uploading = ref(false)
const uploadPercentage = ref(0)
const uploadStatus = ref('')
const progressText = ref('')

// 计算属性
const uploadUrl = computed(() => props.action)
const uploadHeaders = computed(() => ({
  Authorization: `Bearer ${getToken()}`
}))
const uploadData = computed(() => props.data)

const hintText = computed(() => {
  if (props.hint) return props.hint
  return `支持 ${props.accept.replace(/\./g, '').toUpperCase()} 格式，单个文件不超过 ${props.maxSize}MB`
})

// 监听文件列表变化
watch(fileList, (newList) => {
  emit('change', newList)
}, { deep: true })

// 上传前检查
const beforeUpload = (file) => {
  // 检查文件类型
  const fileTypes = props.accept.split(',').map(type => type.trim().toLowerCase())
  const fileExtension = '.' + file.name.split('.').pop().toLowerCase()

  if (!fileTypes.includes(fileExtension) && !fileTypes.includes('*.*')) {
    ElMessage.error(`不支持的文件类型，仅支持 ${props.accept} 格式`)
    return false
  }

  // 检查文件大小
  const isLtMaxSize = file.size / 1024 / 1024 < props.maxSize
  if (!isLtMaxSize) {
    ElMessage.error(`文件大小不能超过 ${props.maxSize}MB`)
    return false
  }

  uploading.value = true
  uploadPercentage.value = 0
  uploadStatus.value = ''
  progressText.value = '准备上传...'

  return true
}

// 上传成功
const handleSuccess = (response, file, uploadFiles) => {
  uploading.value = false
  uploadPercentage.value = 100
  uploadStatus.value = 'success'
  progressText.value = '上传成功'

  ElMessage.success('文件上传成功')

  // 更新文件信息
  const fileIndex = fileList.value.findIndex(item => item.uid === file.uid)
  if (fileIndex !== -1) {
    fileList.value[fileIndex] = {
      ...file,
      url: response.data.filePath,
      response: response.data
    }
  }

  emit('success', response, file, uploadFiles)
}

// 上传失败
const handleError = (error, file, uploadFiles) => {
  uploading.value = false
  uploadStatus.value = 'exception'
  progressText.value = '上传失败'

  ElMessage.error('文件上传失败')

  emit('error', error, file, uploadFiles)
}

// 上传进度
const handleProgress = (event, file, uploadFiles) => {
  uploadPercentage.value = Math.round(event.percent)
  progressText.value = `正在上传... ${uploadPercentage.value}%`

  emit('progress', event, file, uploadFiles)
}

// 预览文件
const previewFile = (file) => {
  if (file.url || file.response?.filePath) {
    const fileUrl = file.url || file.response.filePath
    window.open(fileUrl, '_blank')
  }
  emit('preview', file)
}

// 下载文件
const downloadFile = (file) => {
  if (file.url || file.response?.filePath) {
    const fileUrl = file.url || file.response.filePath
    const link = document.createElement('a')
    link.href = fileUrl
    link.download = file.name
    link.click()
  }
  emit('download', file)
}

// 移除文件
const removeFile = (file) => {
  const index = fileList.value.findIndex(item => item.uid === file.uid)
  if (index !== -1) {
    fileList.value.splice(index, 1)
  }
}

// 格式化文件大小
const formatFileSize = (size) => {
  if (size === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(size) / Math.log(k))
  return parseFloat((size / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 清空文件列表
const clearFiles = () => {
  fileList.value = []
  uploadRef.value?.clearFiles()
}

// 手动上传
const submitUpload = () => {
  uploadRef.value?.submit()
}

// 暴露方法
defineExpose({
  clearFiles,
  submitUpload
})
</script>

<style lang="scss" scoped>
.file-upload {
  .upload-container {
    width: 100%;

    :deep(.el-upload-dragger) {
      width: 100%;
      height: 180px;
      border: 2px dashed $border-base;
      border-radius: $border-radius-base;
      background-color: $bg-primary;
      transition: all 0.3s ease;

      &:hover {
        border-color: $color-primary;
        background-color: rgba($color-primary, 0.02);
      }

      &.is-dragover {
        border-color: $color-primary;
        background-color: rgba($color-primary, 0.05);
      }
    }
  }

  .upload-dragger {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    text-align: center;

    .upload-icon {
      font-size: 48px;
      color: $color-primary;
      margin-bottom: $spacing-md;
    }

    .upload-text {
      p {
        margin: $spacing-xs 0;
        color: $text-regular;

        em {
          color: $color-primary;
          font-style: normal;
        }
      }

      .upload-hint {
        font-size: $font-size-small;
        color: $text-placeholder;
      }
    }
  }

  .upload-tip {
    margin-top: $spacing-sm;
    font-size: $font-size-small;
    color: $text-placeholder;
    text-align: center;
  }

  .upload-progress {
    margin-top: $spacing-lg;

    .progress-text {
      margin-top: $spacing-sm;
      font-size: $font-size-small;
      color: $text-secondary;
      text-align: center;
    }
  }

  .file-list {
    margin-top: $spacing-lg;

    h4 {
      font-size: $font-size-medium;
      color: $text-primary;
      margin-bottom: $spacing-md;
    }

    .file-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: $spacing-md;
      margin-bottom: $spacing-sm;
      background-color: $bg-secondary;
      border-radius: $border-radius-base;
      transition: all 0.3s ease;

      &:hover {
        background-color: $bg-tertiary;
      }

      .file-info {
        display: flex;
        align-items: center;
        flex: 1;

        .file-icon {
          font-size: 16px;
          color: $color-primary;
          margin-right: $spacing-sm;
        }

        .file-name {
          font-weight: 500;
          color: $text-primary;
          margin-right: $spacing-sm;
        }

        .file-size {
          font-size: $font-size-small;
          color: $text-secondary;
        }
      }

      .file-actions {
        display: flex;
        gap: $spacing-xs;

        .delete-btn {
          color: $color-danger;

          &:hover {
            background-color: rgba($color-danger, 0.1);
          }
        }
      }
    }
  }
}
</style>