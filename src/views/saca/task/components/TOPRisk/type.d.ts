import { searchSchemas } from './data';
import { SearchFieldsToParams } from '../report/type';

export interface ItemType {
  id: string;
  /**
   * 主体类型
   * region: 大区/地区部
   * country: 国家
   * subsidiary: 子公司
   * unit: 作战单元
   */
  mainBodyType: 'region' | 'country' | 'subsidiary' | 'unit';

  /**
   * 智能标签
   * internal: 内控
   * compliance: 合规
   * risk: 风险
   */
  responsibleTag: 'internal' | 'compliance' | 'risk';

  /**
   * TOP关注类型
   * annual: 年度
   * region: 大区/地区部
   * role: 职能
   */
  topAttentType: 'annual' | 'region' | 'role';
  strategyType: 10 | 20 | 30 | 40;
  strategyTypes: (10 | 20 | 30 | 40)[];
  internalProcess: string;
  responsiblePerson: string;
  responsibleDepartment: string;
  regionDepartment: string;
  riskWarningLevel: string;
  riskWarningLevel_dictText: string;
  level4Name: string;
  businessDomain: string;
  mainBodies: string[];
  mainBody: string;
  businessDomain: string;
  businessDomain_dictText: string;
  level123Code: string;
  level1Code: string;
  level1Code_dictText: string;
  level2Code: string;
  level2Code_dictText: string;
  level3Code: string;
  level3Code_dictText: string;
  level4Code: string;
  level4Name: string;
  internalProcess: string;
  responsiblePerson: string;
  responsibleDepartment: string;
  isExecutiveAttent: 1 | 2;
  handlingDepartment: string;
  handlingDepartments: string[];
  handlingCcDepartment: string;
  handlingCcDepartments: string[];
  improvementObjective: string;
  createBy: string;
  createTime: string;
  updateTime: string;
  description: string;
  defenseInfos: {
    level: number;
    seq: number;
    department: string;
    subsidiary: string;
    controlMeasures: string;
    formulatedBy: string;
    formulatedByOrg: string;
    riskStrategyStoreId: string;
    id: string;
    rowKey?: string;
  }[];
}

export type searchParams = SearchFieldsToParams<typeof searchSchemas, ItemType> & {
  pageNo: number;
  pageSize: number;
  level1Code: string;
  level2Code: string;
  level3Code: string;
  mainBody: string;
  // split
  updateTimeStart: string;
  updateTimeEnd: string;
  createTimeStart: string;
  createTimeEnd: string;
};

export type SaveOrUpdateParams = Pick<
  ItemType,
  | 'mainBodyType'
  | 'mainBody'
  | 'businessDomain'
  | 'level1Code'
  | 'level2Code'
  | 'level3Code'
  | 'level4Code'
  | 'level4Name'
  | 'riskWarningLevel'
  | 'internalProcess'
  | 'responsiblePerson'
  | 'responsibleDepartment'
  | 'topAttentType'
  | 'responsibleTag'
  | 'isExecutiveAttent'
  | 'handlingDepartment'
  | 'handlingCcDepartment'
  | 'strategyType'
  | 'improvementObjective'
> & { id?: string };
