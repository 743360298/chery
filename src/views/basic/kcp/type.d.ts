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
export interface KcpFormData {
  samplingName: string;
  samplingId: string;
  samplingType: string | number;
  /** 主键ID */
  id: number;
  /** 内控矩阵ID */
  matrixId: string;
  /** 内控矩阵名称 */
  matrixName?: string;
  /** 控制点编号 */
  controlPointCode: string;
  /** 控制点名称 */
  controlPointName: string;
  /** 是否关键控制点 1-是 2-否 */
  isKeyControlPoint: number;
  /** 测试场景 */
  testScenario: string;
  /** 相关系统 */
  relatedSystem: string;
  /** 责任部门（orgCode） */
  responsibleDepartment: string;
  /** 责任部门名称 */
  responsibleDepartment_dictText: string;
  /** 责任部门ID */
  responsibleDepartmentId?: string;
  /** 控制类型 */
  controlType: string;
  /** 生效日期 */
  effectiveDate: string;
  /** 创建人 */
  createBy_dictText?: string;
  /** 创建人部门 */
  sysOrgCode_dictText?: string;
  /** 状态 1-启用 2-禁用 3-草稿 */
  status: number;
  /** 是否影响财务报表 1-是 2-否 */
  isImpactFinancialReport: string;
  /** 财务科目 */
  financialSubject: string;
  /** 控制频率 */
  controlFrequency: string;
  /** 内部测试程序 */
  internalTestProcedure: string;
  /** 控制活动 */
  controlActivities: string;

  /** 业务领域 */
  businessDomain: string;
  /** 流程ID */
  processNodeId: string;
  /** 流程名称 */
  processName: string;
  /** 流程层级 */
  processLevel: string;
  /** 业务成功要素 */
  businessSuccessFactors: string;

  /** 风险ID */
  riskId: string;
  /** 风险名称 */
  riskPointName: string;
  /** 风险层级 */
  riskLevel: string;
  /** 风险描述 */
  riskDescription: string;
  /** 风险编码 */
  riskPointCode: string;

  /** 内控制度文件列表 */
  internalControlDocs?: InternalControlFile[];
  /** 内控制度文件ID列表（提交给后端） */
  internalControlDocIds?: number[];

  /** 控制文档列表 */
  controlDocs?: InternalControlFile[];
  /** 控制文档ID列表（提交给后端） */
  controlDocIds?: number[];

  /** 内控测试说明 */
  internalControlDesc?: string;

  riskList: RiskItem[];
  riskIds: string;
}

export interface KcpImportData {
  /** 内控矩阵ID或分类编码 */
  value: string;
  /** 内控矩阵名称或分类名称 */
  label: string;
}

/**
 * 字典返回数据类型定义
 */
export interface KcpImportItem {
  /** 值 */
  value: string;
  /** 标签 */
  label: string;
  /** 文本 */
  text: string;
}

/**
 * 风险信息
 */
export interface RiskItem {
  description: string;
  id: string;
  level3Code: string;
  level4Code: string;
  level4Name: string;
  levelText: string;
  mainBody: string;
  mainBodyText: string;
  mainBodyType: string;
}
