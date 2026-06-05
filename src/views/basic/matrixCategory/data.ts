import { BasicColumn } from '@/components/Table';
import { useI18n } from '@/hooks/web/useI18n';
import { FormSchema } from '@/components/Form';
import { reactive } from 'vue';
import type { MatrixCategoryFormData } from './type';

const { t } = useI18n();

export function createFormState(): MatrixCategoryFormData {
  return {
    id: '',
    categoryName: '',
    categoryCode: '',
    ruleId: '',
    sodId: '',
    ruleName: '',
    sodName: '',
    createBy_dictText: '',
    sysOrgCode_dictText: '',
    createTime: '',
    flag: false,
  };
}

export function useFormState() {
  return reactive<MatrixCategoryFormData>(createFormState());
}

export const matrixCategoryColumns: BasicColumn[] = [
  {
    title: t('main.index.矩阵分类编码'),
    dataIndex: 'categoryCode',
    align: 'center',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.index.矩阵分类名称'),
    dataIndex: 'categoryName',
    align: 'center',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.index.规则'),
    dataIndex: 'ruleName',
    align: 'center',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.index.SOD名称'),
    dataIndex: 'sodName',
    align: 'center',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.index.关联控制点数量'),
    dataIndex: 'kcpCount',
    align: 'center',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.index.启用控制点数量'),
    dataIndex: 'kcpEnableCount',
    align: 'center',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.index.创建人'),
    dataIndex: 'createBy_dictText',
    align: 'center',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.index.创建时间'),
    dataIndex: 'createTime',
    align: 'center',
    ellipsis: true,
    width: 180,
  },
];

export const matrixCategorySearchSchemas: FormSchema[] = [
  {
    field: 'categoryCode',
    label: t('main.index.矩阵分类编码'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'categoryName',
    label: t('main.index.矩阵分类名称'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
];
