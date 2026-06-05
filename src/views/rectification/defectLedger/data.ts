import { BasicColumn } from '@/components/Table';
import { useI18n } from '@/hooks/web/useI18n';
import { FormSchema } from '@/components/Form';
import { getDictItemsFromCache } from '@/utils/dict';
import { render } from '@/utils/common/renderUtils';

import { h } from 'vue';
import { Tag } from 'ant-design-vue';
import CascaderMainBody from '@/views/components/mainBody/Cascader.mainBody.vue';
import { nextTick, ref } from 'vue';
import { RegOrgNode } from '@/views/ct/task/data';

const { t } = useI18n();

/**
 * 缺陷等级
 */
export const DISPOSE_STATUS_COLOR = {
  3: 'error', // 未处置 - 红色
  2: 'warning', // 处置中 - 橙色
  1: 'success', // 已处置 - 绿色
} as const;

// 列表数据
export const Columns: BasicColumn[] = [
  {
    title: t('main.index.缺陷编码'),
    align: 'center',
    dataIndex: 'coding',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.index.缺陷名称'),
    align: 'center',
    dataIndex: 'name',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.index.缺陷等级'),
    align: 'center',
    dataIndex: 'flawLevel',
    width: 110,
    customRender: ({ text }: { text?: string }) => {
      if (!text) return '';

      const dictItems = getDictItemsFromCache('defect_level');
      const findItem = dictItems.find((item) => item.value === text);

      if (!findItem) {
        return text;
      }

      // 获取显示文本
      const displayText = findItem.text || text;

      return h(
        Tag,
        {
          color: findItem?.itemColor ?? DISPOSE_STATUS_COLOR[text as keyof typeof DISPOSE_STATUS_COLOR] ?? '1',
          style: { padding: '0 15px' },
        },
        displayText
      );
    },
  },
  {
    title: t('main.index.缺陷来源'),
    align: 'center',
    dataIndex: 'source',
    ellipsis: true,
    width: 110,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('nk_defect_source'));
    },
  },
  {
    title: t('main.rectification.缺陷归属组织'),
    align: 'center',
    dataIndex: 'unitCode',
    ellipsis: true,
    width: 180,
  },
  {
    title: t('main.index.创建时间'),
    align: 'center',
    dataIndex: 'createTime',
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
    width: 110,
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
      label: t('main.index.缺陷名称'),
      component: 'Input',
      colProps: { span: 8 },
      labelWidth: '110px',
      componentProps: {
        placeholder: t('main.index.请输入'),
      },
    },
    {
      field: 'source',
      label: t('main.index.缺陷来源'),
      component: 'Select',
      colProps: { span: 8 },
      labelWidth: '110px',
      componentProps: {
        options: getDictItemsFromCache('nk_defect_source'),
        placeholder: t('main.index.请选择'),
      },
    },
    {
      field: 'coding',
      label: t('main.index.缺陷编码'),
      component: 'Input',
      colProps: { span: 8 },
      labelWidth: '110px',
      componentProps: {
        placeholder: t('main.index.请输入'),
      },
    },
    {
      field: 'flawLevel',
      label: t('main.index.缺陷等级'),
      component: 'Select',
      colProps: { span: 8 },
      labelWidth: '110px',
      componentProps: {
        options: getDictItemsFromCache('defect_level'),
        placeholder: t('main.index.请选择'),
      },
    },
    {
      field: 'unitCode',
      label: t('main.rectification.缺陷归属组织'),
      component: 'Select',
      colProps: { span: 8 },
      slot: 'unitCode',
      labelWidth: '110px',
    },
    {
      field: 'createTime',
      label: t('main.index.创建时间'),
      component: 'RangePicker',
      colProps: { span: 8 },
      labelWidth: '110px',
      componentProps: {
        placeholder: [t('main.index.开始日期'), t('main.index.结束日期')],
        style: { width: '100%' },
        valueFormat: 'YYYY-MM-DD', // 格式化日期为 yyyy-mm-dd
      },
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
