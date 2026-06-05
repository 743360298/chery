import { BasicColumn } from '@/components/Table';
import { FormSchema } from '@/components/Table';
import { getAllRolesListNoByTenant } from '@/views/system/user/user.api';
import { useI18n } from "@/hooks/web/useI18n";
const { t } = useI18n()

export const columns: BasicColumn[] = [
  {
    title: t('layout.category.分类名称'),
    dataIndex: 'name',
    width: 350,
    align: 'left',
  },
  {
    title: t('layout.category.分类编码'),
    dataIndex: 'code',
  },
];

export const searchFormSchema: FormSchema[] = [
  {
    label: t('layout.category.名称'),
    field: 'name',
    component: 'JInput',
    colProps: { span: 6 },
  },
  {
    label: t('layout.category.编码'),
    field: 'code',
    component: 'JInput',
    colProps: { span: 6 },
  },
];

export const formSchema: FormSchema[] = [
  {
    label: '',
    field: 'id',
    component: 'Input',
    show: false,
  },
  {
    label: t('layout.category.父级节点'),
    field: 'pid',
    component: 'TreeSelect',
    componentProps: {

      fieldNames: {

        value: 'key',
      },
      dropdownStyle: {
        maxHeight: '50vh',
      },
      getPopupContainer: () => document.body,
    },
    show: ({ values }) => {
      return values.pid !== '0';
    },
    dynamicDisabled: ({ values }) => {
      return !!values.id;
    },
  },
  {
    label: t('layout.category.分类名称'),
    field: 'name',
    required: true,
    component: 'Input',
    labelWidth: 100
  },
];

/**
 * 分配角色
 */
export const assignRolesformSchema: FormSchema[] = [
  {
    label: '',
    field: 'id',
    component: 'Input',
    show: false,
  },
  {
    label: t('layout.category.角色'),
    field: 'categoryId',
    component: 'ApiSelect',
    required: true,
    componentProps: {
      mode: 'multiple',
      api: getAllRolesListNoByTenant,
      labelField: 'roleName',
      valueField: 'id',
      immediate: false,
    },
  },
];
