import dayjs from 'dayjs'

/**
 * 格式化金额
 * @param {number} amount 金额
 * @returns {string} 格式化后的金额字符串
 */
export const formatMoney = (amount) => {
  return new Intl.NumberFormat('zh-CN').format(amount || 0)
}

/**
 * 格式化日期
 * @param {string|Date} date 日期
 * @param {string} format 格式模板，默认 'YYYY-MM-DD HH:mm'
 * @returns {string} 格式化后的日期字符串
 */
export const formatDate = (date, format = 'YYYY-MM-DD HH:mm') => {
  if (!date) return '-'
  return dayjs(date).format(format)
}

/**
 * 格式化日期为友好的相对时间
 * @param {string|Date} date 日期
 * @returns {string} 相对时间字符串
 */
export const formatRelativeTime = (date) => {
  if (!date) return '-'
  return dayjs(date).fromNow()
}

/**
 * 数字转中文大写金额
 * @param {number} num 数字
 * @returns {string} 中文大写金额
 */
export const numberToChinese = (num) => {
  if (!num || num === 0) return '零元整'

  // 数字转中文映射
  const digits = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖']
  const units = ['', '拾', '佰', '仟', '万', '拾', '佰', '仟', '亿']
  const smallUnits = ['', '分', '角', '元']

  const convertInteger = (num) => {
    let str = ''
    let zeroFlag = 0

    if (num === 0) {
      return '零'
    }

    while (num > 0) {
      const digit = num % 10
      if (digit === 0) {
        zeroFlag++
      } else {
        if (zeroFlag > 0) {
          str += digits[0]
        }
        str += digits[digit] + units[zeroFlag]
        zeroFlag = 0
      }
      num = Math.floor(num / 10)
      zeroFlag++
    }

    return str
  }

  const integerPart = Math.floor(num)
  const decimalPart = Math.round((num - integerPart) * 100)

  let result = ''

  if (integerPart > 0) {
    result += convertInteger(integerPart) + '元'
  }

  if (decimalPart > 0) {
    const jiao = Math.floor(decimalPart / 10)
    const fen = decimalPart % 10

    if (jiao > 0) {
      result += digits[jiao] + '角'
    }

    if (fen > 0) {
      result += digits[fen] + '分'
    }
  } else if (integerPart === 0) {
    result += '零元整'
  }

  return result
}

/**
 * 深拷贝对象
 * @param {Object} obj 要拷贝的对象
 * @returns {Object} 拷贝后的对象
 */
export const deepClone = (obj) => {
  if (obj === null || typeof obj !== 'object') {
    return obj
  }

  if (obj instanceof Date) {
    return new Date(obj.getTime())
  }

  if (obj instanceof Array) {
    return obj.map(item => deepClone(item))
  }

  const cloned = {}
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      cloned[key] = deepClone(obj[key])
    }
  }

  return cloned
}

/**
 * 防抖函数
 * @param {Function} func 要防抖的函数
 * @param {number} wait 等待时间（毫秒）
 * @returns {Function} 防抖后的函数
 */
export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

/**
 * 节流函数
 * @param {Function} func 要节流的函数
 * @param {number} limit 时间限制（毫秒）
 * @returns {Function} 节流后的函数
 */
export const throttle = (func, limit) => {
  let inThrottle
  return function() {
    const args = arguments
    const context = this
    if (!inThrottle) {
      func.apply(context, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

/**
 * 生成唯一ID
 * @param {string} prefix 前缀
 * @returns {string} 唯一ID
 */
export const generateId = (prefix = '') => {
  return prefix + Date.now().toString(36) + Math.random().toString(36).substr(2)
}

/**
 * 获取文件扩展名
 * @param {string} filename 文件名
 * @returns {string} 扩展名
 */
export const getFileExtension = (filename) => {
  const lastDot = filename.lastIndexOf('.')
  if (lastDot === -1) return ''
  return filename.substring(lastDot + 1).toLowerCase()
}

/**
 * 检查文件类型
 * @param {string} filename 文件名
 * @param {Array} allowedTypes 允许的文件类型
 * @returns {boolean} 是否为允许的类型
 */
export const isFileTypeAllowed = (filename, allowedTypes) => {
  const ext = getFileExtension(filename)
  return allowedTypes.includes(ext) || allowedTypes.includes('*.*')
}

/**
 * 格式化文件大小
 * @param {number} bytes 字节数
 * @returns {string} 格式化后的文件大小
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/**
 * 检查是否为移动设备
 * @returns {boolean} 是否为移动设备
 */
export const isMobile = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
}

/**
 * 复制文本到剪贴板
 * @param {string} text 要复制的文本
 */
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (err) {
    // 兼容性处理
    const textArea = document.createElement('textarea')
    textArea.value = text
    document.body.appendChild(textArea)
    textArea.select()
    document.execCommand('copy')
    document.body.removeChild(textArea)
    return true
  }
}

/**
 * 导出数据到Excel
 * @param {Array} data 数据
 * @param {string} filename 文件名
 * @param {Array} headers 表头
 */
export const exportToExcel = (data, filename, headers) => {
  // 这里应该实现真实的Excel导出逻辑
  // 可以使用 xlsx 库来实现
  console.log('导出Excel功能开发中', { data, filename, headers })
}

/**
 * 下载文件
 * @param {string} url 文件URL
 * @param {string} filename 文件名
 */
export const downloadFile = (url, filename) => {
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

/**
 * 表单验证规则
 */
export const formRules = {
  required: { required: true, message: '此项为必填项', trigger: 'blur' },
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  phone: {
    pattern: /^1[3-9]\d{9}$/,
    message: '请输入正确的手机号码',
    trigger: 'blur'
  },
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在6到20个字符之间', trigger: 'blur' }
  ]
}

/**
 * 状态选项配置
 */
export const statusOptions = {
  project: [
    { label: '进行中', value: 'ongoing' },
    { label: '已完成', value: 'completed' },
    { label: '已暂停', value: 'paused' },
    { label: '已取消', value: 'cancelled' }
  ],
  invoice: [
    { label: '待处理', value: 'pending' },
    { label: '代付', value: 'to_pay' },
    { label: '已付', value: 'paid' }
  ],
  receipt: [
    { label: '未匹配', value: 'unmatched' },
    { label: '已匹配', value: 'matched' },
    { label: '匹配失败', value: 'match_failed' }
  ],
  user: [
    { label: '启用', value: 'active' },
    { label: '禁用', value: 'inactive' }
  ]
}