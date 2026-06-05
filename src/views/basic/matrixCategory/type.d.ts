export interface MatrixCategoryFormData {
  id: string | number;
  categoryName: string;
  categoryCode: string;
  ruleId: string | number;
  sodId: string | number;
  ruleName?: string;
  sodName?: string;
  createBy_dictText?: string;
  sysOrgCode_dictText?: string;
  createTime?: string;
  flag?: boolean;
}
