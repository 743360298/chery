import { BasicColumn } from '@/components/Table';
import { useI18n } from '@/hooks/web/useI18n';
import { FormSchema } from '@/components/Form';
import { getDictItemsFromCache } from '@/utils/dict';
import { type Ref, ref, h, nextTick } from 'vue';
import { render } from '@/utils/common/renderUtils';
import CascaderMainBody from '@/views/components/mainBody/Cascader.mainBody.vue';

const { t } = useI18n();

export interface Option {
  text: string;
  value: string | number;
  children?: Option[];
}
export interface RegOrgNode extends Option {
  key: string;
  title: string;
  code: string;
  unitCode: string;
  depth: number;
  parentId?: string | null;
  type: number;
  leaf: boolean;
  children?: RegOrgNode[];
}

//列表数据
export const columns: BasicColumn[] = [
  {
    title: t('main.ct.CT任务编码'),
    align: 'center',
    dataIndex: 'taskCoding',
    ellipsis: true,
    width: 180,
    // customRender: ({ text, record }) => {
    //   return h(
    //     'a',
    //     {
    //       style: { color: '#1890ff', cursor: 'pointer' },
    //       onClick: () => {
    //         // 使用 window 事件来触发路由跳转，因为这里没有直接的 router 实例
    //         const event = new CustomEvent('toDetail', { detail: record });
    //         window.dispatchEvent(event);
    //       },
    //     },
    //     text
    //   );
    // },
  },
  {
    title: t('main.ct.CT计划编码'),
    align: 'center',
    dataIndex: 'masterCoding',
    ellipsis: true,
    width: 180,
  },
  {
    title: t('main.ct.CT计划名称'),
    align: 'center',
    dataIndex: 'masterName',
    ellipsis: true,
    width: 250,
  },
  {
    title: t('main.ct.告警状态'),
    align: 'center',
    dataIndex: 'alertStatus',
    ellipsis: true,
    width: 120,
  },
  {
    title: t('main.ct.大区地区部'),
    align: 'center',
    dataIndex: 'regionName',
    ellipsis: true,
    width: 180,
  },
  {
    title: t('main.ct.国家'),
    align: 'center',
    dataIndex: 'countryName',
    ellipsis: true,
    width: 180,
  },
  {
    title: t('main.ct.子公司'),
    align: 'center',
    dataIndex: 'companyName',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.ct.作战单元'),
    align: 'center',
    dataIndex: 'unitName',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.ct.测试人'),
    align: 'center',
    dataIndex: 'testPersonnel_dictText',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.ct.测试人部门名称'),
    align: 'center',
    dataIndex: 'testPersonnelDepartment',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.ct.业务领域'),
    align: 'center',
    dataIndex: 'businessDomain',
    ellipsis: true,
    width: 200,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('business_domain'));
    },
  },
  {
    title: t('main.ct.测试期间'),
    align: 'center',
    dataIndex: 'testPeriod',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.ct.计划启动时间'),
    align: 'center',
    dataIndex: 'planStartTime',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.ct.实际完成时间'),
    align: 'center',
    dataIndex: 'completeTime',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.ct.截止时间'),
    align: 'center',
    dataIndex: 'planEndTime',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.ct.测试用时'),
    align: 'center',
    dataIndex: 'testDuration',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.ct.创建时间'),
    align: 'center',
    sorter: true,
    dataIndex: 'createTime',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.ct.更新时间'),
    align: 'center',
    sorter: true,
    dataIndex: 'updateTime',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.ct.CT阶段'),
    align: 'center',
    dataIndex: 'stage',
    ellipsis: true,
    width: 140,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('ct_stage'));
    },
  },
  {
    title: t('main.ct.任务状态'),
    align: 'center',
    dataIndex: 'taskStatus',
    ellipsis: true,
    width: 140,
  },
];

export const useSearchSchemas = () => {
  let hasInitMainBody = false;

  const apiSelectRef = ref();

  const searchSchemas: FormSchema[] = [
    {
      field: 'stage',
      label: t('main.ct.CT阶段'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: getDictItemsFromCache('ct_stage'),
        placeholder: t('main.index.请选择'),
      },
    },
    {
      field: 'state',
      label: t('main.ct.任务状态'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: getDictItemsFromCache('ct_task_state'),
        placeholder: t('main.index.请选择'),
      },
    },
    {
      field: 'taskCoding',
      label: t('main.ct.CT任务编码'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.index.请输入'),
      },
    },
    {
      field: 'masterCoding',
      label: t('main.ct.CT计划编码'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.index.请输入'),
      },
    },
    {
      field: 'masterName',
      label: t('main.ct.CT计划名称'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.index.请输入'),
      },
    },
    {
      field: 'mainBody',
      label: t('main.ct.主体'),
      component: 'Select',
      colProps: { span: 8 },
      render({ model, field }) {
        return h(CascaderMainBody, {
          byUser: true,
          allowClear: false,
          modelValue: model[field],
          'onUpdate:modelValue': (val: string) => {
            model[field] = val;
            delete model['riskCode'];
            nextTick(() => {
              apiSelectRef.value?.fetch();
            });
          },
          'onOptions:load': async (options: RegOrgNode[]) => {
            if (hasInitMainBody) {
              return;
            }

            // const recurseFirst = (arr: RegOrgNode[]) => {
            //   if (arr?.[0]?.children?.length) {
            //     return recurseFirst(arr[0].children);
            //   }
            //   return arr[0];
            // };

            // model[field] = options?.[0]?.unitCode;
            await nextTick();
            hasInitMainBody = true;
          },
        });
      },
    },
    {
      field: 'testPersonnel',
      label: t('main.ct.测试人'),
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
      field: 'testPersonnelDepartment',
      label: t('main.ct.测试人部门'),
      component: 'JSelectDept',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.index.请选择'),
        multiple: true, // 支持多选
        rowKey: 'orgCode', // 指定返回 orgCode  默认显示的是orgName
        showButton: false,
        checkStrictly: true,
      },
    },
    {
      field: 'businessDomain',
      label: t('main.ct.业务领域'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: getDictItemsFromCache('business_domain'),
        placeholder: t('main.index.请选择'),
      },
    },
    {
      field: 'testStartTime',
      label: t('main.ct.测试期间'),
      component: 'RangePicker',
      colProps: { span: 8 },
      componentProps: {
        placeholder: [t('main.index.开始日期'), t('main.index.结束日期')],
        style: { width: '100%' },
        valueFormat: 'YYYY-MM-DD', // 格式化日期为 yyyy-mm-dd
      },
    },
    {
      field: 'planStartTime',
      label: t('main.ct.计划启动时间'),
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
      field: 'completeTime',
      label: t('main.ct.实际完成时间'),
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
      field: 'planEndTime',
      label: t('main.ct.截止时间'),
      component: 'RangePicker',
      colProps: { span: 8 },
      labelWidth: '110px',
      componentProps: {
        placeholder: [t('main.index.开始日期'), t('main.index.结束日期')],
        style: { width: '100%' },
        valueFormat: 'YYYY-MM-DD', // 格式化日期为 yyyy-mm-dd
      },
    },
  ];
  return {
    searchSchemas,
  };
};
