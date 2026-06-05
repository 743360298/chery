/**
 * 测试人员信息
 */
export interface TesterInfoDataItem {
  key: number;
  createBy: string;
  createTime: string;
  attachmentName: string;
  uploadDepartment: string;
  attachmentId: string;

  name: string;
  borrow: number;
  repayment: number;
}

/**
 * 样本
 */
export interface SampleDataItem {
  name: string;
}

export interface FormData {
  /** 主键ID */
  id?: number;
}
