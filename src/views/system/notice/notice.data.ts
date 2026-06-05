import { BasicColumn, FormSchema } from '@/components/Table';
import { rules } from '@/utils/helper/validator';
import { render } from '@/utils/common/renderUtils';
import { useI18n } from '@/hooks/web/useI18n';

export function useNoticeConfig() {
  const { t } = useI18n();

  const columns: BasicColumn[] = [
    {
      title: t('layout.notice.标题'),
      width: 150,
      dataIndex: 'titile',
    },
    {
      title: t('layout.notice.消息类型'),
      dataIndex: 'msgCategory',
      width: 100,
      customRender: ({ text }) => {
        return render.renderDict(text, 'msg_category');
      },
    },
    {
      title: t('layout.notice.发布人'),
      width: 100,
      dataIndex: 'sender',
    },
    {
      title: t('layout.notice.优先级'),
      dataIndex: 'priority',
      width: 70,
      customRender: ({ text }) => {
        const color = text == 'L' ? 'blue' : text == 'M' ? 'yellow' : 'red';
        return render.renderTag(render.renderDict(text, 'priority'), color);
      },
    },
    {
      title: t('layout.notice.通告对象'),
      dataIndex: 'msgType',
      width: 100,
      customRender: ({ text }) => {
        return render.renderDict(text, 'msg_type');
      },
    },
    {
      title: t('layout.notice.发布状态'),
      dataIndex: 'sendStatus',
      width: 70,
      customRender: ({ text }) => {
        const color = text == '0' ? 'red' : text == '1' ? 'green' : 'gray';
        return render.renderTag(render.renderDict(text, 'send_status'), color);
      },
    },
    {
      title: t('layout.notice.发布时间'),
      width: 100,
      dataIndex: 'sendTime',
    },
    {
      title: t('layout.notice.撤销时间'),
      width: 100,
      dataIndex: 'cancelTime',
    },
  ];

  const searchFormSchema: FormSchema[] = [
    {
      field: 'titile',
      label: t('layout.notice.标题'),
      component: 'JInput',
      colProps: { span: 8 },
    },
  ];

  const formSchema: FormSchema[] = [
    {
      field: 'id',
      label: 'id',
      component: 'Input',
      show: false,
    },
    {
      field: 'msgCategory',
      label: t('layout.notice.消息类型'),
      required: true,
      component: 'JDictSelectTag',
      defaultValue: '1',
      componentProps: {
        type: 'radio',
        dictCode: 'msg_category',
        placeholder: t('layout.notice.请选择类型'),
      },
    },
    {
      field: 'titile',
      label: t('layout.notice.标题'),
      component: 'Input',
      required: true,
      componentProps: {
        placeholder: t('layout.notice.请输入标题'),
      },

      dynamicRules() {
        return [
          {
            validator: (_, value) => {
              return new Promise<void>((resolve, reject) => {
                if (value.length > 100) {
                  reject(t('layout.notice.最长100个字符'));
                }
                resolve();
              });
            },
          },
        ];
      },

    },
    {
      field: 'msgAbstract',
      label: t('layout.notice.摘要'),
      component: 'InputTextArea',
      required: true,
    },
    // {
    //   field: 'endTime',
    //   label: '截至日期',
    //   component: 'DatePicker',
    //   componentProps: {
    //     showTime: true,
    //     valueFormat: 'YYYY-MM-DD HH:mm:ss',
    //     placeholder: '请选择截至日期',
    //   },
    //   dynamicRules: ({ model }) => rules.endTime(model.startTime, true),
    // },
    {
      field: 'msgType',
      label: t('layout.notice.接收用户'),
      defaultValue: 'ALL',
      component: 'JDictSelectTag',
      required: true,
      componentProps: {
        type: 'radio',
        dictCode: 'msg_type',
        placeholder: t('layout.notice.请选择发布范围'),
      },
    },
    {
      field: 'userIds',
      label: t('layout.notice.指定用户'),
      component: 'JSelectUserByDepartment',
      required: true,
      componentProps: {
        rowKey: 'id',

        labelKey: 'realname',

      },
      ifShow: ({ values }) => values.msgType == 'USER',
    },
    {
      field: 'priority',
      label: t('layout.notice.优先级'),
      defaultValue: 'H',
      component: 'JDictSelectTag',
      componentProps: {
        dictCode: 'priority',
        type: 'radio',
        placeholder: t('layout.notice.请选择优先级'),
      },
    },
    {
      field: 'msgContent',
      label: t('layout.notice.内容'),
      component: 'Input',
      render: render.renderTinymce,
    },
  ];

  return {
    columns,
    searchFormSchema,
    formSchema,
  };
}
