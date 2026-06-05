import { Router } from "vue-router";

interface MainTabs {
  refreshPage: () => Promise<void>;
  changeDesign: () => Promise<void>;
  closeAll: (tab: any) => Promise<void>;
  closeLeft: (tab: any) => Promise<void>;
  closeRight: (tab: any) => Promise<void>;
  closeOther: (tab: any) => Promise<void>;
  closeCurrent: () => Promise<void>;
  close: (tab?: RouteLocationNormalized) => Promise<void>;
  setTitle: (title: string, tab?: RouteLocationNormalized) => Promise<void>;
  updatePath: (fullPath: string, tab?: RouteLocationNormalized) => Promise<void>;
  closeSameRoute: (path: any) => void;
}

interface AppState {
  darkMode?: ThemeEnum;
  // Page loading status
  pageLoading: boolean;
  // project config
  projectConfig: ProjectConfig | null;
  // When the window shrinks, remember some states, and restore these states when the window is restored
  beforeMiniInfo: BeforeMiniState;
  // 页面跳转临时参数存储
  messageHrefParams: any,
  // 应用参数
  mainAppProps: MainAppProps,
  // 主应用store
  mainStore?: Pinia,
  // 主应用tabs
  mainTabs?: MainTabs,
}

// 应用参数
export interface MainAppProps {
  container?: HTMLElement;
  // 隐藏侧边栏（菜单）
  hideSider?: boolean;
  // 隐藏顶部
  hideHeader?: boolean;
  // 隐藏 多Tab 切换
  hideMultiTabs?: boolean;

  data?: MainData;

}

export interface MainData {
  // 兼容主应用可能传递的不同 Router 结构（如 currentRoute 为 Ref 或已解包的对象）
  router: Router | { currentRoute: any } | any;
  store: Pinia;
  token: string;
  publicPath: string;
  mainTabs: MainTabs;
}
