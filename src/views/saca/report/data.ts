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
export const columns: BasicColumn[] = [
  {
    title: t('main.saca.报告编码'),
    align: 'center',
    dataIndex: 'reportCode',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.saca.报告名称'),
    align: 'center',
    dataIndex: 'reportName',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.saca.SACA任务编码'),
    align: 'center',
    dataIndex: 'taskCoding',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.saca.SACA计划编码'),
    align: 'center',
    dataIndex: 'coding',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.saca.SACA名称'),
    align: 'center',
    dataIndex: 'name',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.index.大区/地区部'),
    align: 'center',
    dataIndex: 'regionName',
    width: 150,
  },
  {
    title: t('main.index.国家'),
    align: 'center',
    dataIndex: 'countryName',
    width: 150,
  },
  {
    title: t('main.index.子公司'),
    align: 'center',
    dataIndex: 'companyName',
    width: 200,
  },
  {
    title: t('main.index.作战单元'),
    align: 'center',
    dataIndex: 'unitName',
    width: 200,
  },
  {
    title: t('main.saca.事业部'),
    align: 'center',
    dataIndex: 'businessDivision_dictText',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.saca.评估期间'),
    align: 'center',
    dataIndex: 'assessPeriod',
    ellipsis: true,
    width: 200,
  },
  // {
  //   title: t('main.saca.计划启动时间'),
  //   align: 'center',
  //   dataIndex: 'planStartTime',
  //   ellipsis: true,
  //   width: 150,
  // },
  {
    title: t('main.saca.项目经理'),
    align: 'center',
    dataIndex: 'projectManagerName',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.saca.审批状态'),
    align: 'center',
    dataIndex: 'releaseOaStatus',
    ellipsis: true,
    width: 200,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('ct_approval_state'));
    },
  },
  {
    title: t('main.saca.发布状态'),
    align: 'center',
    dataIndex: 'releaseStatus',
    ellipsis: true,
    width: 200,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('release_status'));
    },
  },
  {
    title: t('main.saca.发布人'),
    align: 'center',
    dataIndex: 'publisherName',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.saca.发布时间'),
    align: 'center',
    dataIndex: 'releaseTime',
    ellipsis: true,
    width: 200,
  },
];

export const useSearchSchemas = () => {
  let hasInitMainBody = false;

  const apiSelectRef = ref();

  const searchSchemas: FormSchema[] = [
    {
      field: 'reportName',
      label: t('main.saca.报告名称'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.index.请输入'),
      },
    },
    {
      field: 'name',
      label: t('main.saca.SACA名称'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.index.请输入'),
      },
    },
    {
      field: 'releaseStatus',
      label: t('main.saca.发布状态'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: getDictItemsFromCache('release_status'),
        placeholder: t('main.index.请选择'),
      },
    },
    {
      field: 'coding',
      label: t('main.saca.SACA计划编码'),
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
      field: 'projectManager',
      label: t('main.saca.项目经理'),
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
    // {
    //   field: 'planStartTime',
    //   label: t('main.saca.计划启动时间'),
    //   component: 'RangePicker',
    //   colProps: { span: 8 },
    //   componentProps: {
    //     format: 'YYYY-MM-DD',
    //     valueFormat: 'YYYY-MM-DD',
    //     placeholder: [t('main.index.开始日期'), t('main.index.结束日期')],
    //     style: { width: '100%' },
    //   },
    // },
    {
      field: 'publisher',
      label: t('main.saca.发布人'),
      component: 'JSelectUser',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.basic.请选择'),
        rowKey: 'username',
        labelKey: 'realname',
        multiple: false,
        isRadioSelection: true,
        showButton: false,
      },
    },
  ];
  return {
    searchSchemas,
  };
};
