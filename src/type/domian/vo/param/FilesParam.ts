export interface FilesParam {
  /** 序号 */
  serial: number;
  /** 附件名称 */
  attachmentName?: string;
  /** 创建人 */
  createBy?: string;
  /** 上传部门 */
  uploadDepartment?: string;
  /** 附件 id */
  attachmentId?: string;
  /** 创建日期 */
  createTime?: string; // 或 Date，如果需要处理日期
}
