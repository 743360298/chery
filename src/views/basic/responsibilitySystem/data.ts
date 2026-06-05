import { BasicColumn } from '@/components/Table';
import { render } from '@/utils/common/renderUtils';
import { useI18n } from '@/hooks/web/useI18n';
import { getDictItemsFromCache } from '@/utils/dict';
const { t } = useI18n();

//列表数据
export const columns: BasicColumn[] = [
  // {
  //   title: t('main.index.大区/地区部'),
  //   align: 'center',
  //   dataIndex: 'regionName',
  //   ellipsis: true,
  // },
  {
    title: t('main.index.人员名称'),
    align: 'center',
    dataIndex: 'commandBy',
    ellipsis: true,
  },
  {
    title: t('main.index.部门名称'),
    align: 'center',
    dataIndex: 'orgCode_dictText',
    ellipsis: true,
  },
  {
    title: t('main.index.邮箱'),
    align: 'center',
    dataIndex: 'email',
    ellipsis: true,
  },
  {
    title: t('main.index.人员类型'),
    align: 'center',
    dataIndex: 'memberType',
    ellipsis: true,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('member_type'));
    },
  },
];

export const columnsDq: BasicColumn[] = [
  {
    title: t('main.index.大区/地区部'),
    align: 'center',
    dataIndex: 'regionName',
    ellipsis: true,
  },
];

export const columnsGj: BasicColumn[] = [
  {
    title: t('main.index.国家'),
    align: 'center',
    dataIndex: 'countryName',
    ellipsis: true,
  },
];

export const columnsZgs: BasicColumn[] = [
  {
    title: t('main.index.子公司名称'),
    align: 'center',
    dataIndex: 'companyName',
    ellipsis: true,
  },
];

export const columnsZzdy: BasicColumn[] = [
  {
    title: t('main.index.作战单元'),
    align: 'center',
    dataIndex: 'jointName',
    ellipsis: true,
  },
];
