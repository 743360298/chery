import { Modal } from 'ant-design-vue';
import { useI18n } from '@/hooks/web/useI18n';

import { RouteLocationRaw } from 'vue-router';
import microHelper from '@/utils/microHelper';

const { t } = useI18n();

export default {
  /**
   * 是否确认关闭当前页面 二次确认
   * @param isClose 是否直接关闭
   * @param route 可选，如果传入路径或路由对象，确认关闭后会自动跳转
   */
  confirmClose(isClose = true, route?: string | RouteLocationRaw): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      const title = t('main.index.确认关闭');
      const content = t('main.index.确定关闭当前页面');
      Modal.confirm({
        title: title,
        content: content,
        okType: 'primary',
        onOk: async () => {
          try {
            if (isClose) {
              if (route) {
                await microHelper.closeAndPush(route);
              } else {
                await microHelper.closeCurrent();
              }
            }
            resolve(true);
          } catch {
            resolve(false);
          }
        },
        onCancel: () => {
          resolve(false);
        },
      });
    });
  },

  /**
   * 是否确认关闭当前弹框 二次确认
   * @constructor
   */
  confirmCloseModal(): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      const title = t('main.index.确认取消');
      const content = t('main.index.取消会丢失未保存数据确认取消');
      Modal.confirm({
        title: title,
        content: content,
        okType: 'primary',
        onOk: () => {
          resolve(true);
        },
        onCancel: () => {
          resolve(false);
        },
      });
    });
  },

  /**
   * 是否确认提交 二次确认
   * @constructor
   */
  confirmSubmission(
    content = t('main.index.是否提交当前页面数据'),
    title = t('main.index.确认提交'),
    okText = t('sys.btn.确认'),
    cancelText = t('sys.btn.取消')
  ): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      Modal.confirm({
        title: title,
        content: content,
        okType: 'primary',
        okText: okText,
        cancelText: cancelText,
        onOk: () => {
          resolve(true);
        },
        onCancel: () => {
          resolve(false);
        },
      });
    });
  },

  /**
   * 是否确认保存 二次确认
   * @constructor
   */
  confirmSave(content = t('main.index.是否保存当前页面数据')): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      const title = t('main.index.确认保存');
      Modal.confirm({
        title: title,
        content: content,
        okType: 'primary',
        onOk: () => {
          resolve(true);
        },
        onCancel: () => {
          resolve(false);
        },
      });
    });
  },

  /**
   * 是否确认删除 二次确认
   * @constructor
   */
  confirmDelete(content: string = t('main.ct.是否删除该数据')): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      const title = t('main.ct.是否确认');
      Modal.confirm({
        title: title,
        content: content,
        okType: 'primary',
        onOk: () => {
          resolve(true);
        },
        onCancel: () => {
          resolve(false);
        },
      });
    });
  },
};
