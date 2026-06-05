import { FilesParam } from './FilesParam';

export interface SubsidiaryFlowParam {
  /** 签批日期数据 */
  dateApproval?: string;

  /** 必填附件 url 集合 */
  requiredReport?: FilesParam[];

  /** 其他附件开关 url 集合 */
  otherAttachments?: FilesParam[];

  /** 选择节点 json 数据 value 1是2否 */
  nodeInfo?: Record<string, string>;

  /** 状态 2正在处理,3提交完成,4跳过,5终止,6退回 */
  type?: number;

  /** 退回原因-不是退回不用填写 */
  sendBackMsg?: string;

  /** 业务处理意见 */
  businessOpinion?: string;

  /** 业务类型 1筹建,2变更,3注销 */
  businessType?: string; // 默认值可以在初始化对象时设置为 "1"
}
