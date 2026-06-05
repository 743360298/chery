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
    title: t('main.saca.SACA任务编码'),
    align: 'center',
    dataIndex: 'coding',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.saca.SACA计划编码'),
    align: 'center',
    dataIndex: 'masterCoding',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.saca.SACA名称'),
    align: 'center',
    dataIndex: 'masterName',
    ellipsis: true,
    width: 180,
  },
  {
    title: t('main.saca.大区地区部'),
    align: 'center',
    dataIndex: 'regionName',
    ellipsis: true,
    width: 180,
  },
  {
    title: t('main.saca.国家'),
    align: 'center',
    dataIndex: 'countryName',
    ellipsis: true,
    width: 180,
  },
  {
    title: t('main.saca.子公司'),
    align: 'center',
    dataIndex: 'companyName',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.saca.作战单元'),
    align: 'center',
    dataIndex: 'unitName',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.saca.测试人员'),
    align: 'center',
    dataIndex: 'pcControlPersonName',
    ellipsis: true,
    width: 140,
  },
  {
    title: t('main.saca.测试人员部门名称'),
    align: 'center',
    dataIndex: 'pcPersonnelDepartment',
    ellipsis: true,
    width: 140,
  },
  {
    title: t('main.saca.评估期间'),
    align: 'center',
    dataIndex: 'assessPeriod',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.saca.计划启动时间'),
    align: 'center',
    dataIndex: 'planStartTime',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.saca.评估阶段'),
    align: 'center',
    dataIndex: 'stage',
    ellipsis: true,
    width: 140,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('saca_task_stage'));
    },
  },
  {
    title: t('main.saca.SACA综合得分'),
    align: 'center',
    dataIndex: 'synthesizeScore',
    ellipsis: true,
    width: 140,
  },
  {
    title: t('main.saca.SACA等级'),
    align: 'center',
    dataIndex: 'synthesizeGrade',
    ellipsis: true,
    width: 140,
  },
  {
    title: t('main.saca.内控成熟度'),
    align: 'center',
    dataIndex: 'synthesizeMaturity',
    ellipsis: true,
    width: 140,
    customRender: ({ text }) => {
      return text ? text + '%' : '';
    },
  },
  {
    title: t('main.saca.审批状态'),
    align: 'center',
    dataIndex: 'taskOaState',
    ellipsis: true,
    width: 140,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('saca_plan_oa_state'));
    },
  },
  {
    title: t('main.saca.缺陷数量'),
    align: 'center',
    dataIndex: 'flawCount',
    ellipsis: true,
    width: 140,
  },
  {
    title: t('main.saca.创建人'),
    align: 'center',
    dataIndex: 'createBy_dictText',
    ellipsis: true,
    width: 140,
  },
  {
    title: t('main.saca.创建时间'),
    align: 'center',
    dataIndex: 'createTime',
    ellipsis: true,
    width: 180,
  },
  {
    title: t('main.saca.报告生成状态'),
    align: 'center',
    dataIndex: 'reports',
    ellipsis: true,
    width: 180,
    customRender: ({ text }) => {
      return text === '1' ? t('main.rt.已生成') : t('main.rt.未生成');
    },
  },
];

const sacaGradeList = [
  { label: t('main.saca.满意'), value: '满意' },
  { label: t('main.saca.基本满意'), value: '基本满意' },
  { label: t('main.saca.略不满意'), value: '略不满意' },
  { label: t('main.saca.不满意'), value: '不满意' },
  { label: t('main.saca.很不满意'), value: '很不满意' },
];

export const taskSearchFormSchema: FormSchema[] = [
  {
    field: 'masterName',
    label: t('main.saca.SACA名称'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'stage',
    label: t('main.saca.评估阶段'),
    component: 'Select',
    colProps: { span: 8 },
    componentProps: {
      options: getDictItemsFromCache('saca_task_stage'),
      placeholder: t('main.index.请选择'),
    },
  },
  {
    field: 'assessYear',
    label: t('main.saca.年份'),
    component: 'YearRangePicker',
    colProps: { span: 8 },
    componentProps: {
      valueFormat: 'YYYY',
      format: 'YYYY',
      placeholder: [t('main.saca.开始年份'), t('main.saca.结束年份')],
    },
  },
  {
    field: 'synthesizeGrade',
    label: t('main.saca.SACA等级'),
    component: 'Select',
    colProps: { span: 8 },
    componentProps: {
      options: sacaGradeList,
      placeholder: t('main.index.请选择'),
    },
  },
  {
    field: 'coding',
    label: t('main.saca.SACA任务编码'),
    // defaultValue: setSearchForm('masterName'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'regionName',
    label: t('main.saca.大区地区部'),
    component: 'Select',
    colProps: { span: 8 },
    componentProps: {
      // options: regionOptions,
      placeholder: t('main.index.请选择'),
    },
  },
  {
    field: 'countryName',
    label: t('main.saca.国家'),
    component: 'Select',
    colProps: { span: 8 },
    componentProps: {
      // options: countryOptions,
      placeholder: t('main.index.请选择'),
    },
  },
  {
    field: 'companyName',
    label: t('main.saca.子公司'),
    component: 'Select',
    colProps: { span: 8 },
    componentProps: {
      // options: companyOptions,
      placeholder: t('main.index.请选择'),
    },
  },
  {
    field: 'unitName',
    label: t('main.saca.作战单元'),
    component: 'Select',
    colProps: { span: 8 },
    componentProps: {
      // options: unitOptions,
      placeholder: t('main.index.请选择'),
    },
  },
];

export const useSearchSchemas = () => {
  let hasInitMainBody = false;

  const apiSelectRef = ref();

  const searchSchemas: FormSchema[] = [
    {
      field: 'masterName',
      label: t('main.saca.SACA名称'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.index.请输入'),
      },
    },
    {
      field: 'stage',
      label: t('main.saca.评估阶段'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: getDictItemsFromCache('saca_task_stage'),
        placeholder: t('main.index.请选择'),
      },
    },
    {
      field: 'assessYear',
      label: t('main.saca.年份'),
      component: 'YearRangePicker',
      colProps: { span: 8 },
      componentProps: {
        valueFormat: 'YYYY',
        format: 'YYYY',
        placeholder: [t('main.saca.开始年份'), t('main.saca.结束年份')],
      },
    },
    {
      field: 'synthesizeGrade',
      label: t('main.saca.SACA等级'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.index.请输入'),
      },
    },
    {
      field: 'coding',
      label: t('main.saca.SACA任务编码'),
      // defaultValue: setSearchForm('masterName'),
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
  ];
  return {
    searchSchemas,
  };
};
