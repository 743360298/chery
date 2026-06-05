<template>
  <TheCascader v-bind="{ ...defaultsProps, ...attrs }" @change="mergeOnChange" v-model="mainBodies">
    <template v-for="(_, name) in $slots" :key="name" #[name]="scope">
      <slot :name="name" v-bind="scope"></slot>
    </template>
  </TheCascader>
</template>

<script lang="ts">
  import { getRegOrgTree, getRegOrgTreeByUser } from './api';
  import type { RegOrgNode } from './type';

  let cachedRegOrgTree: Promise<RegOrgNode[]> | null = null;
  let cachedRegOrgTreeByUser: Promise<RegOrgNode[]> | null = null;

  const getRegOrgTreeCached = () => {
    if (!cachedRegOrgTree) {
      cachedRegOrgTree = getRegOrgTree().catch(() => {
        cachedRegOrgTree = null;
        return [];
      });
    }
    return cachedRegOrgTree;
  };

  const getRegOrgTreeByUserCached = () => {
    if (!cachedRegOrgTreeByUser) {
      cachedRegOrgTreeByUser = getRegOrgTreeByUser().catch(() => {
        cachedRegOrgTreeByUser = null;
        return [];
      });
    }
    return cachedRegOrgTreeByUser;
  };
</script>

<script lang="ts" setup>
  import TheCascader from './TheCascader.vue';

  import { useI18n } from '@/hooks/web/useI18n';
  import type { ItemType } from './type';
  import { computed, useAttrs, watch } from 'vue';

  import type { ComponentProps } from 'vue-component-type-helpers';

  const attrs = useAttrs();

  const props = defineProps<{ byUser?: boolean }>();

  const mainBody = defineModel<string | string[]>();

  // 只取最后一个
  const mainBodies = computed({
    get: () => {
      const string2arr = (value?: string) => {
        return value ? [value.slice(0, 4), value.slice(0, 8), value.slice(0, 12), value.slice(0, 16)].splice(0, value.length / 4) : [];
      };

      if (Object.hasOwn(attrs, 'multiple')) {
        return (mainBody.value as string[])?.map((item) => string2arr(item));
      }
      return string2arr(mainBody.value as string);
    },
    set: (value: string[]) => {
      if (Object.hasOwn(attrs, 'multiple')) {
        mainBody.value = value.map((item) => item.at(-1)) as string[];
      } else {
        mainBody.value = value?.at(-1) ?? '';
      }
    },
  });

  const { t } = useI18n();

  const emit = defineEmits<{
    emitMainBodyType: [ItemType['mainBodyType'] | undefined];
    emitMainBodies: [string[]];
  }>();

  watch(mainBodies, (newVal) => {
    emit('emitMainBodies', newVal);
  });

  type TheCascaderProps = ComponentProps<typeof TheCascader>;

  const defaultsProps = computed(
    () =>
      ({
        api: props.byUser ? getRegOrgTreeByUserCached : getRegOrgTreeCached,
        fieldNames: {
          label: 'title',
          value: 'unitCode',
          children: 'children',
        },
        showSearch: true,
        changeOnSelect: true,
        placeholder: t('main.index.请选择'),
      }) satisfies TheCascaderProps
  );

  const onChange = (_value: unknown, selectedOptions: RegOrgNode[]) => {
    const lastNode = selectedOptions.at(-1);

    if (!lastNode) {
      emit('emitMainBodyType', undefined);
      return;
    }
    emit(
      'emitMainBodyType',
      (
        {
          0: 'region',
          1: 'country',
          2: 'subsidiary',
          3: 'unit',
        } as const
      )[lastNode.depth]
    );
  };

  const mergeOnChange: typeof onChange = (...args) => {
    if (typeof attrs.onChange === 'function') {
      attrs.onChange(...args);
    }
    onChange(...args);
  };
</script>
