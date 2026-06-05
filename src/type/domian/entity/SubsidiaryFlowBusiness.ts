import { BaseEntity } from "../../BaseEntity";

/**
 * PO: 业务流程配置历史版本
 * 对应数据库表: subsidiary_flow_business
 */
export class SubsidiaryFlowBusiness extends BaseEntity {
  /** 阶段 */
  stage?: number;

  /** 签批日期开关: 1是, 2否 */
  dateApprovalType?: number;

  /** 必填附件开关: 1是, 2否 */
  requiredReportType?: number;

  /** 必填报告名字 */
  requiredReportName?: string;

  /** 必填附件数量 */
  requiredReportNum?: string;

  /** 参考附件地址 */
  referenceAttachment?: string;

  /** 其他附件开关: 1是, 2否 */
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

  /** 开启选择节点: 1是, 2否 */
  selectNode?: string;

  /** 选择节点json数据 */
  nodeInfo?: string;

  /** 业务id */
  businessId?: number;

  /** 业务存储数据 */
  businessValue?: string;

  /** 状态 1未开始,2正在处理,3提交完成,4跳过,5终止,7逻辑跳过 */
  type?: number;

  /** 退回原因 */
  sendBackMsg?: string;

  /** 业务类型: 1筹建,2变更,3注销 */
  businessType?: string;

  /**
   * 构造函数，可用 Partial 初始化部分字段
   * @param init 初始化对象
   */
  constructor(init?: Partial<SubsidiaryFlowBusiness>) {
    super(init);
    Object.assign(this, init);
  }
}
