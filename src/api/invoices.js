import request from './request'
import { mockInvoices, mockProjects } from './mock'

// 获取发票列表
export const getInvoiceList = async (params) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 500))

  let filteredInvoices = [...mockInvoices]

  // 筛选
  if (params.keyword) {
    filteredInvoices = filteredInvoices.filter(invoice =>
      invoice.invoiceNo.includes(params.keyword) ||
      invoice.buyerName.includes(params.keyword) ||
      invoice.sellerName.includes(params.keyword)
    )
  }

  if (params.status) {
    filteredInvoices = filteredInvoices.filter(invoice =>
      invoice.status === params.status
    )
  }

  if (params.projectId) {
    filteredInvoices = filteredInvoices.filter(invoice =>
      invoice.projectId === parseInt(params.projectId)
    )
  }

  if (params.source) {
    filteredInvoices = filteredInvoices.filter(invoice =>
      invoice.source === params.source
    )
  }

  if (params.startDate) {
    filteredInvoices = filteredInvoices.filter(invoice =>
      invoice.invoiceDate >= params.startDate
    )
  }

  if (params.endDate) {
    filteredInvoices = filteredInvoices.filter(invoice =>
      invoice.invoiceDate <= params.endDate
    )
  }

  // 分页
  const total = filteredInvoices.length
  const start = (params.page - 1) * params.limit
  const end = start + params.limit
  const list = filteredInvoices.slice(start, end)

  // 关联项目信息
  const listWithProject = list.map(invoice => {
    const project = mockProjects.find(p => p.id === invoice.projectId)
    return {
      ...invoice,
      projectName: project?.projectName || '',
      projectCode: project?.projectCode || ''
    }
  })

  return {
    success: true,
    data: {
      list: listWithProject,
      total,
      page: params.page,
      limit: params.limit
    }
  }
}

// 获取发票详情
export const getInvoiceDetail = async (id) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 300))

  const invoice = mockInvoices.find(i => i.id === parseInt(id))

  if (!invoice) {
    throw new Error('发票不存在')
  }

  // 关联项目信息
  const project = mockProjects.find(p => p.id === invoice.projectId)

  return {
    success: true,
    data: {
      ...invoice,
      projectName: project?.projectName || '',
      projectCode: project?.projectCode || ''
    }
  }
}

// 创建发票
export const createInvoice = async (invoiceData) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 800))

  const newInvoice = {
    id: mockInvoices.length + 1,
    ...invoiceData,
    ocrConfidence: 0,
    ocrStatus: 'not_recognized',
    ocrProcessedAt: null,
    ocrRawData: null,
    bankReceiptId: null,
    createdById: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }

  mockInvoices.push(newInvoice)

  return {
    success: true,
    data: newInvoice
  }
}

// 更新发票
export const updateInvoice = async (id, invoiceData) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 800))

  const invoiceIndex = mockInvoices.findIndex(i => i.id === parseInt(id))

  if (invoiceIndex === -1) {
    throw new Error('发票不存在')
  }

  mockInvoices[invoiceIndex] = {
    ...mockInvoices[invoiceIndex],
    ...invoiceData,
    updatedAt: new Date().toISOString()
  }

  return {
    success: true,
    data: mockInvoices[invoiceIndex]
  }
}

// 删除发票
export const deleteInvoice = async (id) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 500))

  const invoiceIndex = mockInvoices.findIndex(i => i.id === parseInt(id))

  if (invoiceIndex === -1) {
    throw new Error('发票不存在')
  }

  mockInvoices.splice(invoiceIndex, 1)

  return {
    success: true,
    data: null
  }
}

// 上传发票
export const uploadInvoice = async (formData, options = {}) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 2000))

  const file = formData.get('file')
  const projectId = formData.get('projectId')

  if (options.ocr) {
    // OCR识别模式
    const mockOcrResult = {
      invoiceNo: 'INV' + Date.now(),
      invoiceCode: '011001900111',
      checkCode: '1234',
      machineCode: '567890123456',
      invoiceDate: new Date().toISOString().split('T')[0],
      buyerName: '测试购买方',
      buyerTaxNo: '91110000MA001234X5',
      buyerBank: '中国工商银行股份有限公司',
      buyerAccount: '6222020100123456789',
      sellerName: '测试销售方',
      sellerTaxNo: '91110000MA009876Y1',
      sellerBank: '中国建设银行股份有限公司',
      sellerAccount: '6222020200987654321',
      amountWithoutTax: 100000.00,
      taxAmount: 13000.00,
      totalAmount: 113000.00,
      invoiceType: 'special_vat',
      remarks: projectId ? `PRJ${projectId} 测试项目费用` : '测试费用',
      ocrConfidence: 95.6,
      ocrStatus: 'recognized'
    }

    return {
      success: true,
      data: mockOcrResult
    }
  } else {
    // 普通上传模式
    const newInvoice = {
      id: mockInvoices.length + 1,
      invoiceNo: 'INV' + Date.now(),
      invoiceCode: '011001900111',
      invoiceDate: new Date().toISOString().split('T')[0],
      buyerName: '测试购买方',
      sellerName: '测试销售方',
      totalAmount: 100000.00,
      status: 'pending',
      projectId: projectId ? parseInt(projectId) : null,
      source: 'manual',
      filePath: `/uploads/invoices/invoice_${Date.now()}.pdf`,
      createdById: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    mockInvoices.push(newInvoice)

    return {
      success: true,
      data: newInvoice
    }
  }
}

// 匹配发票到项目
export const matchInvoiceWithProject = async (invoiceId, projectId) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 600))

  const invoiceIndex = mockInvoices.findIndex(i => i.id === parseInt(invoiceId))

  if (invoiceIndex === -1) {
    throw new Error('发票不存在')
  }

  mockInvoices[invoiceIndex].projectId = parseInt(projectId)
  mockInvoices[invoiceIndex].status = 'to_pay'
  mockInvoices[invoiceIndex].updatedAt = new Date().toISOString()

  return {
    success: true,
    data: mockInvoices[invoiceIndex]
  }
}

// 批量更新发票状态
export const batchUpdateInvoiceStatus = async (invoiceIds, status) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 1000))

  invoiceIds.forEach(id => {
    const invoiceIndex = mockInvoices.findIndex(i => i.id === parseInt(id))
    if (invoiceIndex !== -1) {
      mockInvoices[invoiceIndex].status = status
      mockInvoices[invoiceIndex].updatedAt = new Date().toISOString()
    }
  })

  return {
    success: true,
    data: null
  }
}

// 导出发票
export const exportInvoices = async (params) => {
  // Mock实现
  await new Promise(resolve => setTimeout(resolve, 1500))

  // 模拟Excel文件内容
  const csvContent = `项目编码,发票号码,发票类型,开票日期,购买方名称,购买方税号,销售方名称,销售方税号,价税合计（小写）,开票人,备注
PRJ2024002,202401270001,增值税专用发票,2024-01-27,ABC科技有限公司,91110000MA001234X5,XYZ软件技术有限公司,91110000MA009876Y1,101700.00,系统管理员,PRJ2024002 ERP系统开发服务费用
PRJ2024003,202401260001,增值税专用发票,2024-01-26,XYZ教育集团,91440300MA5987654X,XYZ软件技术有限公司,91110000MA009876Y1,179345.06,系统管理员,PRJ2024003 办公设备采购费用
PRJ2024001,202401250001,增值税专用发票,2024-01-25,北京市政府,11110000000000001X,XYZ软件技术有限公司,91110000MA009876Y1,339000.00,系统管理员,PRJ2024001 智慧城市规划设计费`

  const blob = new Blob([csvContent], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  })

  return {
    success: true,
    data: blob
  }
}