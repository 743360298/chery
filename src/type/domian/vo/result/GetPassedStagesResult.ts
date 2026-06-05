export interface GetPassedStagesResult {
  /** 主键 */
  id?: number;
  /** 创建人 */
  createBy?: string;
  /** 创建日期 */
  createTime?: string; // 或 Date
  /** 更新人 */
  updateBy?: string;
  /** 更新日期 */
  updateTime?: string; // 或 Date
  /** 所属部门 */
  sysOrgCode?: string;
  /** 阶段 */
  stage?: number;
  /** 签批日期开关 */
  dateApprovalType?: number;
  /** 必填附件开关 */
  requiredReportType?: number;
  /** 必填报告名字 */
  requiredReportName?: string;
  /** 必填附件数量 */
  requiredReportNum?: string;
  /** 参考附件地址 */
  referenceAttachment?: string;
  /** 其他附件开关 */
  otherAttachmentsType?: number;
  /** 其他附件数量 */
  otherAttachmentsNum?: string;
  /** 审批人员 */
  assessingOfficer?: string;
  /** 审批角色 */
  approvalRole?: string;
  /** 流程名字 */
  flowName?: string;
  /** 是否还可以编辑业务数据 */
  redact?: string;
  /** 开启选择节点 */
  selectNode?: string;
  /** 选择节点 json 数据 */
  nodeInfo?: string;
  /** 业务存储数据 */
  businessValue?: Record<string, any>;
  /** 状态 1未保存,2保存,3提交,4被退回 */
  type?: number;
  /** 退回原因 */
  sendBackMsg?: string;
  /** 是否有权限 保存/提交 */
  submit?: boolean;
}
