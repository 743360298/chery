<template>
  <a-cascader v-model:value="model" :options="optionsDepth" :loadData="loadData" v-bind="attrs" />
</template>

<script lang="ts" setup>
  import { watch, ref, useAttrs, computed } from 'vue';
  import { loadTreeData } from '@/api/common/api';
  import type { CascaderProps } from 'ant-design-vue';
  import { useStorage } from '@vueuse/core';
  import { CascaderOptionType, DefaultOptionType } from 'ant-design-vue/lib/cascader';
  import { Form } from 'ant-design-vue';

  const model = defineModel<string[]>();

  const formItemContext = Form.useInjectFormItemContext();

  watch(model, formItemContext.onFieldChange, { deep: true, flush: 'post' });

  defineOptions({
    inheritAttrs: false,
  });

  const attrs = useAttrs();

  interface PCode {
    pcode: string;
  }

  interface Api {
    api: <T extends Option[]>() => PromiseLike<T>;
  }

  const props = withDefaults(defineProps<(PCode | Api) & { depth?: number }>(), {
    // fieldNames: () => ({ label: 'title', value: 'code', children: 'children' }),
  });

  const options = ref<Option[]>([]);

  const optionsDepth = computed(() => {
    if (!props.depth) {
      return options.value;
    }

    function main(arr: Option[], depth: number) {
      arr.forEach((item) => {
        if (depth > 0) {
          item.children = main(item.children, depth - 1);
        } else {
          item.children = [];
        }
      });

      return arr;
    }

    return main([...options.value], +props.depth - 1);
  });

  const riskNamesStore = useStorage<Record<string, Option[]>>(
    'risk-names-store',
    {},
    sessionStorage,
    { mergeDefaults: true } // <--
  );

  if ('pcode' in props && props.pcode) {
    watch(() => props.pcode, initTreeRoot, { immediate: true });
    watch([options, model], ([newOptions, newModel]) => {
      if (!newOptions.length || !newModel?.length) {
        return;
      }

      const traverse = (index: number, options: Option[]) => {
        if (index >= newModel.length - 1) return;
        const code = newModel[index];
        const find = options.find((item) => item.code === code);

        if (!find) return;

        if (!find.children && find.key) {
          loadLeaf(find.key, find).then(() => traverse(index + 1, find.children));
        } else if (find.children) {
          traverse(index + 1, find.children);
        }
      };

      traverse(0, newOptions);
    });
  } else if ('api' in props && props.api) {
    props.api().then((res) => {
      options.value = res;
    });
  }

  type Option = {
    key: string;
    title: string;
    icon: null;
    parentId: string;
    value: null;
    code: string;
    children: Option[];
    leaf: boolean;
  } & CascaderOptionType;

  function initTreeRoot() {
    if (!('pcode' in props) || !props.pcode) {
      return;
    }

    if (Array.isArray(riskNamesStore.value[props.pcode]) && riskNamesStore.value[props.pcode].length > 0) {
      options.value = riskNamesStore.value[props.pcode];
      return;
    }

    loadTreeData({
      pcode: props.pcode,
    }).then((res) => {
      if (Array.isArray(res) && res.length > 0) {
        options.value = res.map((i) => ({
          ...i,
          isLeaf: i.leaf,
        }));
        riskNamesStore.value[props.pcode] = options.value;
      }
    });
  }

  function loadLeaf(pid: string, currentOption: DefaultOptionType) {
    return loadTreeData({
      pid,
    }).then((res) => {
      if (Array.isArray(res) && res.length > 0) {
        currentOption.children = res.map((i) => ({
          ...i,
          isLeaf: i.leaf,
        }));
        // @ts-ignore
        riskNamesStore.value[`${props.pcode}-${currentOption.key}`] = currentOption.children;
      }
    });
  }

  const loadData: CascaderProps['loadData'] = async (selectedOptions) => {
    try {
      const targetOption = selectedOptions[selectedOptions.length - 1];

      if (Array.isArray(targetOption.children) && targetOption.children.length > 0) {
        return;
      }

      // 以下仅为 pcode 情况的缓存处理
      if (
        Array.isArray(riskNamesStore.value[`${props.pcode}-${targetOption.key}`]) &&
        riskNamesStore.value[`${props.pcode}-${targetOption.key}`].length > 0
      ) {
        targetOption.children = riskNamesStore.value[`${props.pcode}-${targetOption.key}`];
        return;
      }

      targetOption.loading = true;
      await loadLeaf(targetOption.key, targetOption);
    } catch {
      // holder
    } finally {
      targetOption.loading = false;
    }
  };
</script>
