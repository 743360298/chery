import { BasicColumn, FormSchema } from '@/components/Table';
import { getAutoScrollContainer } from '@/utils/common/compUtils';
import { render } from "@/utils/common/renderUtils";
import { rules } from "@/utils/helper/validator";
import { useI18n } from '@/hooks/web/useI18n';
const { t } = useI18n();

export const columns: BasicColumn[] = [
  {
    title: t('layout.tenant.租户名称'),
    dataIndex: 'name',
    width: 200,
    align: 'left',
  },
  {
    title: t('layout.tenant.租户编号(ID)'),
    dataIndex: 'id',
    width: 180,
  },{
    title: t('layout.tenant.组织LOGO'),
    dataIndex: 'companyLogo',
    width: 100,
    customRender: ({ text }) => {
      if(!text){
        return text;
      }
      return render.renderImage({text});
    },
  },
  {
    dataIndex: 'trade_dictText',
    title: t('layout.tenant.所属行业'),
    width: 150
  },
  {
    dataIndex: 'companySize_dictText',
    title: t('layout.tenant.公司规模'),
    width: 100
  },
  {
    dataIndex: 'houseNumber',
    title: t('layout.tenant.门牌号'),
    width: 100,
  },
  {
    dataIndex: 'position_dictText',
    title: t('layout.tenant.职级'),
    width: 150
  },
  {
    dataIndex: 'department_dictText',
    title: t('layout.tenant.部门'),
    width: 150
  },
  {
    dataIndex: 'createBy_dictText',
    title: t('layout.tenant.创建者(拥有者)'),
    width: 150
  },
/*  {
    title: '开始时间',
    dataIndex: 'beginDate',
    sorter: true,
    width: 180,
  },
  {
    title: '结束时间',
    dataIndex: 'endDate',
    sorter: true,
    width: 180,
  },*/
  {
    title: t('layout.tenant.状态'),
    dataIndex: 'status_dictText',
    width: 100,
  },
];

export const searchFormSchema: FormSchema[] = [
  {
    field: 'name',
    label: t('layout.tenant.租户名称'),
    component: 'Input',
    colProps: { span: 8 },
  },
  {
    field: 'status',
    label: t('layout.tenant.状态'),
    component: 'Select',
    componentProps: {
      options: [
        { label: t('layout.tenant.正常'), value: 1 },
        { label: t('layout.tenant.冻结'), value: 0 },
      ],
    },
    colProps: { span: 8 },
  },
  // {
  //   field: 'fieldTime',
  //   component: 'RangePicker',
  //   label: '时间字段',
  //   componentProps: {
  //     valueType: 'Date',
  //   },
  //   colProps: {
  //     span: 8,
  //   },
  // },
];

export const formSchema: FormSchema[] = [
  {
    field: 'name',
    label: t('layout.tenant.租户名称'),
    component: 'Input',
    required: true,
  },
  {
    field: 'id',
    label: t('layout.tenant.租户编号(ID)'),
    component: 'InputNumber',
    required: true,
    ifShow: ({ values }) => {
      return values.id!=null;
    },
  },
  {
    field: 'companyLogo',
    label: t('layout.tenant.组织LOGO'),
    component: 'JImageUpload',
    componentProps:{
      text:'logo'
    }
  },
  {
    field: 'trade',
    label: t('layout.tenant.所属行业'),
    component: 'JDictSelectTag',
    componentProps: {
      dictCode:'trade',
    }
  }, {
    field: 'companySize',
    label: t('layout.tenant.公司规模'),
    component: 'JDictSelectTag',
    componentProps: {
      dictCode:'company_size',
    }
  }, {
    field: 'companyAddress',
    label: t('layout.tenant.公司地址'),
    component: 'InputTextArea',
    componentProps: {
      placeholder: t('sys.form.请输入'),
      rows: 4,
    }
  },
/*  {
    field: 'beginDate',
    label: '开始时间',
    component: 'DatePicker',
    componentProps: {
      showTime: true,
      valueFormat: 'YYYY-MM-DD HH:mm:ss',
      getPopupContainer: getAutoScrollContainer,
    },
  },
  {
    field: 'endDate',
    label: '结束时间',
    component: 'DatePicker',
    componentProps: {
      showTime: true,
      valueFormat: 'YYYY-MM-DD HH:mm:ss',
      getPopupContainer: getAutoScrollContainer,
    },
  },*/
  {
    field: 'houseNumber',
    label: t('layout.tenant.门牌号'),
    component: 'Input',
    dynamicDisabled: true,
    ifShow: ({ values }) => {
      return values.id!=null;
    },
  },
  {
    field: 'position',
    label: t('layout.tenant.职级'),
    component: 'JDictSelectTag',
    componentProps:{
      dictCode: 'company_rank'
    }
  },
  {
    field: 'department',
    label: t('layout.tenant.部门'),
    component: 'JDictSelectTag',
    componentProps:{
      dictCode:'company_department'
    }
  },
  {
    field: 'status',
    label: t('layout.tenant.状态'),
    component: 'RadioButtonGroup',
    defaultValue: 1,
    componentProps: {
      options: [
        { label: '正常', value: 1 },
        { label: '冻结', value: 0 },
      ],
    },
  },
];

//定义用户表格列
export const userColumns: BasicColumn[] =[
  {
    title: t('layout.tenant.用户账号'),
    dataIndex: 'username',
    width: 100,
    align: 'left',
  },
  {
    title: t('layout.tenant.用户姓名'),
    dataIndex: 'realname',
    width: 100,
  },
  {
    title: t('layout.tenant.性别'),
    dataIndex: 'sex_dictText',
    width: 100,
  },
  {
    title: t('layout.tenant.手机号码'),
    dataIndex: 'phone',
    width: 100,
  },
];

//邀请用户搜索表单
export const userSearchFormSchema: FormSchema[] = [
  {
    field: 'username',
    label: t('layout.tenant.账号'),
    component: 'Input',
  },
  {
    field: 'realname',
    label: t('layout.tenant.姓名'),
    component: 'Input',
  },
];

//套餐包列表
export const packColumns: BasicColumn[] = [
  {
    title: t('layout.tenant.套餐包名称'),
    dataIndex: 'packName',
    width: 100,
  },
  {
    title: t('layout.tenant.状态'),
    dataIndex: 'status',
    width: 100,
    customRender: ({ text }) => {
      if (text === '1') {
        return '开启';
      }
        return '关闭';
      
    },
  },
  {
    title: t('layout.tenant.备注说明'),
    dataIndex: 'remarks',
    width: 150,
  },
];

//套餐包列表
export const defalutPackColumns: BasicColumn[] = [
  {
    title: t('layout.tenant.默认套餐名称'),
    dataIndex: 'packName',
    width: 100,
  },
  {
    title: t('layout.tenant.状态'),
    dataIndex: 'status',
    width: 100,
    customRender: ({ text }) => {
      if (text === '1') {
        return '开启';
      }
        return '关闭';
      
    },
  },
  {
    title: t('layout.tenant.备注说明'),
    dataIndex: 'remarks',
    width: 150,
  },
];

//套餐包搜索表单
export const packFormSchema: FormSchema[] = [
  {
    field: 'packName',
    label: t('layout.tenant.套餐包名'),
    component: 'JInput',
    colProps: { xxl: 8 },
  },
];

//套餐包搜索表单
export const defaultPackFormSchema: FormSchema[] = [
  {
    field: 'packName',
    label: t('layout.tenant.默认套餐名'),
    component: 'JInput',
    colProps: { xxl: 8 },
  },
];

//套餐包表单
export const packMenuFormSchema: FormSchema[] = [
  {
    field: 'packName',
    label: t('layout.tenant.套餐包名称'),
    component: 'Input',
  },
  {
    field: 'permissionIds',
    label: t('layout.tenant.授权菜单'),
    component: 'JTreeSelect',
    componentProps: {
      dict: 'sys_permission,name,id',
      pidField: 'parent_id',
      multiple: true,
      treeCheckAble:true,
      treeCheckStrictly: true,
      getPopupContainer: () => document.body,
    },
  },
  {
    field: 'remarks',
    label: t('layout.tenant.备注说明'),
    component: 'InputTextArea',
  },
  {
    field: 'status',
    label: t('layout.tenant.开启状态'),
    component: 'Switch',
    componentProps: {
      checkedValue: '1',
      checkedChildren: '开启',
      unCheckedValue: '0',
      unCheckedChildren: '关闭',
    },
    defaultValue: '1',
  },
  {
    field: 'id',
    label: t('layout.tenant.开启状态'),
    component: 'Input',
    show: false
  },
];

//回收站列表
export const recycleColumns : BasicColumn[] = [
  {
    title: t('layout.tenant.租户名称'),
    dataIndex: 'name',
    width: 100,
    align: 'left',
  },
  {
    title: t('layout.tenant.租户编号(ID)'),
    dataIndex: 'id',
    width: 100,
  },
  {
    title: t('layout.tenant.组织LOGO'),
    dataIndex: 'companyLogo',
    width: 100,
    customRender: ({ text }) => {
      if(!text){
        return text;
      }
      return render.renderImage({text});
    },
  },
  {
    dataIndex: 'houseNumber',
    title: t('layout.tenant.门牌号'),
    width: 100,
  }
]

//租户回收站搜索表单
export const searchRecycleFormSchema : FormSchema[] = [
  {
    field: 'name',
    label: t('layout.tenant.租户名称'),
    component: 'Input',
  },
  {
    field: 'houseNumber',
    label: t('layout.tenant.门牌号'),
    component: 'Input',
  },
]

//套餐包用户列表
export const tenantPackUserColumns: BasicColumn[] = [
  {
    title: t('layout.tenant.用户'),
    dataIndex: 'realname',
    width: 200,
  },
  {
    title: t('layout.tenant.部门'),
    dataIndex: 'departNames',
    width: 200,
    ellipsis: true,
    slots: { customRender: 'departNames' }
  },
  {
    title: t('layout.tenant.职位'),
    dataIndex: 'positionNames',
    ellipsis: true,
    width: 200,
    slots: { customRender: 'positionNames' }
  }
]

/**
 * 用户租户新增编辑表单
 */
export const tenantUserSchema: FormSchema[] = [
  { field: 'id', label: 'id', component: 'Input', show: false },
  { field: 'username', label: 'username', component: 'Input', show: false },
  {
    field: 'realname',
    label: t('layout.tenant.姓名'),
    component: 'Input',
    dynamicDisabled: ({ values }) => {
      return !!values.id;
    },
  },
  {
    field: 'phone',
    label: t('layout.tenant.手机'),
    component: 'Input',
    dynamicRules: ({ model, schema }) => {
      if (model.id) {
        return [];
      }
      return [{ ...rules.phone(true)[0] }, { ...rules.duplicateCheckRule('sys_user', 'phone', model, schema, false)[0] }];
    },
    dynamicDisabled: ({ values }) => {
      return !!values.id;
    },
  },
  {
    field: 'email',
    label: t('layout.tenant.邮箱'),
    component: 'Input',
    dynamicRules: ({ model, schema }) => {
      if (model.id) {
        return [];
      }
      return [{ ...rules.email(true)[0] }, { ...rules.duplicateCheckRule('sys_user', 'email', model, schema, false)[0] }];
    },
    dynamicDisabled: ({ values }) => {
      return !!values.id;
    },
  },
  { field: 'selecteddeparts', label: t('layout.tenant.部门'), component: 'JSelectDept', componentProps: { checkStrictly: true } },
  {
    field: 'post',
    label: t('layout.tenant.职位'),
    component: 'JSelectPosition',
  },
  {
    field: 'workNo',
    label: t('layout.tenant.工号'),
    component: 'Input',
    dynamicRules: ({ model, schema }) => {
      return [{ required: true, message: t('sys.form.请输入') }, { ...rules.duplicateCheckRule('sys_user', 'work_no', model, schema, false)[0] }];
    },
  },
  { field: 'relTenantIds', label: t('layout.tenant.租户'), component: 'Input',show:false },
  { field: 'selectedroles', label: t('layout.tenant.角色'), component: 'Input',show:false },
];
