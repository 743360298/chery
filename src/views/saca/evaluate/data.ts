import { BasicColumn } from '@/components/Table';
import { useI18n } from '@/hooks/web/useI18n';
import { FormSchema } from '@/components/Form';
import { h, reactive } from 'vue';
import type { FormData } from './type.d';

const { t } = useI18n();

/**
 * 创建初始化的表单状态
 */
export function createFormState(): FormData {
  return {
    id: 0,
  };
}

/**
 * 创建响应式表单状态
 */
export function useFormState() {
  return reactive<FormData>(createFormState());
}

//列表数据
export const columns: BasicColumn[] = [
  {
    title: t('main.saca.模版编码'),
    align: 'center',
    dataIndex: 'coding',
    ellipsis: true,
    width: 200,
    customRender: ({ text, record }) => {
      return h(
        'a',
        {
          style: { color: '#1890ff', cursor: 'pointer' },
          onClick: () => {
            const event = new CustomEvent('rtToDetail', { detail: record });
            window.dispatchEvent(event);
          },
        },
        text
      );
    },
  },
  {
    title: t('main.saca.模版名称'),
    align: 'center',
    dataIndex: 'name',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.saca.版本'),
    align: 'center',
    dataIndex: 'flawLevel',
    ellipsis: true,
    width: 200,
  },
];
export const searchFormSchema: FormSchema[] = [
  {
    field: 'name',
    label: t('main.saca.模版名称'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
];
