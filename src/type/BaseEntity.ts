// BaseEntity.ts
export class BaseEntity {
  /** 主键 */
  id?: number;

  /** 创建人 */
  createBy?: string;

  /** 创建日期，格式 yyyy-MM-dd HH:mm:ss */
  createTime?: string;

  /** 更新人 */
  updateBy?: string;

  /** 更新日期，格式 yyyy-MM-dd HH:mm:ss */
  updateTime?: string;

  /** 所属部门 */
  sysOrgCode?: string;

  /** 删除字段 0 正常, 1 删除 */
  delFlag?: number = 0;

  constructor(init?: Partial<BaseEntity>) {
    Object.assign(this, init);
  }
}
