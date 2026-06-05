import { BasicColumn } from '@/components/Table';
import { useI18n } from '@/hooks/web/useI18n';
import { FormSchema } from '@/components/Form';
import { getDictItemsFromCache } from '@/utils/dict';
import { render } from '@/utils/common/renderUtils';
import { h, nextTick, ref } from 'vue';
import CascaderMainBody from '@/views/components/mainBody/Cascader.mainBody.vue';
import { RegOrgNode } from '@/views/ct/task/data';
const { t } = useI18n();

//列表数据
export const Columns: BasicColumn[] = [
  {
    title: t('main.rectification.整改编码'),
    align: 'center',
    dataIndex: 'coding',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.rectification.整改名称'),
    align: 'center',
    dataIndex: 'name',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.rectification.整改类型'),
    align: 'center',
    dataIndex: 'type',
    ellipsis: true,
    width: 120,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('nk_rectification_type'));
    },
  },
  {
    title: t('main.index.大区地区部'),
    align: 'center',
    dataIndex: 'unitCode',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.index.责任人'),
    align: 'center',
    dataIndex: 'personCharge_dictText',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.index.整改状态'),
    align: 'center',
    dataIndex: 'state',
    ellipsis: true,
    width: 150,
    customRender: ({ text }) => {
      const result = getDictItemsFromCache('nk_rectification_status');
      if (!result && text) return '';
      const resultItem = result.find((item) => item.value === text);

      return h('span', [
        h(
          'span',
          {
            style: {
              color: resultItem?.itemColor || '',
              marginRight: '8px',
              fontSize: '16px',
            },
          },
          resultItem?.text ? '●' : ''
        ),
        resultItem?.text || '',
      ]);
    },
  },
];

export const useSearchSchemas = () => {
  let hasInitMainBody = false;

  const apiSelectRef = ref();

  const searchSchemas: FormSchema[] = [
    {
      field: 'name',
      label: t('main.rectification.整改名称'),
      component: 'Input',
      colProps: { span: 8 },
      labelWidth: '110px',
      componentProps: {
        placeholder: t('main.index.请输入'),
      },
    },
    {
      field: 'type',
      label: t('main.rectification.整改类型'),
      component: 'Select',
      colProps: { span: 8 },
      labelWidth: '110px',
      componentProps: {
        options: getDictItemsFromCache('nk_rectification_type'),
        placeholder: t('main.index.请选择'),
      },
    },
    {
      field: 'coding',
      label: t('main.rectification.整改编码'),
      component: 'Input',
      colProps: { span: 8 },
      labelWidth: '110px',
      componentProps: {
        placeholder: t('main.index.请输入'),
      },
    },
    {
      field: 'unitCode',
      label: t('main.index.大区地区部'),
      component: 'Select',
      colProps: { span: 8 },
      slot: 'unitCode',
      labelWidth: '110px',
    },
    {
      field: 'personCharge',
      label: t('main.index.责任人'),
      component: 'JSelectUser',
      colProps: { span: 8 },
      labelWidth: '110px',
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
      field: 'state',
      label: t('main.index.整改状态'),
      component: 'Select',
      colProps: { span: 8 },
      labelWidth: '110px',
      componentProps: {
        options: getDictItemsFromCache('nk_rectification_status'),
        placeholder: t('main.index.请选择'),
      },
    },
  ];
  return {
    searchSchemas,
  };
};
