import { computed, ref, type ComputedRef } from 'vue';
import { useI18n } from '@/hooks/web/useI18n';
import type { BasicColumn } from '@/components/Table';

export interface OperationRecord {
  id: number | string;
  stage: string;
  createName?: string;
  operator?: string;
  sysOrgCodeName?: string;
  department?: string;
  operationType?: string;
  action?: string;
  createTime?: string;
  time?: string;
}

/**
 * 操作记录 composable
 * @param operationRecords 操作记录数据源（响应式）
 * @returns 操作记录相关的计算属性和方法
 */
export function useOperationRecords(operationRecords: ComputedRef<OperationRecord[]>, module: string) {
  const { t } = useI18n();

  // 操作记录分页
  const operationCurrentPage = ref(1);
  const operationPageSize = ref(5);

  // 分页后的操作记录
  const paginatedOperationRecords = computed(() => {
    const records = operationRecords.value;
    const start = (operationCurrentPage.value - 1) * operationPageSize.value;
    const end = start + operationPageSize.value;
    return records.slice(start, end);
  });

  // 分页配置 - 完全符合ant-design-vue的Pagination组件要求
  const operationPagination = computed(() => ({
    current: operationCurrentPage.value,
    pageSize: operationPageSize.value,
    total: operationRecords.value.length,
    // 确保分页大小始终可切换，不受任何条件影响
    showSizeChanger: true,
    // 启用页码跳转功能 - 对象形式配置以确保功能生效
    showQuickJumper: true,
    // 显示页码总数
    // showTotal: (total: number) => `t('main.rt.共') ${total} t('main.rt.条')`,
    showTotal: (total) => t('component.table.total', { total }),
    // 页码大小选项
    pageSizeOptions: ['5', '10', '20', '50'],
    // 确保分页控件可用
    disabled: false,
    // 页码变化时的回调
    onChange: (page: number) => {
      operationCurrentPage.value = page;
    },
    // 分页大小变化时的回调
    onShowSizeChange: (_current: number, size: number) => {
      operationPageSize.value = size;
      operationCurrentPage.value = 1; // 改变分页大小时重置到第一页
    },
  }));

  // 操作记录列定义
  const operationColumns = computed<BasicColumn[]>(() => [
    {
      title: t('main.rt.序号'),
      dataIndex: 'index',
      width: 80,
      align: 'center',
      customRender: ({ index }: { index: number }) => index + 1,
    },
    {
      title: t('main.rt.阶段'),
      dataIndex: 'stage',
      align: 'center',
      customRender: ({ text }) => {
        return text ? t(`main.${module}.${text}`) : '';
      },
    },
    {
      title: t('main.rt.操作人'),
      dataIndex: 'createName',
      align: 'center',
    },
    {
      title: t('main.rt.部门'),
      dataIndex: 'sysOrgCodeName',
      align: 'center',
    },
    {
      title: t('main.rt.操作'),
      dataIndex: 'operationType',
      align: 'center',
    },
    {
      title: t('main.rt.时间'),
      dataIndex: 'createTime',
      align: 'center',
    },
  ]);

  return {
    operationColumns,
    paginatedOperationRecords,
    operationPagination,
  };
}
