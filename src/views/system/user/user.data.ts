import { BasicColumn } from '@/components/Table';
import { FormSchema } from '@/components/Table';
import { getAllRolesListNoByTenant, getAllTenantList } from './user.api';
import { rules } from '@/utils/helper/validator';
import { render } from '@/utils/common/renderUtils';
import { useI18n } from '@/hooks/web/useI18n';
const { t } = useI18n();

export const columns: BasicColumn[] = [
  {
    title: t('layout.tenant.用户账号'),
    dataIndex: 'username',
    width: 120,
  },
  {
    title: t('layout.tenant.用户姓名'),
    dataIndex: 'realname',
    width: 100,
  },
  {
    title: t('layout.tenant.头像'),
    dataIndex: 'avatar',
    width: 120,
    customRender: render.renderAvatar,
  },
  {
    title: t('layout.tenant.性别'),
    dataIndex: 'sex',
    width: 80,
    sorter: true,
    customRender: ({ text }) => {
      return render.renderDict(text, 'sex');
    },
  },
  {
    title: t('layout.tenant.生日'),
    dataIndex: 'birthday',
    width: 100,
  },
  {
    title: t('layout.tenant.手机号'),
    dataIndex: 'phone',
    width: 100,
  },
  {
    title: t('layout.tenant.所属部门'),
    width: 150,
    dataIndex: 'orgCodeTxt',
  },
  // {
  //   title: t('layout.tenant.负责部门'),
  //   width: 150,
  //   dataIndex: 'departIds_dictText',
  // },
  {
    title: t('layout.tenant.状态'),
    dataIndex: 'status_dictText',
    width: 80,
  },
];

export const recycleColumns: BasicColumn[] = [
  {
    title: t('layout.tenant.用户账号'),
    dataIndex: 'username',
    width: 100,
  },
  {
    title: t('layout.tenant.用户姓名'),
    dataIndex: 'realname',
    width: 100,
  },
  {
    title: t('layout.tenant.头像'),
    dataIndex: 'avatar',
    width: 80,
    customRender: render.renderAvatar,
  },
  {
    title: t('layout.tenant.性别'),
    dataIndex: 'sex',
    width: 80,
    sorter: true,
    customRender: ({ text }) => {
      return render.renderDict(text, 'sex');
    },
  },
];

export const searchFormSchema: FormSchema[] = [
  {
    label: t('layout.tenant.账号'),
    field: 'username',
    component: 'JInput',
    //colProps: { span: 6 },
  },
  {
    label: t('layout.tenant.名字'),
    field: 'realname',
    component: 'JInput',
   //colProps: { span: 6 },
  },
  {
    label: t('layout.tenant.性别'),
    field: 'sex',
    component: 'JDictSelectTag',
    componentProps: {
      dictCode: 'sex',
      placeholder: t('layout.tenant.请选择性别'),
      stringToNumber: true,
    },
    //colProps: { span: 6 },
  },
  {
    label: t('layout.tenant.手机号码'),
    field: 'phone',
    component: 'Input',
    //colProps: { span: 6 },
  },
  {
    label: t('layout.tenant.用户状态'),
    field: 'status',
    component: 'JDictSelectTag',
    componentProps: {
      dictCode: 'user_status',
      placeholder: t('layout.tenant.请选择状态'),
      stringToNumber: true,
    },
   //colProps: { span: 6 },
  },
];

export const formSchema: FormSchema[] = [
  {
    label: '',
    field: 'id',
    component: 'Input',
    show: false,
  },
  {
    label: t('layout.tenant.用户账号'),
    field: 'username',
    component: 'Input',
    required: true,
    dynamicDisabled: ({ values }) => {
      return !!values.id;
    },
    dynamicRules: ({ model, schema }) => rules.duplicateCheckRule('sys_user', 'username', model, schema, true),
  },
  {
    label: t('layout.tenant.登录密码'),
    field: 'password',
    component: 'StrengthMeter',
    componentProps:{
      autocomplete: 'new-password',
    },
    rules: [
      {
        required: true,
        message: t('layout.tenant.请输入登录密码'),
      },
      {
        pattern: /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[~!@#$%^&*()_+`\-={}:";'<>?,./]).{8,}$/,
        message:  t('layout.tenant.密码由8位数字、大小写字母和特殊符号组成!'),
      },
    ],
  },
  {
    label: t('layout.tenant.确认密码'),
    field: 'confirmPassword',
    component: 'InputPassword',
    dynamicRules: ({ values }) => rules.confirmPassword(values, true),
  },
  {
    label: t('layout.tenant.用户姓名'),
    field: 'realname',
    required: true,
    component: 'Input',
  },
  {
    label: t('layout.tenant.工号'),
    field: 'workNo',
    required: true,
    component: 'Input',
    dynamicRules: ({ model, schema }) => rules.duplicateCheckRule('sys_user', 'work_no', model, schema, true),
  },
  {
    label: t('layout.tenant.职务'),
    field: 'post',
    required: false,
    component: 'JSelectPosition',
    componentProps: {
      labelKey: 'name',
    },
  },
  {
    label: t('layout.tenant.角色'),
    field: 'selectedroles',
    component: 'ApiSelect',
    componentProps: {
      mode: 'multiple',
      api: getAllRolesListNoByTenant,
      labelField: 'roleName',
      valueField: 'id',
      immediate: false,
    },
  },
  {
    label: t('layout.tenant.所属部门'),
    field: 'selecteddeparts',
    component: 'JSelectDept',
    componentProps: ({ formActionType, formModel }) => {
      return {
        sync: false,
        checkStrictly: true,
        defaultExpandLevel: 2,

        onSelect: (options, values) => {
          const { updateSchema } = formActionType;
          //所属部门修改后更新负责部门下拉框数据
          updateSchema([
            {
              field: 'departIds',
              componentProps: { options },
            },
          ]);

          if(!values){
            formModel.departIds = [];
            return;
          }

          //所属部门修改后更新负责部门数据
          formModel.departIds && (formModel.departIds = formModel.departIds.filter((item) => values.value.indexOf(item) > -1));
        },
      };
    },
  },
  {
    label: t('layout.tenant.租户'),
    field: 'relTenantIds',
    component: 'JSearchSelect',
    componentProps: {
      dict:"sys_tenant,name,id",
      async: true,
      multiple: true
    },
  },
  {
    label: t('layout.tenant.身份'),
    field: 'userIdentity',
    component: 'RadioGroup',
    defaultValue: 1,
    componentProps: ({ formModel }) => {
      return {
        options: [
          { label: t('layout.tenant.普通用户'), value: 1, key: '1' },
          { label: t('layout.tenant.上级'), value: 2, key: '2' },
        ],
        onChange: () => {
          formModel.userIdentity == 1 && (formModel.departIds = []);
        },
      };
    },
  },
  {
    label: t('layout.tenant.负责部门'),
    field: 'departIds',
    component: 'Select',
    componentProps: {
      mode: 'multiple',
    },
    ifShow: ({ values }) => values.userIdentity == 2,
  },
  {
    label: t('layout.tenant.头像'),
    field: 'avatar',
    component: 'JImageUpload',
    componentProps: {
      fileMax: 1,
    },
  },
  {
    label: t('layout.tenant.生日'),
    field: 'birthday',
    component: 'DatePicker',
  },
  {
    label: t('layout.tenant.性别'),
    field: 'sex',
    component: 'JDictSelectTag',
    componentProps: {
      dictCode: 'sex',
      placeholder:  t('layout.tenant.请选择性别'),
      stringToNumber: true,
    },
  },
  {
    label: t('layout.tenant.邮箱'),
    field: 'email',
    component: 'Input',
    required: true,
    dynamicRules: ({ model, schema }) => {
      return [
        { ...rules.duplicateCheckRule('sys_user', 'email', model, schema, true)[0], trigger: 'blur' },
        { ...rules.rule('email', false)[0], trigger: 'blur' },
      ];
    },
  },
  {
    label: t('layout.tenant.手机号'),
    field: 'phone',
    component: 'Input',
    required: true,
    dynamicRules: ({ model, schema }) => {
      return [
        { ...rules.duplicateCheckRule('sys_user', 'phone', model, schema, true)[0], trigger: 'blur' },
        { pattern: /^1[3456789]\d{9}$/, message: t('layout.tenant.手机号码格式有误'), trigger: 'blur' },
      ];
    },
  },
  {
    label: t('layout.tenant.座机'),
    field: 'telephone',
    component: 'Input',
    rules: [{ pattern: /^0\d{2,3}-[1-9]\d{6,7}$/, message:  t('layout.tenant.请输入正确的座机号码') }],
  },
  {
    label: t('layout.tenant.工作流引擎'),
    field: 'activitiSync',
    defaultValue: 1,
    component: 'JDictSelectTag',
    componentProps: {
      dictCode: 'activiti_sync',
      type: 'radio',
      stringToNumber: true,
    },
  },
];

export const formPasswordSchema: FormSchema[] = [
  {
    label: t('layout.tenant.用户账号'),
    field: 'username',
    component: 'Input',
    componentProps: { readOnly: true },
  },
  {
    label: t('layout.tenant.登录密码'),
    field: 'password',
    component: 'StrengthMeter',
    componentProps: {
      placeholder: t('layout.tenant.请输入登录密码'),
    },
    rules: [
      {
        required: true,
        message: t('layout.tenant.请输入登录密码'),
      },
      {
        pattern: /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[~!@#$%^&*()_+`\-={}:";'<>?,./]).{8,}$/,
        message: t('layout.tenant.密码由8位数字、大小写字母和特殊符号组成!'),
      },
    ],
  },
  {
    label: t('layout.tenant.确认密码'),
    field: 'confirmPassword',
    component: 'InputPassword',
    dynamicRules: ({ values }) => rules.confirmPassword(values, true),
  },
];

export const formAgentSchema: FormSchema[] = [
  {
    label: '',
    field: 'id',
    component: 'Input',
    show: false,
  },
  {
    field: 'userName',
    label: t('layout.tenant.用户名'),
    component: 'Input',
    componentProps: {
      readOnly: true,
      allowClear: false,
    },
  },
  {
    field: 'agentUserName',
    label: t('layout.tenant.代理人用户名'),
    required: true,
    component: 'JSelectUser',
    componentProps: {
      rowKey: 'username',
      labelKey: 'realname',
      maxSelectCount: 10,
    },
  },
  {
    field: 'startTime',
    label: t('layout.tenant.代理开始时间'),
    component: 'DatePicker',
    required: true,
    componentProps: {
      showTime: true,
      valueFormat: 'YYYY-MM-DD HH:mm:ss',
      placeholder: t('layout.tenant.请选择代理开始时间'),
      getPopupContainer: () => document.body,
    },
  },
  {
    field: 'endTime',
    label: t('layout.tenant.代理结束时间'),
    component: 'DatePicker',
    required: true,
    componentProps: {
      showTime: true,
      valueFormat: 'YYYY-MM-DD HH:mm:ss',
      placeholder: t('layout.tenant.请选择代理结束时间'),
      getPopupContainer: () => document.body,
    },
  },
  {
    field: 'status',
    label: t('layout.tenant.状态'),
    component: 'JDictSelectTag',
    defaultValue: '1',
    componentProps: {
      dictCode: 'valid_status',
      type: 'radioButton',
    },
  },
];

export const formQuitAgentSchema: FormSchema[] = [
  {
    label: '',
    field: 'id',
    component: 'Input',
    show: false,
  },
  {
    field: 'userName',
    label: t('layout.tenant.用户名'),
    component: 'Input',
    componentProps: {
      readOnly: true,
      allowClear: false,
    },
  },
  {
    field: 'agentUserName',
    label: t('layout.tenant.交接人员'),
    //required: true,
    component: 'JSelectUser',
    componentProps: {
      rowKey: 'username',
      labelKey: 'realname',
      maxSelectCount: 1,
    },
  },
  {
    field: 'startTime',
    label: t('layout.tenant.交接开始时间'),
    component: 'DatePicker',
    //required: true,
    componentProps: {
      showTime: true,
      valueFormat: 'YYYY-MM-DD HH:mm:ss',
      placeholder: t('layout.tenant.请选择交接开始时间'),
      getPopupContainer: () => document.body,
    },
  },
  {
    field: 'endTime',
    label: t('layout.tenant.交接结束时间'),
    component: 'DatePicker',
    //required: true,
    componentProps: {
      showTime: true,
      valueFormat: 'YYYY-MM-DD HH:mm:ss',
      placeholder: t('layout.tenant.请选择交接结束时间'),
      getPopupContainer: () => document.body,
    },
  },
  {
    field: 'status',
    label: t('layout.tenant.状态'),
    component: 'JDictSelectTag',
    defaultValue: '1',
    componentProps: {
      dictCode: 'valid_status',
      type: 'radioButton',
    },
  },
];

//租户用户列表
export const userTenantColumns: BasicColumn[] = [
  {
    title: t('layout.tenant.用户账号'),
    dataIndex: 'username',
    width: 120,
  },
  {
    title: t('layout.tenant.用户姓名'),
    dataIndex: 'realname',
    width: 100,
  },
  {
    title: t('layout.tenant.头像'),
    dataIndex: 'avatar',
    width: 120,
    customRender: render.renderAvatar,
  },
  {
    title: t('layout.tenant.手机号'),
    dataIndex: 'phone',
    width: 100,
  },
  {
    title: t('layout.tenant.部门'),
    width: 150,
    dataIndex: 'orgCodeTxt',
  },
  {
    title: t('layout.tenant.状态'),
    dataIndex: 'status',
    width: 80,
    customRender: ({ text }) => {
      if (text === '1') {
        return '正常';
      } else if (text === '3') {
        return '审批中';
      }
        return '已拒绝';
      
    },
  },
];

//用户租户搜索表单
export const userTenantFormSchema: FormSchema[] = [
  {
    label: t('layout.tenant.账号'),
    field: 'username',
    component: 'Input',
    colProps: { span: 6 },
  },
  {
    label: t('layout.tenant.名字'),
    field: 'realname',
    component: 'Input',
    colProps: { span: 6 },
  },
  {
    label: t('layout.tenant.性别'),
    field: 'sex',
    component: 'JDictSelectTag',
    componentProps: {
      dictCode: 'sex',
      placeholder: t('layout.tenant.请选择性别'),
      stringToNumber: true,
    },
    colProps: { span: 6 },
  },
];
