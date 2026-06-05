<template>
  <div class="pt-16px px-10px flex flex-col h-class">
    <a-input-search v-model:value="searchValue" :placeholder="t('main.index.搜索')" />
    <div class="flex-1 overflow-y-scroll mt-10px">
      <a-tree
        v-if="treeData.length"
        v-model:selectedKeys="model"
        v-model:expandedKeys="expandedKeys"
        defaultExpandAll
        :fieldNames="{ title: 'title', key: 'unitCode', children: 'children' }"
        :tree-data="treeData"
      >
        <template #title="{ title }">
          <span v-if="title.indexOf(searchValue) > -1">
            {{ title.substring(0, title.indexOf(searchValue)) }}
            <span style="color: #f50">{{ searchValue }}</span>
            {{ title.substring(title.indexOf(searchValue) + searchValue.length) }}
          </span>
          <span v-else>{{ title }}</span>
        </template>
      </a-tree>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { useI18n } from '@/hooks/web/useI18n';
  import { ref } from 'vue';
  import { getRegOrgTree } from './api';
  import type { RegOrgNode } from './type2.d';
  import { watchDebounced } from '@vueuse/core';

  const model = defineModel<string[]>();

  const { t } = useI18n();

  const searchValue = ref('');
  const treeData = ref<RegOrgNode[]>([]);
  let originData: RegOrgNode[] = [];
  const expandedKeys = ref<string[]>([]);

  getRegOrgTree().then((res) => {
    treeData.value = res;
    originData = res;
    expandedKeys.value = getAllKeys(res);
  });

  function getAllKeys(nodes: RegOrgNode[]): string[] {
    const keys: string[] = [];

    const traverse = (items: RegOrgNode[]) => {
      items.forEach((item) => {
        if (item.unitCode) {
          keys.push(item.unitCode);
        }
        if (item.children && item.children.length) {
          traverse(item.children);
        }
      });
    };

    traverse(nodes);

    return keys;
  }

  function filterTree(nodes: RegOrgNode[], search: string): RegOrgNode[] {
    return nodes.reduce((acc: RegOrgNode[], node) => {
      const match = node.title.indexOf(search) > -1;
      const filteredChildren = node.children && node.children.length ? filterTree(node.children, search) : [];

      if (match || filteredChildren.length) {
        acc.push({
          ...node,
          children: filteredChildren.length ? filteredChildren : undefined,
        });
      }
      return acc;
    }, []);
  }

  watchDebounced(
    searchValue,
    (newValue) => {
      if (newValue) {
        const filtered = filterTree(originData, newValue);
        treeData.value = filtered;
        expandedKeys.value = getAllKeys(filtered);
      } else {
        treeData.value = originData;
        expandedKeys.value = getAllKeys(originData);
      }
    },
    { debounce: 100 }
  );
</script>

<style scoped lang="less">
  .h-class {
    height: calc(100vh - 250px);
  }
</style>
