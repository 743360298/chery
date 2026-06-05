import { FormSchema } from '@/components/Form';
import { useI18n } from '@/hooks/web/useI18n';

const { t } = useI18n();

// 部门基础表单
export function useBasicFormSchema() {
  const basicFormSchema: FormSchema[] = [
    {
      field: 'departName',
      label: t('layout.depart.机构名称'),
      component: 'Input',
      componentProps: {
        placeholder: t('layout.depart.请输入机构/部门名称'),
      },
      rules: [{ required: true, message: t('layout.depart.机构名称不能为空') }],
    },
    {
      field: 'parentId',
      label: t('layout.depart.上级部门'),
      component: 'TreeSelect',
      componentProps: {
        treeData: [],
        placeholder: '无',
        dropdownStyle: { maxHeight: '200px', overflow: 'auto' },
      },
    },
    {
      field: 'orgCode',
      label: t('layout.depart.机构编码'),
      component: 'Input',
      componentProps: {
        placeholder: t('layout.depart.请输入机构编码'),
      },
    },
    {
      field: 'orgCategory',
      label: t('layout.depart.机构类型'),
      component: 'RadioButtonGroup',
      componentProps: { options: [] },
    },
    {
      field: 'departOrder',
      label: t('layout.depart.排序'),
      component: 'InputNumber',
      componentProps: {},
    },
    {
      field: 'mobile',
      label: t('layout.depart.电话'),
      component: 'Input',
      componentProps: {
        placeholder: t('layout.depart.请输入电话'),
      },
    },
    {
      field: 'fax',
      label: t('layout.depart.传真'),
      component: 'Input',
      componentProps: {
        placeholder: t('layout.depart.机构名称'),
      },
    },
    {
      field: 'address',
      label: t('layout.depart.地址'),
      component: 'Input',
      componentProps: {
        placeholder: t('layout.depart.请输入地址'),
      },
    },
    {
      field: 'memo',
      label: t('layout.depart.备注'),
      component: 'InputTextArea',
      componentProps: {
        placeholder: t('layout.depart.请输入备注'),
      },
    },
    {
      field: 'id',
      label: 'ID',
      component: 'Input',
      show: false,
    },
  ];
  return { basicFormSchema };
}

// 机构类型选项
export const orgCategoryOptions = {
  // 一级部门
  root: [{ value: '1', label: t('layout.depart.公司') }],
  // 子级部门
  child: [
    { value: '2', label: t('layout.depart.部门') },
    { value: '3', label: t('layout.depart.岗位') },
  ],
};
