export class riskClueDefectConfirmationForm {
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

export class rtMasterItem {
  id: string;
  coding: string;
  name: string;
  flawType: string;
  flawLevel: string;
  expectCloseTime: string;
  controlMatrixId: string;
  kcpInfoId: string;
  sourceId: string;
  prCheckSubId: string;
  processName: string;
  processId: string;
  controlMatrix: string;
  businessDomain: string;
  processOwner: string;
  controlPointName: string;
  controlPointCode: string;
  flawSource: string;
  unitCode: string;
  affectFinancialReport: string;
  financialSubject: string;
  flawDescribe: string;
  currency: string;
  flawMoneyInvolved: string;
  rootCauseAnalysis: string;
  isComplete: string;
  testPerson: string;
  createBy: string;
}

export class cluesInfoItem {
  businessDomain: string;
  createBy: string;
  handleBy: string;
  handleDate: string;
  id: string;
  innerCode: string;
  level4Code: string;
  level4Name: string;
  mainBody: string;
  mainBodyText: string;
  processNodeId: string;
  processNodeName: string;
  riskId: string;
  riskName: string;
  riskRelationId: string | number;
  state: string;
  type: string;
}

export class RtDetailItem {
  cluesInfo: cluesInfoItem[];
  rtMasterList: rtMasterItem[];
}

export class FileItem {
  createBy: string;
  createTime: string;
  updateBy: string;
  updateTime: string;
  sysOrgCode: string;
  delFlag: string;
  id: string;
  fileSize: string;
  attachmentId: string;
  attachmentName: string;
  uploadDepartment: string;
  owner: string;
  ownerType: string;
  stage: string;
}

export class AuditIssueParamsItem {
  createBy: string;
  createTime: string;
  updateBy: string;
  updateTime: string;
  sysOrgCode: string;
  delFlag: string;
  id: string;
  fileSize: string;
  attachmentId: string;
  attachmentName: string;
  uploadDepartment: string;
  owner: string;
  ownerType: string;
  stage: string;
  cluesId: string;
  auditMasterId: string;
  coding: string;
  name: string;
  businessDomain: string;
  riskIndicators: string;
  flawType: string;
  flawLevel: string;
  flawMoneyInvolved: string;
  admPersonCharge: string;
  principalPersonCharge: string;
  issueDiscoverer: string;
  issueDescribe: string;
  rootCauseAnalysis: string;
  rectificationMeasures: string;
  state: string;
  unitCode: string;
  fileList: FileItem[];
}

export class CluesInfoItem {
  businessDomain: string;
  businessDomain_dictText: string;
  createBy: string;
  handleBy: string;
  handleDate: string;
  id: string;
  innerCode: string;
  level4Code: string;
  level4Name: string;
  mainBody: string;
  mainBodyText: string;
  needRectify: string;
  processNodeId: string;
  processNodeName: string;
  riskId: string;
  riskName: string;
  riskRelationId: string;
  state: string;
  type: string;
}

export class AuditDetailItem {
  id: string;
  isAudit: string;
  noNeedReason: string;
  needRectify: string;
  auditIssueParams: AuditIssueParamsItem[];
  cluesInfo: CluesInfoItem[];
}
