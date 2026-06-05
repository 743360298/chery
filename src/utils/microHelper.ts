import { router } from '../router';
import { RouteLocationRaw, Router } from 'vue-router';
import eventBus from '@/utils/bus';
import { nextTick } from 'vue';
import { MainData, MainTabs } from '/#/main';

// 记录强制刷新过的页面
const _forcePushCache = new Set();

export class MicroHelper {
  static _mainRouter: Router;
  static _mainTabs: MainTabs | undefined;

  static setup(data: MainData) {
    if (!data) {
      return;
    }
    // 同步主应用标签
    MicroHelper._mainRouter = data.router;
    MicroHelper._mainTabs = data.mainTabs;
  }
  // 关闭当前标签页
  closeCurrent(route?: string | RouteLocationRaw) {
    if (route) {
      return this.closeAndPush(route);
    }
    return MicroHelper._mainTabs?.closeCurrent();
  }
  // 设置标签页标题
  setTitle(title: string) {
    return MicroHelper._mainTabs?.setTitle(title);
  }

  // 刷新当前标签页
  refreshCurrent() {
    return MicroHelper._mainTabs?.refreshPage();
  }
  /**
   * 关闭当前标签页并跳转到指定路径
   * @param route 路径或路由对象
   */
  async closeAndPush(route?: string | RouteLocationRaw) {
    await MicroHelper._mainTabs?.closeCurrent();
    await router.isReady();

    if (route) {
      return router.push(route);
    }
  }
  /**
   * 强制路由不缓存
   * @param route 路由对象（不允许路径，需要使用路由名称）
   */
  async forcePush(route: RouteLocationRaw) {
    await router.push(route);

    const currPath = router.currentRoute.value.fullPath;

    if (_forcePushCache.has(currPath)) {
      nextTick(() => {
        eventBus.emit('forcePush');
      });
    } else {
      _forcePushCache.add(currPath);
    }
  }
  /**
   * 子应用路由跳转
   * @param path 路由路径
   */
  async mainPush(path: string) {
    await MicroHelper._mainRouter.push(path);
  }

  /**
   * 保存/提交 刷新列表
   */
  async reloadPage(viewName) {
    await nextTick();
    await eventBus.emit('reloadPage', viewName);
  }
}

export default new MicroHelper();
