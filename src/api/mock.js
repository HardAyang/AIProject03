// Mock数据
export const mockUsers = [
  {
    id: 1,
    username: 'admin',
    password: 'admin123',
    realName: '系统管理员',
    email: 'admin@example.com',
    phone: '13800138000',
    role: 'admin',
    avatar: '',
    departmentId: 1,
    departmentName: '管理部',
    status: 'active',
    permissions: ['*'],
    createdAt: '2024-01-01T00:00:00Z',
    lastLoginAt: '2024-01-27T00:00:00Z'
  },
  {
    id: 2,
    username: 'project_finance',
    password: 'finance123',
    realName: '张三',
    email: 'zhangsan@example.com',
    phone: '13800138001',
    role: 'project_finance',
    avatar: '',
    departmentId: 2,
    departmentName: '财务部',
    status: 'active',
    permissions: ['project:view', 'project:edit', 'invoice:view', 'invoice:edit', 'todo:view', 'todo:edit'],
    createdAt: '2024-01-01T00:00:00Z',
    lastLoginAt: '2024-01-27T00:00:00Z'
  },
  {
    id: 3,
    username: 'general_finance',
    password: 'finance123',
    realName: '李四',
    email: 'lisi@example.com',
    phone: '13800138002',
    role: 'general_finance',
    avatar: '',
    departmentId: 2,
    departmentName: '财务部',
    status: 'active',
    permissions: ['*'],
    createdAt: '2024-01-01T00:00:00Z',
    lastLoginAt: '2024-01-27T00:00:00Z'
  }
]

export const mockDepartments = [
  {
    id: 1,
    name: '管理部',
    code: 'ADMIN',
    parentId: null,
    leaderId: 1,
    phone: '010-12345678',
    description: '系统管理部门',
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 2,
    name: '财务部',
    code: 'FINANCE',
    parentId: null,
    leaderId: 3,
    phone: '010-87654321',
    description: '财务管理部门',
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 3,
    name: '项目部',
    code: 'PROJECT',
    parentId: null,
    leaderId: 2,
    phone: '010-11111111',
    description: '项目管理部门',
    createdAt: '2024-01-01T00:00:00Z'
  }
]

export const mockProjects = [
  {
    id: 1,
    projectCode: 'PRJ2024001',
    projectName: '智慧城市建设一期',
    projectType: 'engineering',
    status: 'ongoing',
    startDate: '2024-01-15',
    expectedEndDate: '2024-12-31',
    actualEndDate: null,
    budget: 5000000.00,
    contractAmount: 4800000.00,
    clientName: '北京市政府',
    clientContact: '王处长',
    clientPhone: '010-12345678',
    description: '智慧城市建设第一期的整体规划和实施',
    departmentId: 3,
    financeUserIds: [2, 3],
    totalPayment: 1200000.00,
    createdById: 1,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-27T00:00:00Z'
  },
  {
    id: 2,
    projectCode: 'PRJ2024002',
    projectName: 'ERP系统升级',
    projectType: 'service',
    status: 'ongoing',
    startDate: '2024-02-01',
    expectedEndDate: '2024-06-30',
    actualEndDate: null,
    budget: 800000.00,
    contractAmount: 750000.00,
    clientName: 'ABC科技有限公司',
    clientContact: '李经理',
    clientPhone: '021-87654321',
    description: '企业ERP系统的升级和优化服务',
    departmentId: 3,
    financeUserIds: [2],
    totalPayment: 300000.00,
    createdById: 1,
    createdAt: '2024-01-05T00:00:00Z',
    updatedAt: '2024-01-27T00:00:00Z'
  },
  {
    id: 3,
    projectCode: 'PRJ2024003',
    projectName: '办公设备采购',
    projectType: 'product_sales',
    status: 'completed',
    startDate: '2024-01-10',
    expectedEndDate: '2024-02-10',
    actualEndDate: '2024-02-08',
    budget: 200000.00,
    contractAmount: 185000.00,
    clientName: 'XYZ教育集团',
    clientContact: '赵主任',
    clientPhone: '0755-11111111',
    description: '办公电脑和打印设备的批量采购',
    departmentId: 3,
    financeUserIds: [3],
    totalPayment: 185000.00,
    createdById: 1,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-02-08T00:00:00Z'
  }
]

export const mockInvoices = [
  {
    id: 1,
    invoiceNo: '202401270001',
    invoiceCode: '011001900111',
    checkCode: '1234',
    machineCode: '567890123456',
    invoiceDate: '2024-01-27',
    buyerName: 'ABC科技有限公司',
    buyerTaxNo: '91110000MA001234X5',
    buyerBank: '中国工商银行股份有限公司北京海淀支行',
    buyerAccount: '6222020100123456789',
    sellerName: 'XYZ软件技术有限公司',
    sellerTaxNo: '91110000MA009876Y1',
    sellerBank: '中国建设银行股份有限公司北京朝阳支行',
    sellerAccount: '6222020200987654321',
    amountWithoutTax: 90000.00,
    taxAmount: 11700.00,
    totalAmount: 101700.00,
    invoiceType: 'special_vat',
    remarks: 'PRJ2024002 ERP系统开发服务费用',
    projectId: 2,
    status: 'pending',
    bankReceiptId: null,
    source: 'manual',
    ocrConfidence: 0,
    ocrStatus: 'not_recognized',
    ocrProcessedAt: null,
    ocrRawData: null,
    filePath: '/uploads/invoices/invoice_001.pdf',
    createdById: 1,
    createdAt: '2024-01-27T00:00:00Z',
    updatedAt: '2024-01-27T00:00:00Z'
  },
  {
    id: 2,
    invoiceNo: '202401260001',
    invoiceCode: '011001900111',
    checkCode: '5678',
    machineCode: '567890123456',
    invoiceDate: '2024-01-26',
    buyerName: 'XYZ教育集团',
    buyerTaxNo: '91440300MA5987654X',
    buyerBank: '招商银行股份有限公司深圳南山支行',
    buyerAccount: '6225551234567890',
    sellerName: 'XYZ软件技术有限公司',
    sellerTaxNo: '91110000MA009876Y1',
    sellerBank: '中国建设银行股份有限公司北京朝阳支行',
    sellerAccount: '6222020200987654321',
    amountWithoutTax: 158730.16,
    taxAmount: 20614.90,
    totalAmount: 179345.06,
    invoiceType: 'special_vat',
    remarks: 'PRJ2024003 办公设备采购费用',
    projectId: 3,
    status: 'to_pay',
    bankReceiptId: null,
    source: 'email',
    ocrConfidence: 95.6,
    ocrStatus: 'recognized',
    ocrProcessedAt: '2024-01-26T00:00:00Z',
    ocrRawData: null,
    filePath: '/uploads/invoices/invoice_002.pdf',
    createdById: 1,
    createdAt: '2024-01-26T00:00:00Z',
    updatedAt: '2024-01-27T00:00:00Z'
  },
  {
    id: 3,
    invoiceNo: '202401250001',
    invoiceCode: '011001900111',
    checkCode: '9012',
    machineCode: '567890123456',
    invoiceDate: '2024-01-25',
    buyerName: '北京市政府',
    buyerTaxNo: '11110000000000001X',
    buyerBank: '中国银行股份有限公司北京分行',
    buyerAccount: '6216610100001234567',
    sellerName: 'XYZ软件技术有限公司',
    sellerTaxNo: '91110000MA009876Y1',
    sellerBank: '中国建设银行股份有限公司北京朝阳支行',
    sellerAccount: '6222020200987654321',
    amountWithoutTax: 300000.00,
    taxAmount: 39000.00,
    totalAmount: 339000.00,
    invoiceType: 'special_vat',
    remarks: 'PRJ2024001 智慧城市规划设计费',
    projectId: 1,
    status: 'paid',
    bankReceiptId: 1,
    source: 'ocr',
    ocrConfidence: 98.2,
    ocrStatus: 'recognized',
    ocrProcessedAt: '2024-01-25T00:00:00Z',
    ocrRawData: null,
    filePath: '/uploads/invoices/invoice_003.pdf',
    createdById: 1,
    createdAt: '2024-01-25T00:00:00Z',
    updatedAt: '2024-01-27T00:00:00Z'
  }
]

export const mockBankReceipts = [
  {
    id: 1,
    receiptNumber: 'BR202401270001',
    transactionDate: '2024-01-27',
    amount: 339000.00,
    currency: 'CNY',
    transactionType: 'transfer',
    payerName: '北京市政府',
    payerAccount: '6216610100001234567',
    payerBank: '中国银行股份有限公司北京分行',
    payeeName: 'XYZ软件技术有限公司',
    payeeAccount: '6222020200987654321',
    payeeBank: '中国建设银行股份有限公司北京朝阳支行',
    paymentPurpose: '智慧城市规划设计费',
    invoiceNo: '202401250001',
    invoiceDate: '2024-01-25',
    projectId: 1,
    contractNumber: 'HT2024001',
    receiptStatus: 'confirmed',
    matchStatus: 'matched',
    verificationStatus: 'verified',
    invoiceId: 3,
    createdById: 1,
    reviewedById: 3,
    verifiedById: 3,
    reviewedAt: '2024-01-27T00:00:00Z',
    verifiedAt: '2024-01-27T00:00:00Z',
    attachmentPath: '/uploads/receipts/receipt_001.pdf',
    attachmentName: '回单_001.pdf',
    attachmentSize: 1024000,
    source: 'manual',
    ocrConfidence: 99.1,
    isDeleted: false,
    createdAt: '2024-01-27T00:00:00Z',
    updatedAt: '2024-01-27T00:00:00Z'
  },
  {
    id: 2,
    receiptNumber: 'BR202401260001',
    transactionDate: '2024-01-26',
    amount: 179345.06,
    currency: 'CNY',
    transactionType: 'transfer',
    payerName: 'XYZ教育集团',
    payerAccount: '6225551234567890',
    payerBank: '招商银行股份有限公司深圳南山支行',
    payeeName: 'XYZ软件技术有限公司',
    payeeAccount: '6222020200987654321',
    payeeBank: '中国建设银行股份有限公司北京朝阳支行',
    paymentPurpose: '设备采购款',
    invoiceNo: '202401260001',
    invoiceDate: '2024-01-26',
    projectId: null,
    contractNumber: null,
    receiptStatus: 'confirmed',
    matchStatus: 'unmatched',
    verificationStatus: 'pending',
    invoiceId: null,
    createdById: 1,
    reviewedById: null,
    verifiedById: null,
    reviewedAt: null,
    verifiedAt: null,
    attachmentPath: '/uploads/receipts/receipt_002.pdf',
    attachmentName: '回单_002.pdf',
    attachmentSize: 850000,
    source: 'email',
    ocrConfidence: 96.8,
    isDeleted: false,
    createdAt: '2024-01-26T00:00:00Z',
    updatedAt: '2024-01-26T00:00:00Z'
  }
]

export const mockTodos = [
  {
    id: 1,
    invoiceId: 1,
    projectId: null,
    financeUserId: 2,
    status: 'pending',
    createdAt: '2024-01-27T00:00:00Z',
    deadline: '2024-01-30T00:00:00Z',
    processedTime: null,
    processorId: null,
    note: null,
    invoice: mockInvoices[0]
  },
  {
    id: 2,
    invoiceId: 2,
    projectId: 3,
    financeUserId: 3,
    status: 'to_pay',
    createdAt: '2024-01-26T00:00:00Z',
    deadline: '2024-01-29T00:00:00Z',
    processedTime: '2024-01-27T00:00:00Z',
    processorId: 3,
    note: '已确认项目归属，等待付款',
    invoice: mockInvoices[1]
  }
]

export const mockEmailConfigs = [
  {
    id: 1,
    emailAddress: 'finance@company.com',
    emailType: 'imap',
    serverAddress: 'imap.company.com',
    port: 993,
    username: 'finance@company.com',
    password: 'encrypted_password',
    isEncrypted: true,
    isEnabled: true,
    lastSyncTime: '2024-01-27T00:00:00Z',
    syncStatus: 'success',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-27T00:00:00Z'
  }
]

export const mockProjectPayments = [
  {
    id: 1,
    projectId: 1,
    amount: 500000.00,
    paymentDate: '2024-01-20',
    paymentMethod: 'bank_transfer',
    payerName: '北京市政府',
    description: '项目首期付款',
    createdById: 1,
    createdAt: '2024-01-20T00:00:00Z'
  },
  {
    id: 2,
    projectId: 1,
    amount: 339000.00,
    paymentDate: '2024-01-27',
    paymentMethod: 'bank_transfer',
    payerName: '北京市政府',
    description: '设计费用付款',
    createdById: 1,
    createdAt: '2024-01-27T00:00:00Z'
  },
  {
    id: 3,
    projectId: 2,
    amount: 150000.00,
    paymentDate: '2024-01-25',
    paymentMethod: 'bank_transfer',
    payerName: 'ABC科技有限公司',
    description: 'ERP系统开发第一期付款',
    createdById: 1,
    createdAt: '2024-01-25T00:00:00Z'
  }
]

// API 函数
// 模拟网络延迟
const delay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms))

// 获取发票详情
export const getInvoiceDetail = async (id) => {
  await delay()
  const invoice = mockInvoices.find(item => item.id === parseInt(id))
  if (!invoice) {
    throw new Error('发票不存在')
  }
  return {
    code: 200,
    message: '获取成功',
    data: invoice
  }
}

// 更新发票状态
export const updateInvoiceStatus = async (id, status) => {
  await delay()
  const invoice = mockInvoices.find(item => item.id === parseInt(id))
  if (!invoice) {
    throw new Error('发票不存在')
  }
  invoice.status = status
  invoice.updatedAt = new Date().toISOString()

  return {
    code: 200,
    message: '状态更新成功',
    data: invoice
  }
}

// 更新发票信息
export const updateInvoice = async (id, data) => {
  await delay()
  const invoice = mockInvoices.find(item => item.id === parseInt(id))
  if (!invoice) {
    throw new Error('发票不存在')
  }

  // 更新发票信息
  Object.assign(invoice, data)
  invoice.updatedAt = new Date().toISOString()

  return {
    code: 200,
    message: '更新成功',
    data: invoice
  }
}

// 删除发票
export const deleteInvoice = async (id) => {
  await delay()
  const index = mockInvoices.findIndex(item => item.id === parseInt(id))
  if (index === -1) {
    throw new Error('发票不存在')
  }

  mockInvoices.splice(index, 1)

  return {
    code: 200,
    message: '删除成功',
    data: null
  }
}

// 发票与项目匹配
export const matchInvoiceToProject = async (invoiceId, projectId) => {
  await delay()
  const invoice = mockInvoices.find(item => item.id === parseInt(invoiceId))
  const project = mockProjects.find(item => item.id === parseInt(projectId))

  if (!invoice) {
    throw new Error('发票不存在')
  }
  if (!project) {
    throw new Error('项目不存在')
  }

  invoice.projectId = parseInt(projectId)
  invoice.projectCode = project.code
  invoice.updatedAt = new Date().toISOString()

  return {
    code: 200,
    message: '匹配成功',
    data: invoice
  }
}