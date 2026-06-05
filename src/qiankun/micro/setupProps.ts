import { useUserStoreWithOut } from '@/store/modules/user';
import { useAppStoreWithOut } from '@/store/modules/app';
import { useLocaleStoreWithOut } from '@/store/modules/locale';
import { useDictStore } from '@/store/modules/dict';
import { MainAppProps } from '/#/main';
import { usePermissionStoreWithOut } from '/@/store/modules/permission';
import { initAppConfigStore } from '/@/logics/initAppConfig';
import { MicroHelper } from '/@/utils/microHelper';

// 配置主应用参数, 当作为乾坤子应用时，会从props中获取数据
export function setupProps(props?: MainAppProps) {
  if (!props) {
    return;
  }

  const userStore = useUserStoreWithOut();
  const appStore = useAppStoreWithOut();
  const localeStore = useLocaleStoreWithOut();
  const dictStore = useDictStore();
  const permissionStore = usePermissionStoreWithOut();
  // 同步主应用数据
  if (props.data) {
    const state = props.data.store?.state.value;
    // 这里无需再次设置持久缓存的token，因为token是通过props传递的
    userStore.setToken(props.data.token);
    // 同步用户信息
    userStore.setUserInfo(state['app-user']?.userInfo || {});
    // 同步语言信息
    localeStore.setLocaleInfo(state['app-locale']?.localInfo || {});
    // 同步字典信息
    dictStore.setAllDictItems(state['dict']?.dictItems || []);
    // 同步权限数据
    permissionStore.setAuthData(state['app-permission'] || {});
    // 同步主题数据
    appStore.setDarkMode(state['app']?.darkMode ?? state['app']?.projectConfig.themeMode);
    // 同步主应用状态
    appStore.setMainStore(props.data.store);
    appStore.setMainTabs(props.data.mainTabs);
    // 同步helper数据
    MicroHelper.setup(props.data);
    // 初始化内部系统配置
    initAppConfigStore(state['app']?.projectConfig);
  }

  appStore.setMainAppProps(props);
}
