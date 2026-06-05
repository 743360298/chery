<template>
  <span v-if="plainText">
    <slot name="plainText" :plainText="plainTextContent">
      <a-tooltip>
        <template #title>{{ plainTextContent ?? '' }}</template>
        {{ plainTextContent ?? '' }}
      </a-tooltip>
    </slot>
  </span>
  <a-cascader
    v-else
    v-bind="props"
    :loading="loading"
    v-model:value="model"
    :options="optionsDepth"
    :load-data="loadData"
    :popup-class-name="autoHeight ? 'auto-height' : ''"
    allow-clear
  />
</template>

<script lang="ts" setup generic="T extends CascaderOptionType">
  import { watch, ref, computed, type ExtractPublicPropTypes, nextTick } from 'vue';
  import { loadTreeData } from '@/api/common/api';
  import type { CascaderProps } from 'ant-design-vue';
  import { useStorage } from '@vueuse/core';
  import type { CascaderOptionType, DefaultOptionType } from 'ant-design-vue/lib/cascader';
  import { Form } from 'ant-design-vue';

  const model = defineModel<string[]>();

  /**
   * vue props 暂不支持复杂类型推断，只能使用单个类型
   * https://cn.vuejs.org/api/sfc-script-setup.html#type-only-props-emit-declarations
   */
  interface Props {
    /**
     * 限制选到第几层级
     */
    depth?: number;
    /**
     * 通过 pcode 分类字段加载数据，
     * 每一层级，单独发接口查
     */
    pcode?: string;
    /**
     * 通过 api 加载数据，
     * 一次性加载所有层级数据
     */
    api?: () => Promise<T[]>;
    /**
     * 是否自动高度
     */
    autoHeight?: boolean;
    /**
     * 是否仅展示文本
     */
    plainText?: boolean;
  }

  const formItemContext = Form.useInjectFormItemContext();

  // 如果要分开单独使用 :model-value 和 @model-value:update
  // 其中 :model-value 如果是多个响应式组合，需要使用 computed 传入，不能直接使用内联写法
  watch(model, formItemContext.onFieldChange, { deep: true, flush: 'post' });

  const props = defineProps<Props & ExtractPublicPropTypes<CascaderProps>>();

  const emit = defineEmits<{
    'options:load': [CascaderOptionType[]];
    'optionsDepth:load': [CascaderOptionType[]];
  }>();

  const options = ref<CascaderOptionType[]>([]);

  watch(options, (newVal) => {
    if (newVal) {
      emit('options:load', newVal);
    }
  });

  const valueField = computed(() => props.fieldNames?.value || 'value');
  const labelField = computed(() => props.fieldNames?.label || 'label');

  const plainTextContent = computed(() => {
    if (!model.value || model.value.length === 0) return '-';
    const labels: string[] = [];

    function findLabelByValue(value: string[], options: CascaderOptionType[]) {
      const target = options.find((item) => item[valueField.value] === value.at(0));
      if (target) {
        labels.push(target[labelField.value]);
      }

      if (target?.children?.length && value.length > 1) {
        findLabelByValue(value.slice(1), target.children);
      }

      if (!target) {
        labels.push(String(value.at(0)));
      }
    }

    findLabelByValue(model.value, optionsDepth.value);
    return labels.join('/') ?? '==';
  });

  const optionsDepth = computed(() => {
    if (!props.depth) {
      return options.value;
    }

    function main(arr: CascaderOptionType[], depth: number): CascaderOptionType[] {
      return (
        arr?.map((item) => {
          const newItem = { ...item };
          if (depth > 0 && Array.isArray(newItem.children)) {
            newItem.children = main(newItem.children, depth - 1);
          } else {
            newItem.children = [];
          }
          return newItem;
        }) ?? []
      );
    }

    return main(options.value, +props.depth - 1);
  });

  watch(optionsDepth, (newVal) => {
    if (newVal) {
      emit('optionsDepth:load', newVal);
    }
  });

  const loading = ref(false);
  initByApi();
  async function initByApi() {
    if ('api' in props && props.api) {
      await nextTick();
      loading.value = true;
      props
        .api()
        .then((res) => {
          options.value = res;
        })
        .finally(() => {
          loading.value = false;
        });
    }
  }

  const riskNamesStore = useStorage<Record<string, CascaderOptionType[]>>('risk-names-store', {}, sessionStorage, { mergeDefaults: true });

  initByPCode();
  function initByPCode() {
    if ('pcode' in props && props.pcode) {
      watch(() => props.pcode, initTreeRoot, { immediate: true });
      watch([options, model], ([newOptions, newModel]) => {
        if (!newOptions.length || !newModel?.length) {
          return;
        }

        const traverse = (index: number, currentOptions: CascaderOptionType[]) => {
          if (index >= newModel.length - 1) return;
          const code = newModel[index];
          const find = currentOptions.find((item) => item[valueField.value] === code);

          if (!find) return;

          if (!find.children && find.key) {
            loadLeaf(find.key, find).then(() => traverse(index + 1, find.children!));
          } else if (find.children) {
            traverse(index + 1, find.children);
          }
        };

        traverse(0, newOptions);
      });
    }
  }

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
        riskNamesStore.value[props.pcode!] = options.value;
      }
    });
  }

  const loadData: CascaderProps['loadData'] = async (selectedOptions) => {
    const targetOption = selectedOptions.at(-1);
    if (!targetOption) {
      return;
    }
    try {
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

  defineExpose({
    reload() {
      options.value = [];
      initByPCode();
      initByApi();
    },
  });
</script>

<style>
  .auto-height.ant-cascader-dropdown .ant-cascader-menu {
    height: auto;
  }
</style>
