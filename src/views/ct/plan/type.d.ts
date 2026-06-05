export const STATUS_ENABLED = 1;

export class InControDocList {
  id: string;
  fileName: string;
  fileSize: string;
  suffix: string;
  fileType: string;
  url: string;
  uploadBy: string;
  uploadTime: string;
  browseCount: string;
  downCount: string;
}

export class Testers {
  id: string;
  username: string;
  realname: string;
  orgCode: string;
  orgCodeDictText: string;
  roleCode: string;
  avatar: string;
  email: string;
  status: string;
  delFlag: string;
}

/**
 * 测试人员信息
 */
export class TesterInfoDataItem {
  regionName: string;
  countryName: string;
  companyName: string;
  unitKey: string;
  unitName: string;
  brandCode: string;
  brandName: string;
  tester: Testers;
}

/**
 * 关联控制点列表
 */
export class KcpInfoList {
  ctMasterId: string;
  processName: string;
  controlPointCode: string;
  controlPointName: string;
  isKeyControlPoint: string;
  docIdList: string;
  internalControlDesc: string;
  testScenario: string;
  controlActivities: string;
  internalTestProcedure: string;
  businessDomain: string;
  inControDocList: InControDocList[];
}

/**
 * 样本
 */
export class SampleDataItem {
  ctMasterId: string;
  theirUnit: string;
  referenceNumber: string;
  name: string;
  currency: string;
  maxAmount: string;
  minAmount: string;
  explanation: string;
}
// CT测试
export class CtMaster {
  createBy: string;
  createTime: string;
  updateBy: string;
  updateTime: string;
  sysOrgCode: string;
  delFlag: string;
  id: string;
  coding: string;
  name: string;
  testStartTime: string;
  testEndTime: string;
  planStartTime: string;
  planEndTime: string;
  state: string;
  oaState: string;
  oaMsg: string;
  samplingType: string;
  samplingNum: string;
  samplingId: string;
  samplingFile: string;
  samplingFileName: string;
  autoTime: string;
  reports: string;
}

export class CtTestPersonnelResult {
  id: string;
  ctMasterId: string;
  regionName: string;
  countryName: string;
  companyName: string;
  unitName: string;
  pcControlPersonName: string;
  pcControlPerson: Testers[];
}

export class CtKcpInfo {
  id: string;
  ctMasterId: string;
  processName: string;
  controlPointCode: string;
  controlPointName: string;
  isKeyControlPoint: string;
  docIdStr: string;
  internalControlDesc: string;
  testScenario: string;
  controlActivities: string;
  internalTestProcedure: string;
  businessDomain: string;
  isImpactFinancialReport: string;
  inControDocList: InControDocList[];
}

export class CtKcpInfoGradeDetailResults {
  id: string;
  type: string;
  ctTaskId: string;
  ctKcpInfoId: string;
  ctTaskRejectId: string;
  obey: string;
  testDoc: string;
  satisfactionScore: string;
  ripenessScore: string;
  msg: string;
  bcReCheck: string;
  bcReCheckMsg: string;
  collectinHistory: string;
  ctKcpInfo: CtKcpInfo[];
}
export class RtMasterFromOtherAddParams {
  coding: string;
  name: string;
  flawType: string;
  flawLevel: string;
  expectCloseTime: string;
  flawSource: string;
  sourceId: string;
  kcpInfoId: string;
  prCheckSubId: string;
  processMatrixId: string;
  unitCode: string;
  affectFinancialReport: string;
  financialSubject: string;
  flawDescribe: string;
  currency: string;
  flawMoneyInvolved: string;
  rootCauseAnalysis: string;
  processId: string;
  processName: string;
  businessDomain: string;
  processOwner: string;
  testPerson: string;
  createBy: string;
}

export class FlawList {
  coding: string;
  name: string;
  flawType: string;
  flawLevel: string;
  expectCloseTime: string;
  controlMatrixId: string;
  kcpInfoId: string;
  processName: string;
  controlMatrix: string;
  businessDomain: string;
  controlPointName: string;
  controlPointCode: string;
  affectFinancialReport: string;
  flawDescribe: string;
  financialSubject: string;
  currency: string;
  flawMoneyInvolved: string;
  rootCauseAnalysis: string;
}

// 测试复核
export class LatestReject {
  id: string;
  ctTaskId: string;
  rejectType: string;
  rejectMsg: string;
  collectinHistory: string;
  createBy: string;
  createTime: string;
  kcpInfoGradeList: CtKcpInfoGradeDetailResults[];
}
/**
 * 表单状态
 */
export class FormData {
  coding: string;
  name: string;
  testStartTime: string;
  testEndTime: string;
  planStartTime: string;
  planEndTime: string;
  state: string = STATUS_ENABLED;
  oaState: string;
  oaMsg: string;
  samplingType: string;
  samplingNum: string;
  samplingId: string;
  samplingFile: string;
  samplingFileName: string;
  autoTime: string;
  reports: string;
  planDescription: string;
  responsibilities: TesterInfoDataItem[];
  kcpInfoList: KcpInfoList[];
  sampleList: SampleDataItem[];

  // CT测试
  ctMaster: CtMaster[];
  ctTestPersonnelResult: CtTestPersonnelResult[];
  ctKcpInfoGradeDetailResults: CtKcpInfoGradeDetailResults[];
  ctKcpInfoGradeEditParams: CtKcpInfoGradeDetailResults[];
  rtMasterFromOtherAddParams: RtMasterFromOtherAddParams[];
  flawNum: string;
  conclusion: string;
  flawList: RtMasterFromOtherAddParams[];

  abnormalExplanation: string;

  // 测试复核
  latestReject: LatestReject[];

  needRectify: string;
  cluesId: string;
}

const createDefaultTester = (): Testers => ({
  id: '',
  username: '',
  realname: '',
  orgCode: '',
  orgCodeDictText: '',
  roleCode: '',
  avatar: '',
  email: '',
  status: '',
  delFlag: '',
});

export const createLatestReject = (): LatestReject => ({
  id: '',
  ctTaskId: '',
  rejectType: undefined,
  rejectMsg: '',
  collectinHistory: '',
  createBy: '',
  createTime: '',
  kcpInfoGradeList: [],
});

/** 执行测试 **/
export class ctTaskSamplingItem {
  createBy: string;
  createTime: string;
  updateBy: string;
  updateTime: string;
  sysOrgCode: string;
  delFlag: string;
  id: string;
  ctTaskId: string;
  ctKcpInfoId: string;
  samplingType: string;
  samplingNum: string;
  samplingId: string;
  samplingFileName: string;
  samplingFile: string;
}

// export class CtTaskSampling {
//   samplingType: string;
//   samplingNum: string;
//   samplingId: string;
//   samplingFileName: string;
//   samplingFile: string;
// }

export class CtSampleItem {
  id: string;
  ctTaskId: string;
  ctKcpInfoId: string;
  referenceNumber: string;
  name: string;
  currency: string;
  amount: string;
  explanation: string;
}
export class CtKcpInfoExecuteItem {
  id: string;
  flawNum: string;
  obey: string;
  testDoc: string;
  msg: string;
  isSample: string;
  samplingType: string;
  samplingNum: string;
  samplingId: string;
  samplingFileName: string;
  samplingFile: string;
}
export class sampling {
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
export class CtKcpInfoItem {
  id: string;
  processName: string;
  internalTestProcedure: string;
  internalControlDesc: string;
  controlMatrix: string;
  controlMatrixId: string;
  businessDomain: string;
  controlPointName: string;
  controlPointCode: string;
  kcpInfoId: string;
  samplingId: string;
  samplingType: string;
  sampling: sampling[];
}

export class ExecuteTestsFormData {
  ctTaskId: string;
  ctKcpInfoId: string;
  flawNum: string;
  obey: string;
  testDoc: string;
  testDescription: string;
  msg: string;
  isSample: string;
  samplingType: string;
  samplingNum: string;
  samplingId: string;
  samplingFileName: string;
  samplingFile: string;
  rtMasterFromOtherAddParams: RtMasterFromOtherAddParams[];
  sampleList: SampleItem[];
  baseFiles: BaseFiles[];
  ctKcpInfo: CtKcpInfoItem[];
  ctSampleList: CtSampleItem[];
  ctKcpInfoExecute: CtKcpInfoExecuteItem[];
}
