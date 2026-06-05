export class baseFileItem {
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

export class issueIdItem {
  id: string;
  unitCode: string;
}

export class pcInfoItem {
  createBy: string;
  createTime: string;
  updateBy: string;
  updateTime: string;
  sysOrgCode: string;
  delFlag: string;
  attachmentId: string;
  id: string;
  coding: string;
  name: string;
  admPersonCharge: string;
  admPersonChargeDictText: string;
  orgCodeDictText: string;
  notarizeDate: string;
  confirmResult: string;
  confirmMsg: string;

  baseFiles: baseFileItem[];
}

export class RectifyIssueItem {
  createBy: string;
  createTime: string;
  updateBy: string;
  updateTime: string;
  sysOrgCode: string;
  delFlag: string;
  attachmentId: string;
  id: string;
  promiseCloseTime: string;
  rectificationMeasures: string;
  subsequentMeasures: string;
  issueDescribe: string;
  baseFiles: baseFileItem[];

  pcInfo: pcInfoItem[];
}

export class InfoParamItem {
  id: string;
  confirmResult: string;
  confirmMsg: string;
  flawPracticalCloseTime: string;
  currency: string;
  reduceLossesMoney: string;
  baseFiles: baseFileItem[];
  baseFiles1: baseFileItem[];
}

export class ProgressParamItem {
  createBy: string;
  createTime: string;
  updateBy: string;
  updateTime: string;
  sysOrgCode: string;
  delFlag: string;
  attachmentId: string;
  id: string;
  issueId: string;
  evolveExplain: string;
  evolveDate: string;
  rcInfo: string;
  caInfo: string;
  baseFiles: baseFileItem[];
  evolveInfo: evolveInfoItem[];
}

export class evolveInfoItem {
  id: string;
  evolveExplain: string;
  evolveDate: string;
  baseFiles: baseFileItem[];
}

export class ReviewParamItem {
  createBy: string;
  createTime: string;
  updateBy: string;
  updateTime: string;
  sysOrgCode: string;
  delFlag: string;
  attachmentId: string;
  id: string;
  confirmResult: string;
  confirmMsg: string;
  flawPracticalCloseTime: string;
  currency: string;
  reduceLossesMoney: string;
  isNewest: string;
  baseFiles2: baseFileItem[];
  baseFiles3: baseFileItem[];
  baseFiles4: baseFileItem[];
}

/**
 * 表单数据
 */
export class FormData {
  id: string;
  name: string;
  admPersonCharge: string;
  principalPersonCharge: string;
  principalPersonChargeDictText: string;
  supervisoryPersonName: string;
  supervisoryPersonWorkNo: string;
  supervisoryPersonCode: string;
  principalPersonChargeName: string;
  principalPersonWorkNo: string;
  principalPersonCode: string;
  admPersonChargeName: string;
  admPersonChargeWorkNo: string;
  admPersonChargeCode: string;
  orgCodeDictText: string;
  expectCloseTime: string;
  rectifyMsg: string;
  state: string;
  baseFiles: baseFileItem[];
  issueIds: issueIdItem[];

  type: string | number;
  stage: string | number;

  rectifyIssues: RectifyIssueItem[];
  infoParams: InfoParamItem[];

  progressParams: ProgressParamItem[];
  reviewParams5: ReviewParamItem[];
  reviewParams6: ReviewParamItem[];
  reviewParams7: baseFileItem[];
}

export class IssueIdItem {
  id: string;
  unitCode: string;
}
