import { useI18n } from '@/hooks/web/useI18n';
import type { BasicColumn } from '@/components/Table';
import type { FormSchema } from '@/components/Table';
import { getDictItemsFromCache } from '@/utils/dict';

const { t } = useI18n();

export const columns: BasicColumn[] = [
  {
    title: t('main.index.指标编码'),
    align: 'center',
    dataIndex: 'coding',
    ellipsis: true,
    width: 180,
  },
  {
    title: t('main.index.指标名称'),
    align: 'center',
    dataIndex: 'name',
    ellipsis: true,
    width: 220,
  },
  {
    title: t('main.index.归口部门'),
    align: 'center',
    dataIndex: 'deptIds',
    ellipsis: true,
    width: 180,
    customRender: ({ record }) => {
      const names = record.deptNames;
      if (Array.isArray(names)) {
        return names.join(',');
      }
      if (typeof names === 'string' && names) {
        return names;
      }
      const ids = record.deptIds;
      if (Array.isArray(ids)) {
        return ids.join(',');
      }
      if (typeof ids === 'string' && ids) {
        return ids;
      }
      return '';
    },
  },
  {
    title: t('main.index.统计频次'),
    align: 'center',
    dataIndex: 'frequency_dictText',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.index.指标说明'),
    align: 'center',
    dataIndex: 'indicatorDesc',
    ellipsis: true,
    width: 220,
  },
  {
    title: t('main.index.指标口径'),
    align: 'center',
    dataIndex: 'calcFormula',
    ellipsis: true,
    width: 220,
  },
  {
    title: t('main.basic.状态'),
    align: 'center',
    dataIndex: 'status',
    ellipsis: true,
    width: 120,
    customRender: ({ text }) => {
      if (text === '1' || text === 1) {
        return t('main.basic.启用');
      }
      if (text === '2' || text === 2) {
        return t('main.basic.禁用');
      }
      return text ?? '';
    },
  },
];

export const formSchema: FormSchema[] = [
  {
    field: 'coding',
    label: t('main.index.指标编码'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'name',
    label: t('main.index.指标名称'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'deptIds',
    label: t('main.index.归口部门'),
    component: 'JSelectDept',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请选择'),
      rowKey: 'orgCode',
      showButton: false,
      multiple: true,
    },
  },
  {
    field: 'frequency',
    label: t('main.index.统计频次'),
    component: 'Select',
    colProps: { span: 8 },
    componentProps: {
      options: getDictItemsFromCache('nk_indicator_frequency') || [],
      placeholder: t('main.index.请选择'),
    },
  },
  {
    field: 'indicatorDesc',
    label: t('main.index.指标说明'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'calcFormula',
    label: t('main.index.指标口径'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
];
