import {BasicColumn, FormSchema} from '@/components/Table';
import { useI18n } from '@/hooks/web/useI18n';

export function useTableWhiteListConfig() {
  const { t } = useI18n();

  const statusOptions = [
    {label: t('common.禁用'), value: '0'},
    {label: t('common.启用'), value: '1'},
  ];

  const columns: BasicColumn[] = [
    {
      title: t('layout.tableWhiteList.允许的表名'),
      dataIndex: 'tableName',
    },
    {
      title: t('layout.tableWhiteList.允许的字段名'),
      dataIndex: 'fieldName',
    },
    {
      title: t('layout.tableWhiteList.状态'),
      dataIndex: 'status',
      customRender({text}) {
        const find = statusOptions.find(opt => opt.value === text);
        return find?.label || t('layout.tableWhiteList.未知');
      }
    },
    {
      title: t('layout.tableWhiteList.创建时间'),
      dataIndex: 'createTime',
    }
  ];

  const searchFormSchema: FormSchema[] = [
    {
      label: t('layout.tableWhiteList.允许的表名'),
      field: 'tableName',
      component: 'Input',
    },
    {
      label: t('layout.tableWhiteList.允许的字段名'),
      field: 'fieldName',
      component: 'Input',
    },
    {
      label: t('layout.tableWhiteList.状态'),
      field: 'status',
      component: 'Select',
      componentProps: {
        options: statusOptions,
      },
    },
  ];

  const formSchema: FormSchema[] = [
    {label: '', field: 'id', component: 'Input', show: false},
    {
      label: t('layout.tableWhiteList.允许的表名'),
      field: 'tableName',
      component: 'Input',
      required: true,
    },
    {
      label: t('layout.tableWhiteList.允许的字段名'),
      field: 'fieldName',
      component: 'Input',
      required: true,
      helpMessage: t('layout.tableWhiteList.多个用逗号分割'),
    },
    {
      label: t('layout.tableWhiteList.状态'),
      field: 'status',
      component: 'Select',
      defaultValue: '1',
      componentProps: {
        options: statusOptions,
      },
    },
  ];

  return {
    statusOptions,
    columns,
    searchFormSchema,
    formSchema,
  };
}
