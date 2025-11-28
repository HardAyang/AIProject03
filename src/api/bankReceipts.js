import request from './request'
import { mockBankReceipts, mockInvoices, mockProjects } from './mock'

// 获取银行回单列表
export const getBankReceiptList = async (params) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 500))

  let filteredReceipts = [...mockBankReceipts]

  // 筛选
  if (params.keyword) {
    filteredReceipts = filteredReceipts.filter(receipt =>
      receipt.receiptNumber.includes(params.keyword) ||
      receipt.payerName.includes(params.keyword) ||
      receipt.payeeName.includes(params.keyword)
    )
  }

  if (params.status) {
    filteredReceipts = filteredReceipts.filter(receipt =>
      receipt.receiptStatus === params.status
    )
  }

  if (params.matchStatus) {
    filteredReceipts = filteredReceipts.filter(receipt =>
      receipt.matchStatus === params.matchStatus
    )
  }

  if (params.source) {
    filteredReceipts = filteredReceipts.filter(receipt =>
      receipt.source === params.source
    )
  }

  if (params.startDate) {
    filteredReceipts = filteredReceipts.filter(receipt =>
      receipt.transactionDate >= params.startDate
    )
  }

  if (params.endDate) {
    filteredReceipts = filteredReceipts.filter(receipt =>
      receipt.transactionDate <= params.endDate
    )
  }

  // 分页
  const total = filteredReceipts.length
  const start = (params.page - 1) * params.limit
  const end = start + params.limit
  const list = filteredReceipts.slice(start, end)

  // 关联发票和项目信息
  const listWithRelations = list.map(receipt => {
    const invoice = mockInvoices.find(i => i.id === receipt.invoiceId)
    const project = mockProjects.find(p => p.id === receipt.projectId)
    return {
      ...receipt,
      invoiceNo: invoice?.invoiceNo || '',
      projectName: project?.projectName || '',
      projectCode: project?.projectCode || ''
    }
  })

  return {
    success: true,
    data: {
      list: listWithRelations,
      total,
      page: params.page,
      limit: params.limit
    }
  }
}

// 获取银行回单详情
export const getBankReceiptDetail = async (id) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 300))

  const receipt = mockBankReceipts.find(r => r.id === parseInt(id))

  if (!receipt) {
    throw new Error('银行回单不存在')
  }

  // 关联发票和项目信息
  const invoice = mockInvoices.find(i => i.id === receipt.invoiceId)
  const project = mockProjects.find(p => p.id === receipt.projectId)

  return {
    success: true,
    data: {
      ...receipt,
      invoiceNo: invoice?.invoiceNo || '',
      projectName: project?.projectName || '',
      projectCode: project?.projectCode || ''
    }
  }
}

// 创建银行回单
export const createBankReceipt = async (receiptData) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 800))

  const newReceipt = {
    id: mockBankReceipts.length + 1,
    ...receiptData,
    receiptStatus: 'draft',
    matchStatus: 'unmatched',
    verificationStatus: 'pending',
    invoiceId: null,
    createdById: 1,
    reviewedById: null,
    verifiedById: null,
    reviewedAt: null,
    verifiedAt: null,
    source: 'manual',
    ocrConfidence: 0,
    isDeleted: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }

  mockBankReceipts.push(newReceipt)

  return {
    success: true,
    data: newReceipt
  }
}

// 更新银行回单
export const updateBankReceipt = async (id, receiptData) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 800))

  const receiptIndex = mockBankReceipts.findIndex(r => r.id === parseInt(id))

  if (receiptIndex === -1) {
    throw new Error('银行回单不存在')
  }

  mockBankReceipts[receiptIndex] = {
    ...mockBankReceipts[receiptIndex],
    ...receiptData,
    updatedAt: new Date().toISOString()
  }

  return {
    success: true,
    data: mockBankReceipts[receiptIndex]
  }
}

// 删除银行回单
export const deleteBankReceipt = async (id) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 500))

  const receiptIndex = mockBankReceipts.findIndex(r => r.id === parseInt(id))

  if (receiptIndex === -1) {
    throw new Error('银行回单不存在')
  }

  mockBankReceipts[receiptIndex].isDeleted = true
  mockBankReceipts[receiptIndex].updatedAt = new Date().toISOString()

  return {
    success: true,
    data: null
  }
}

// 上传银行回单
export const uploadBankReceipt = async (formData, options = {}) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 2000))

  const file = formData.get('file')

  if (options.ocr) {
    // OCR识别模式
    const mockOcrResult = {
      receiptNumber: 'BR' + Date.now(),
      transactionDate: new Date().toISOString().split('T')[0],
      amount: 50000.00,
      currency: 'CNY',
      transactionType: 'transfer',
      payerName: '测试付款方',
      payerAccount: '6222020100123456789',
      payerBank: '中国工商银行股份有限公司',
      payeeName: '测试收款方',
      payeeAccount: '6222020200987654321',
      payeeBank: '中国建设银行股份有限公司',
      paymentPurpose: '测试付款',
      invoiceNo: 'INV' + Date.now(),
      invoiceDate: new Date().toISOString().split('T')[0],
      ocrConfidence: 96.8
    }

    return {
      success: true,
      data: mockOcrResult
    }
  } else {
    // 普通上传模式
    const newReceipt = {
      id: mockBankReceipts.length + 1,
      receiptNumber: 'BR' + Date.now(),
      transactionDate: new Date().toISOString().split('T')[0],
      amount: 50000.00,
      currency: 'CNY',
      transactionType: 'transfer',
      payerName: '测试付款方',
      payerAccount: '6222020100123456789',
      payerBank: '中国工商银行股份有限公司',
      payeeName: '测试收款方',
      payeeAccount: '6222020200987654321',
      payeeBank: '中国建设银行股份有限公司',
      paymentPurpose: '测试付款',
      receiptStatus: 'confirmed',
      matchStatus: 'unmatched',
      verificationStatus: 'pending',
      source: 'manual',
      attachmentPath: `/uploads/receipts/receipt_${Date.now()}.pdf`,
      attachmentName: `回单_${Date.now()}.pdf`,
      attachmentSize: 1024000,
      createdById: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    mockBankReceipts.push(newReceipt)

    return {
      success: true,
      data: newReceipt
    }
  }
}

// 手动匹配回单与发票
export const matchWithInvoice = async (receiptId, invoiceId) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 600))

  const receiptIndex = mockBankReceipts.findIndex(r => r.id === parseInt(receiptId))
  const invoice = mockInvoices.find(i => i.id === parseInt(invoiceId))

  if (receiptIndex === -1) {
    throw new Error('银行回单不存在')
  }

  if (!invoice) {
    throw new Error('发票不存在')
  }

  mockBankReceipts[receiptIndex].invoiceId = parseInt(invoiceId)
  mockBankReceipts[receiptIndex].projectId = invoice.projectId
  mockBankReceipts[receiptIndex].matchStatus = 'matched'
  mockBankReceipts[receiptIndex].updatedAt = new Date().toISOString()

  // 同时更新发票
  const invoiceIndex = mockInvoices.findIndex(i => i.id === parseInt(invoiceId))
  if (invoiceIndex !== -1) {
    mockInvoices[invoiceIndex].bankReceiptId = parseInt(receiptId)
    mockInvoices[invoiceIndex].updatedAt = new Date().toISOString()
  }

  return {
    success: true,
    data: mockBankReceipts[receiptIndex]
  }
}

// 自动匹配
export const autoMatch = async (receiptId) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 1000))

  const receipt = mockBankReceipts.find(r => r.id === parseInt(receiptId))

  if (!receipt) {
    throw new Error('银行回单不存在')
  }

  // 模拟自动匹配逻辑
  let matchedInvoice = null

  if (receipt.invoiceNo && receipt.invoiceDate) {
    matchedInvoice = mockInvoices.find(invoice =>
      invoice.invoiceNo === receipt.invoiceNo &&
      invoice.invoiceDate === receipt.invoiceDate
    )
  } else if (receipt.amount) {
    // 按金额匹配（容差0.01）
    matchedInvoice = mockInvoices.find(invoice =>
      Math.abs(invoice.totalAmount - receipt.amount) <= 0.01
    )
  }

  if (matchedInvoice) {
    const receiptIndex = mockBankReceipts.findIndex(r => r.id === parseInt(receiptId))
    mockBankReceipts[receiptIndex].invoiceId = matchedInvoice.id
    mockBankReceipts[receiptIndex].projectId = matchedInvoice.projectId
    mockBankReceipts[receiptIndex].matchStatus = 'matched'
    mockBankReceipts[receiptIndex].updatedAt = new Date().toISOString()

    // 更新发票
    const invoiceIndex = mockInvoices.findIndex(i => i.id === matchedInvoice.id)
    if (invoiceIndex !== -1) {
      mockInvoices[invoiceIndex].bankReceiptId = parseInt(receiptId)
      mockInvoices[invoiceIndex].updatedAt = new Date().toISOString()
    }
  }

  return {
    success: true,
    data: {
      matched: !!matchedInvoice,
      invoice: matchedInvoice
    }
  }
}

// 取消匹配
export const unmatchReceipt = async (receiptId, reason = '') => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 600))

  const receiptIndex = mockBankReceipts.findIndex(r => r.id === parseInt(receiptId))

  if (receiptIndex === -1) {
    throw new Error('银行回单不存在')
  }

  const oldInvoiceId = mockBankReceipts[receiptIndex].invoiceId

  mockBankReceipts[receiptIndex].invoiceId = null
  mockBankReceipts[receiptIndex].projectId = null
  mockBankReceipts[receiptIndex].matchStatus = 'unmatched'
  mockBankReceipts[receiptIndex].updatedAt = new Date().toISOString()

  // 同时更新发票
  if (oldInvoiceId) {
    const invoiceIndex = mockInvoices.findIndex(i => i.id === oldInvoiceId)
    if (invoiceIndex !== -1) {
      mockInvoices[invoiceIndex].bankReceiptId = null
      mockInvoices[invoiceIndex].updatedAt = new Date().toISOString()
    }
  }

  return {
    success: true,
    data: mockBankReceipts[receiptIndex]
  }
}

// 批量操作
export const batchOperate = async (ids, operation, operationData = {}) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 1000))

  ids.forEach(id => {
    const receiptIndex = mockBankReceipts.findIndex(r => r.id === parseInt(id))
    if (receiptIndex !== -1) {
      switch (operation) {
        case 'delete':
          mockBankReceipts[receiptIndex].isDeleted = true
          break
        case 'confirm':
          mockBankReceipts[receiptIndex].receiptStatus = 'confirmed'
          break
        case 'cancel':
          mockBankReceipts[receiptIndex].receiptStatus = 'cancelled'
          break
        default:
          break
      }
      mockBankReceipts[receiptIndex].updatedAt = new Date().toISOString()
    }
  })

  return {
    success: true,
    data: null
  }
}