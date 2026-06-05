import { BasicColumn } from '@/components/Table';
import { useI18n } from '@/hooks/web/useI18n';
import { FormSchema } from '@/components/Form';
import { reactive } from 'vue';
import type { SodFormData } from './type';
import { SodState } from './enum';
import { render } from '@/utils/common/renderUtils';
import { getDictItemsFromCache } from '@/utils/dict';

const { t } = useI18n();

/**
 * 创建初始化的表单状态
 */
export function createFormState(): SodFormData {
  return {
    id: 0, // 主键ID
    coding: '', // SOD编号
    name: '', // SOD名称
    status: SodState.DRAFT, // 状态
    duties: [], // 职责列表（每个职责内部包含 conflictDuties）
    createBy_dictText: '', // 创建人
    createTime: '', // 创建时间
    sysOrgCode_dictText: '', // 创建人部门
  };
}

/**
 * 创建响应式表单状态
 */
export function useFormState() {
  return reactive<SodFormData>(createFormState());
}

/**
 * SOD 列表数据
 */
export const sodColumns: BasicColumn[] = [
  {
    title: t('main.index.SOD编号'),
    align: 'center',
    dataIndex: 'coding',
    ellipsis: true,
    width: 200,
    fixed: 'left',
  },
  {
    title: t('main.index.SOD名称'),
    align: 'center',
    dataIndex: 'name',
    ellipsis: true,
    width: 'auto',
  },
  {
    title: t('main.index.状态'),
    align: 'center',
    dataIndex: 'status',
    ellipsis: true,
    width: 120,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('kcp_status'));
    },
  },
  {
    title: t('main.index.创建人'),
    align: 'center',
    dataIndex: 'createBy_dictText',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.index.创建时间'),
    align: 'center',
    dataIndex: 'createTime',
    ellipsis: true,
    width: 180,
  },
];

/**
 * SOD 搜索表单配置
 */
export const sodSearchFormSchemas: FormSchema[] = [
  {
    field: 'name',
    label: t('main.index.SOD名称'),
    component: 'Input',
    colProps: { span: 8 }, // 占一行中的8个长度，一共24个长度
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'coding',
    label: t('main.index.SOD编号'),
    component: 'Input',
    colProps: { span: 8 }, // 占一行中的8个长度，一共24个长度
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'status',
    label: t('main.index.状态'),
    component: 'Select',
    colProps: { span: 8 }, // 占一行中的8个长度，一共24个长度
    componentProps: {
      options: getDictItemsFromCache('kcp_status'),
      placeholder: t('main.index.请选择'),
    },
  },
  {
    field: 'createBy',
    label: t('main.index.创建人'),
    component: 'JSelectUser',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请选择'),
      rowKey: 'username', // 返回账号
      labelKey: 'realname', // 显示真实姓名
      multiple: false, // 不支持多选（输入框）
      isRadioSelection: true, // 单选（对话框）
      showButton: false,
    },
  },
  {
    field: 'createTime',
    label: t('main.index.创建时间'),
    component: 'RangePicker',
    colProps: { span: 8 },
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
      placeholder: [t('main.index.开始日期'), t('main.index.结束日期')],
      style: { width: '100%' },
    },
  },
];

// 表格列配置
export const dutyColumns: BasicColumn[] = [
  {
    title: t('main.index.职责代码'),
    dataIndex: 'code',
    key: 'code',
    width: 100,
    align: 'center',
  },
  {
    title: t('main.index.职责名称'),
    dataIndex: 'name',
    key: 'name',
    width: 300,
    align: 'center',
  },
  {
    title: t('main.index.说明'),
    dataIndex: 'dutyExplain',
    key: 'dutyExplain',
    align: 'center',
  },
  {
    title: '',
    key: 'action',
    width: 80,
    align: 'center',
  },
];
