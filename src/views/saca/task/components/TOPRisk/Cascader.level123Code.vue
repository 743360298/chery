<template>
  <TheCascader
    pcode="C04"
    :fieldNames="{ label: 'title', value: 'code', children: 'children' }"
    showSearch
    change-on-select
    treeNodeFilterProp="title"
    :placeholder="t('main.index.请选择')"
    v-bind="attrs"
  />
</template>

<script lang="ts" setup>
  import TheCascader from './TheCascader.vue';
  import { useAttrs } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';

  const { t } = useI18n();

  const attrs = useAttrs();
</script>
