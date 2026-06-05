/**
 * 内控文件类型定义
 */
export interface InternalControlFile {
  /** 文件ID（表格行唯一标识） */
  id?: number;
  /** 文件ID（提交给后端） */
  fileId?: number;
  /** 内控制度名称 */
  fileName: string;
  /** 文件类型（后缀） */
  suffix?: string;
  /** 文件类型（兼容旧字段） */
  fileType?: string;
  /** 文件大小 */
  fileSize: string;
  /** 文件URL */
  fileUrl: string;
  /** 关联人 */
  associatedBy?: string;
  /** 关联时间 */
  associatedTime?: string;
}

/**
 * KCP 控制点数据类型定义
 */
export type RTStepKey = 'initiate' | 'assign' | 'analysis' | 'measure' | 'execution' | 'acceptance' | 'closure';

export interface RTStepState {
  /** 整改发起 */
  initiate: Record<string, any>;
  /** 整改分配 */
  assign: Record<string, any>;
  /** 根因分析 */
  analysis: Record<string, any>;
  /** 整改措施 */
  measure: Record<string, any>;
  /** 整改执行 */
  execution: Record<string, any>;
  /** 整改验收 */
  acceptance: Record<string, any>;
  /** 整改结束 */
  closure: Record<string, any>;
}

export interface RTFormData {
  /** 主键ID */
  id: string;
  /** 步骤数据 */
  steps: RTStepState;
  processNodeId: string;
  state: string;
  affectFinancialReport: string;
  flawDescribe: string;
  coding: string;
  name: string;
  flawType: string;
  flawLevel: string;
  flawSource: string;
  regionName: string;
  countryName: string;
  companyName: string;
  unitName: string;
  businessDomain: string;
  processName: string;
  followUp: string;
  followUpDept: string;
  stage: string;
  expectCloseTime: string;
  promiseCloseTime: string;
  reCheckStage: string;
  oaState: string;
  createBy: string;
  createTime: string;
  sysOrgCode_dictText?: string;
}

/** 字典列表类型定义 */
export interface RTFormQueryData {
  /** 字典文本 */
  text: string;
  /** 字典名称 */
  label: string;
  /** 字典代码 */
  value: string;
}

/**
 * 样本
 */
export class SampleDataItem {
  id: string;
  rtTaskId: string;
  rtKcpInfoId: string;
  referenceNumber: string;
  name: string;
  currency: string;
  amount: string;
  explanation: string;
}
export class SamplingItem {
  createBy: string;
  createTime: string;
  updateBy: string;
  updateTime: string;
  sysOrgCode: string;
  delFlag: string;
  id: string;
  schemeCode: string;
  schemeName: string;
  controlFrequency: string;
  assumedSampleCount: string;
  sampleCount: string;
  currency: string;
  maxAmount: string;
  minAmount: string;
  symbols: string;
  status: string;
}
/* eslint-disable */
export class RtKcpInfoGradeResult {
  id: string = '';
  rtMasterId: string = '';
  rtCheckId: string = '';
  rtKcpInfoId: string = '';
  obey: string = '';
  testDoc: string = '';
  msg: string = '';
  samplingType: string = '';
  samplingNum: string = '';
  samplingId: string = '';
  samplingFileName: string = '';
  samplingFile: string = '';
  isSample: string = '';
  sampling: SamplingItem[] = [];
}
export class RtKcpInfo {
  processName: string;
  controlMatrix: string;
  controlMatrixId: string;
  businessDomain: string;
  controlPointName: string;
  controlPointCode: string;
  kcpInfoId: string;
  samplingId: string;
  samplingType: string;
}
/**
 * 执行测试
 */
export class ExecuteTestsFormData {
  rtCheckId: string;
  rtKcpInfoId: string;

  samplingType: string;
  samplingNum: string;
  samplingId: string;
  samplingFileName: string;
  samplingFile: string;
  isSample: string;
  obey: string;
  testDoc: string;

  rtKcpInfo: RtKcpInfo[];
  rtKcpInfoGradeResult: RtKcpInfoGradeResult[];
  sampleList: SampleDataItem[];
}
