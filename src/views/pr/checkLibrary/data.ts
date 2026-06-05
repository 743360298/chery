import { FormSchema } from '@/components/Form';
import type { BasicColumn } from '@/components/Table';
import { useI18n } from '@/hooks/web/useI18n';

const { t } = useI18n();

// 搜索表单配置
export const searchFormSchemas: FormSchema[] = [
  {
    field: 'fileName',
    label: t('main.pr.文件名称'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'version',
    label: t('main.pr.版本'),
    component: 'Input',
    colProps: { span: 8 },
    rulesMessageJoinLabel: false,
    helpMessage: t('main.pr.版本格式说明'),
    //helpComponentProps: { placement: 'top' },
    componentProps: {
      placeholder: t('main.index.请输入'),
      onInput: (e: Event) => {
        const target = e.target as HTMLInputElement;
        let value = target.value || '';
        // 只允许数字、V、v、小数点
        value = value.replace(/[^0-9Vv.]/g, '');
        // 如果以 V 或 v 开头，确保后面是数字
        if (value.match(/^[Vv]/)) {
          // 移除 V 或 v 后的非数字和小数点字符
          const afterV = value.substring(1).replace(/[^0-9.]/g, '');
          value = value[0] + afterV;
        }
        // 如果第一个字符是 V 或 v，转换为大写 V
        if (value.length > 0 && (value[0] === 'v' || value[0] === 'V')) {
          value = 'V' + value.substring(1);
        }
        target.value = value;
      },
    },
    rules: [
      {
        validator: (_rule: any, value: any) => {
          if (!value || value === '') {
            return Promise.resolve();
          }
          const strValue = String(value).trim();
          // 匹配：纯数字 或 V开头+数字（可包含小数点）
          const pattern = /^(V\d+(\.\d+)?|\d+(\.\d+)?)$/i;
          if (!pattern.test(strValue)) {
            return Promise.reject(new Error(t('main.pr.请输入正确版本格式')));
          }
          return Promise.resolve();
        },
        // 使用 none 避免错误提示影响布局；输入时通过 onInput 已做格式约束
        trigger: 'blur',
      },
    ],
  },
  {
    // field: 'uploadBy',
    field: 'createBy',
    label: t('main.pr.上传人'),
    component: 'JSelectUser',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请选择'),
      rowKey: 'username',
      labelKey: 'realname',
      multiple: false,
      isRadioSelection: true,
      showButton: false,
    },
  },
  {
    field: 'uploadTime',
    label: t('main.pr.上传时间'),
    component: 'RangePicker',
    colProps: { span: 8 },
    //labelWidth: '120px',
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
      placeholder: [t('main.pr.开始日期'), t('main.pr.结束日期')],
      style: { width: '100%' },
    },
  },
  {
    field: 'sysOrgCode',
    label: t('main.pr.上传人部门'),
    component: 'JSelectDept',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请选择'),
      multiple: true, // 支持多选
      rowKey: 'orgCode', // 返回 orgCode
      showButton: false,
      checkStrictly: true,
    },
  },
];

// 表格列配置
export const tableColumns: BasicColumn[] = [
  {
    title: t('main.pr.文件名称'),
    dataIndex: 'fileName',
    key: 'fileName',
    align: 'center',
    width: 250,
    ellipsis: true,
  },
  {
    title: t('main.pr.版本'),
    dataIndex: 'version',
    key: 'version',
    align: 'center',
    width: 120,
    customRender: ({ text }) => {
      if (text === undefined || text === null || text === '') {
        return '-';
      }
      const versionNum = Number(text);
      if (Number.isNaN(versionNum)) {
        return text;
      }
      return `V${versionNum}`;
    },
  },
  {
    title: t('main.pr.上传人'),
    dataIndex: 'createBy_dictText',
    key: 'createBy',
    align: 'center',
    width: 150,
  },
  {
    title: t('main.pr.上传人部门'),
    dataIndex: 'sysOrgCode_dictText',
    key: 'sysOrgCode',
    align: 'center',
    width: 180,
  },
  {
    title: t('main.pr.上传时间'),
    dataIndex: 'createTime',
    key: 'createTime',
    align: 'center',
    width: 180,
  },
];
