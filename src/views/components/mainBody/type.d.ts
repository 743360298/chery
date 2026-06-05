import type { ItemType as InventoryItemType } from '../inventory/type';
import type { HandleType, HandleStatus } from '../detect/type';

export type RiskWarningLevel = 'high' | 'medium' | 'low';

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
  relatedRisk: Partial<InventoryItemType>;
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
  riskListRiskWarningLevel: RiskWarningLevel;
  /** 风险发生单位性质 0: 子公司, 1: 作战单元 */
  unitNature: 0 | 1;
  /** 单据状态 */
  status: 'NOT_STARTED' | 'SUBMITTED' | 'HANDLED' | 'CLOSED';
  businessDomain: string;
  department: string; // 入参用
  riskDate: string;
  riskWarningLevel: RiskWarningLevel;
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
  mainBody: string;
  mainBodyType: InventoryItemType['mainBodyType'];

  // 模型预警详情
  id: string;
  riskName: string;
  warningLevel: RiskWarningLevel;
  riskDate: string;
  mainBodyType: InventoryItemType['mainBodyType'];
  mainBody: string;
  level4Name: string;
  level1Code: string;
  level2Code: string;
  level3Code: string;
  businessDomain: string;
  riskWarningLevel: RiskWarningLevel;
  description: string;
  batchId: string;
}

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
  leaf: boolean;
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
