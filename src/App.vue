<template>
  <ConfigProvider :theme="appTheme" :locale="getAntdLocale">
    <AppProvider>
      <RouterView />
    </AppProvider>
  </ConfigProvider>
</template>

<script lang="ts" setup>
  import { watch, ref, onBeforeMount } from 'vue';
  import { theme, ConfigProvider } from 'ant-design-vue';
  import { AppProvider } from '@/components/Application';
  // import { useTitle } from '@/hooks/web/useTitle';
  import { useLocale } from '@/locales/useLocale';
  import { useAppStore } from '@/store/modules/app';
  import { useRootSetting } from '@/hooks/setting/useRootSetting';
  import { ThemeEnum } from '@/enums/appEnum';
  import { changeTheme } from '@/logics/theme/index';
  import { useDictStore } from '@/store/modules/dict';
  import { useUserStoreWithOut } from '@/store/modules/user';
  const dictStore = useDictStore();
  const appStore = useAppStore();
  const userStore = useUserStoreWithOut();
  // 解决日期时间国际化问题
  import 'dayjs/locale/zh-cn';
  import { checkIsQiankunMicro } from './qiankun/micro';
  // support Multi-language
  const { getAntdLocale } = useLocale();

  // useTitle();
  const modeAction = (data) => {
    if (data.token) {
      if (getDarkMode.value === ThemeEnum.DARK) {
        Object.assign(data.token, { colorTextBase: 'fff' });
      } else {
        Object.assign(data.token, { colorTextBase: '#333' });
      }

      // 定义主题色 css 变量
      if (data.token.colorPrimary) {
        document.documentElement.style.setProperty('--j-global-primary-color', data.token.colorPrimary);
      }
    }
  };

  const appTheme: any = ref({});
  const { getDarkMode } = useRootSetting();
  watch(
    () => getDarkMode.value,
    (newValue) => {
      delete appTheme.value.algorithm;
      if (newValue === ThemeEnum.DARK) {
        appTheme.value.algorithm = theme.darkAlgorithm;
      }

      if (import.meta.env.PROD) {
        changeTheme(appStore.getProjectConfig.themeColor);
      }

      modeAction(appTheme.value);
      appTheme.value = {
        ...appTheme.value,
      };
    },
    { immediate: true }
  );
  watch(
    appStore.getProjectConfig,
    (newValue) => {
      const primary = newValue.themeColor;
      const result = {
        ...appTheme.value,
        ...{
          token: {
            colorPrimary: primary,
            wireframe: true,
            fontSize: 14,
            colorTextBase: '#333',
            colorSuccess: '#55D187',
            colorInfo: primary,
            borderRadius: 4,
            sizeStep: 4,
            sizeUnit: 4,
            colorWarning: '#EFBD47',
            colorError: '#ED6F6F',
            fontFamily:
              '-apple-system,BlinkMacSystemFont,Segoe UI,PingFang SC,Hiragino Sans GB,Microsoft YaHei,Helvetica Neue,Helvetica,Arial,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol',
          },
        },
      };
      appTheme.value = result;
      modeAction(result);
    },
    { immediate: true }
  );
  setTimeout(() => {
    appStore.getProjectConfig?.themeColor && changeTheme(appStore.getProjectConfig.themeColor);
  }, 300);

  onBeforeMount(() => {
    // 独立运行时，需要查询字典，否则作为子应用时，字典数据与主应用同步
    if (!checkIsQiankunMicro()) {
      const token = userStore.getToken;

      if (token) {
        dictStore.queryAllDictItems();
      }
    }
  });
</script>
<style lang="less">
  img {
    display: inline-block;
  }
</style>
