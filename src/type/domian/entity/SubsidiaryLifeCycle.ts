import { BaseEntity } from "../../BaseEntity";

/**
 * PO: 子公司模块-生命周期
 * 对应数据库表: subsidiary_life_cycle
 */
export class SubsidiaryLifeCycle extends BaseEntity {
  /** 业务id */
  businessId?: string;

  /** 阶段名称 */
  flowSmallStage?: string;

  /** 阶段所属大模块 */
  flowBigStage?: string;

  /** 业务类型: 1筹建, 2变更, 3注销 */
  businessType?: string;

  /** 业务状态: 1未开始, 2正在处理, 3提交完成, 4跳过, 5终止, 6完成(结束), 7逻辑跳过 */
  businessState?: string;

  /** 序号 */
  serial?: number;

  /** 是否命中 */
  hit?: boolean;

  /**
   * 构造函数，可用 Partial 初始化部分字段
   * @param init 初始化对象
   */
  constructor(init?: Partial<SubsidiaryLifeCycle>) {
    super(init);
    Object.assign(this, init);
    if (this.delFlag === undefined) this.delFlag = 0;
  }
}
