import { useI18n } from '@/hooks/web/useI18n';

import { BasicColumn, FormSchema } from '@/components/Table';

const { t } = useI18n();

// 主列表表头数据
export const columns: BasicColumn[] = [
  {
    title: t('layout.partners.合作方属地名称'),
    align: 'center',
    dataIndex: 'city',
    width: 150,
  },
  {
    title: t('layout.partners.合作方简称'),
    align: 'center',
    dataIndex: 'name',
    width: 120,
  },
  {
    title: t('layout.partners.合作方注册编号'),
    align: 'center',
    dataIndex: 'registrationNumber',
    width: 120,
  },
  {
    title: t('layout.partners.合作方简介'),
    align: 'center',
    dataIndex: 'introduction',
    width: 100,
  },
  {
    title: t('layout.partners.合作方地址'),
    align: 'center',
    dataIndex: 'address',
    width: 100,
  },
  //
  // {
  //   title: t('layout.partners.创建人'),
  //   align: 'center',
  //   dataIndex: 'createBy',
  //   width: 150,
  // },
  {
    title: t('layout.partners.备注信息'),
    align: 'center',
    dataIndex: 'remarks',
    width: 100,
  },
];

// 查询数据
export const searchFormSchema: FormSchema[] = [
  {
    label: t('layout.partners.合作方简称'),
    field: 'name',
    component: 'Input',
    colProps: { span: 12 },
  },
];
// 高级查询数据
export const superQuerySchema = {
  city: { title: t('layout.partners.合作方属地名称'), order: 1, view: 'text', type: 'string' },
  name: { title: t('layout.partners.合作方简称'), order: 2, view: 'text', type: 'string' },
  registrationNumber: { title: '合作方注册编号', order: 3, view: 'text', type: 'string' },
  introduction: { title: '合作方简介', order: 5, view: 'text', type: 'string' },
  address: { title: '合作方地址', order: 9, view: 'list', type: 'string', dictCode: 'address' },
  status: { title: '合作方状态', order: 10, view: 'list', type: 'string', dictCode: 'partners_state' },
  createBy: { title: '创建人', order: 0, view: 'text', type: 'string' },
  remarks: { title: '备注信息', order: 11, view: 'text', type: 'string' },
};
