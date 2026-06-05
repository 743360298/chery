<template>
  <RouterView>
    <template #default="{ Component, route }">
      <transition
        v-if="Component"
        :name="
          getTransitionName({
            route,
            openCache,
            enableTransition: getEnableTransition,
            cacheTabs: getCaches,
            def: getBasicTransition,
          })
        "
        mode="out-in"
        appear
        ><div :class="{ 'view-only': isDetail }">
          <keep-alive :exclude="excludeList">
            <component :is="Component" v-if="shown" :key="route.fullPath" />
          </keep-alive>
        </div>
      </transition>
    </template>
  </RouterView>
  <FrameLayout v-if="getCanEmbedIFramePage" />
</template>

<script lang="ts">
  import { computed, defineComponent, ref, unref, nextTick, onUnmounted } from 'vue';
  import FrameLayout from '@/layouts/iframe/index.vue';
  import { useRootSetting } from '@/hooks/setting/useRootSetting';
  import { useTransitionSetting } from '@/hooks/setting/useTransitionSetting';
  import { useMultipleTabSetting } from '@/hooks/setting/useMultipleTabSetting';
  import { getTransitionName } from './transition';
  import { useMultipleTabStore } from '@/store/modules/multipleTab';
  import { useRouter } from 'vue-router';
  import { getMicroEventState } from '/@/qiankun/micro/qiankunMicro';
  import eventBus from '@/utils/bus';

  export default defineComponent({
    name: 'PageLayout',
    components: { FrameLayout },
    setup() {
      const { getShowMultipleTab } = useMultipleTabSetting();
      const tabStore = useMultipleTabStore();

      const { getOpenKeepAlive, getCanEmbedIFramePage } = useRootSetting();

      const { getBasicTransition, getEnableTransition } = useTransitionSetting();

      const openCache = computed(() => unref(getOpenKeepAlive) && unref(getShowMultipleTab));
      const router = useRouter();
      const shown = ref(true);
      const excludeList = ref('');

      const getCaches = computed((): string[] => {
        if (!unref(getOpenKeepAlive)) {
          return [];
        }
        return tabStore.getCachedTabList;
      });

      const isDetail = computed(() => {
        return router.currentRoute.value.fullPath.includes('detail');
      });

      const reload = () => {
        const currentRoute = router.currentRoute.value;

        currentRoute.matched.forEach((r) => {
          if (r.name === currentRoute.name) {
            //获取到当前页面的name
            const comName = r.name as string;
            if (comName !== undefined) {
              excludeList.value = comName;
              shown.value = false;
            }
          }
        });

        const _timer = setTimeout(() => {
          clearTimeout(_timer);
          shown.value = true;
          excludeList.value = '';
        }, 200);
      };

      eventBus.on('forcePush', reload);

      getMicroEventState()?.onGlobalStateChange((props) => props?.reloadTab && reload());

      onUnmounted(() => {
        eventBus.off('forcePush');
      });

      return {
        isDetail,
        getTransitionName,
        openCache,
        getEnableTransition,
        getBasicTransition,
        getCaches,
        getCanEmbedIFramePage,
        excludeList,
        shown,
      };
    },
  });
</script>
