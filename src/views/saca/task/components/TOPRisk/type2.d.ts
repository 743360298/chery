import type { ItemType as InventoryItemType } from '../inventory/type';
import { searchSchemas } from './data';
import type { HandleType, HandleStatus } from '../detect/type';

export type SearchFieldsToParams<T extends FormSchema[], ItemType extends Record<string, unknown>> = {
  [key in T[number]['field']]: unknown extends ItemType[key] ? string : ItemType[key];
};

export interface ItemType extends DisposalDetailType {
  id: string;
  /** 风险发生大区/地区部 */
  regionDepartment: string;
  /** 风险发生子公司 */
  subsidiary: string;
  /** 风险发生作战单元 */
  unit: string;
  /** 风险发生部门 */
  department: string;
  /** 上报事项描述 */
  riskDescription: string;
  /** 关联四级风险点（即清单库） */
  relatedRisk: InventoryItemType;
  /** 关联四级风险点关联ID */
  riskListId: string;
  isSubmit: boolean;
  riskCode: string;
  riskName: string;
  riskType: 'inner' | 'outer';
  createTime: string;
  createBy: string;
  createBy_dictText: string;
  sysOrgCode_dictText: string;
  riskListRiskWarningLevel: 'high' | 'medium' | 'low';
  /** 风险发生单位性质 0: 子公司, 1: 作战单元 */
  unitNature: 0 | 1;
  /** 单据状态 */
  status: 'NOT_STARTED' | 'SUBMITTED' | 'HANDLED' | 'CLOSED';
  businessDomain: string;
  department: string; // 入参用
  riskDate: string;
  riskWarningLevel: 'high' | 'medium' | 'low';
  // 详情接口补充
  level4Name: string;
  level1Code_dictText: string;
  level2Code_dictText: string;
  level3Code_dictText: string;
  riskListRiskWarningLevel_dictText: string;
  riskListBusinessDomain_dictText: string;
  riskListDescription: string;
  // 处置详情接口补充
  baseFiles: Attachment[];
}

export type SearchParams = SearchFieldsToParams<typeof searchSchemas, ItemType> & {
  pageNo: number;
  pageSize: number;
  riskDate: `${string},${string}`;
  riskDateStart: string;
  riskDateEnd: string;
  status: ItemType['status'];
  createBy: string;
  createByOrgCode: string;
  riskType: ItemType['riskType'];
  businessDomain: string;
};

export interface Attachment {
  attachmentName: string;
  attachmentId: string;
  createBy: string;
  createTime: Date;
  uploadDepartmentDictText: string;
  uploadDepartment: string;
}

export interface Option {
  text: string;
  value: string | number;
  children?: Option[];
}

export interface RegOrgNode extends Option {
  key: string;
  title: string;
  code: string;
  unitCode: string;
  depth: number;
  parentId?: string | null;
  type: number;
  children?: RegOrgNode[];
}

export interface DisposalDetailType {
  riskEventCode: string;
  riskEventName: string;
  /** 1制定 2跟进 3结果 4完成 */
  processingStage: 1 | 2 | 3 | 4;
  reviewDescription: string;
  handleType: HandleType;
  handleStatus: HandleStatus;
  handleBy: string;
  riskCloseTime: string;
  description: string;
}
