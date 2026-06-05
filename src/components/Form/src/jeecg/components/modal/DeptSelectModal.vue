<!--部门选择框-->
<template>
  <div>
    <BasicModal
      v-bind="$attrs"
      @register="register"
      :title="modalTitle"
      width="500px"
      :maxHeight="maxHeight"
      @ok="handleOk"
      destroyOnClose
      @visible-change="visibleChange"
    >
      <BasicTree
        ref="treeRef"
        :treeData="treeData"
        :load-data="sync == false ? null : onLoadData"
        v-bind="getBindValue"
        @select="onSelect"
        @check="onCheck"
        :fieldNames="fieldNames"
        :checkedKeys="checkedKeys"
        :expandedKeys="expandedKeys"
        :multiple="multiple"
        :checkStrictly="getCheckStrictly"
        :search="true"
        :searchValue="searchValue"
        :highlight="true"
        :expandOnSearch="true"
        :filterFn="filterFn"
        :disabledKeys="disabledIds"
        @search="handleSearch"
      />
      <!--树操作部分-->
      <template #insertFooter>
        <a-dropdown placement="top">
          <template #overlay>
            <a-menu>
              <a-menu-item v-if="multiple" key="1" @click="checkALL(true)">全部勾选</a-menu-item>
              <a-menu-item v-if="multiple" key="2" @click="checkALL(false)">取消全选</a-menu-item>
              <a-menu-item key="3" @click="expandAll(true)">展开全部</a-menu-item>
              <a-menu-item key="4" @click="expandAll(false)">折叠全部</a-menu-item>
            </a-menu>
          </template>
          <a-button style="float: left"> 树操作 <Icon icon="ant-design:up-outlined" /> </a-button>
        </a-dropdown>
      </template>
    </BasicModal>
  </div>
</template>
<script lang="ts">
  import { defineComponent, ref, unref, watch } from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { queryDepartTreeSync, queryTreeList } from '@/api/common/api';
  import { useAttrs } from '@/hooks/core/useAttrs';
  import { treeProps } from '@/components/Form/src/jeecg/props/props';
  import { BasicTree, TreeActionType } from '@/components/Tree';
  import { useTreeBiz } from '@/components/Form/src/jeecg/hooks/useTreeBiz';
  import { propTypes } from '@/utils/propTypes';
  import { omit } from 'lodash-es';

  export default defineComponent({
    name: 'DeptSelectModal',
    components: {
      BasicModal,
      BasicTree,
    },
    props: {
      ...treeProps,
      //选择框标题
      modalTitle: {
        type: String,
        default: '部门选择',
      },

      maxHeight: {
        type: Number,
        default: 500,
      },

      value: propTypes.oneOfType([propTypes.string, propTypes.array]),
      defaultIds: {
        type: String,
        default: '',
      },
      disabledIds: {
        type: Array,
        default: [],
      },
    },
    emits: ['register', 'getSelectResult', 'close'],
    setup(props, { emit, refs }) {
      //注册弹框
      const [register, { closeModal }] = useModalInner();
      const attrs = useAttrs();
      const treeRef = ref<Nullable<TreeActionType>>(null);

      //搜索值
      const searchValue = ref('');

      let propValue = props.value === '' ? [] : props.value;

      let temp = { ...unref(props), ...unref(attrs), value: propValue, disabled: false };
      const getBindValue = omit(temp, 'multiple');

      const queryUrl = getQueryUrl();
      const [{ visibleChange, checkedKeys, getCheckStrictly, getSelectTreeData, onCheck, onLoadData, treeData, checkALL, expandAll, onSelect }] =
        useTreeBiz(treeRef, queryUrl, getBindValue, props, emit);
      const searchInfo = ref(props.params);
      const tree = ref([]);
      const expandedKeys = ref([]);

      //替换treeNode中key字段为treeData中对应的字段
      const fieldNames = {
        key: props.rowKey,
      };
      // {children:'children', title:'title', key:'key' }

      watch(
        () => checkedKeys.value, // 监听具体的值而非引用
        (newCheckedKeys) => {
          if (newCheckedKeys && newCheckedKeys.length > 0) {
            expandedKeys.value = generateParentKeys(newCheckedKeys);
          } else {
            // expandedKeys.value = [];
          }
        },
        { immediate: true } // 添加深度监听
      );

      const generateParentKeys = (keys) => {
        const parentKeys = [];

        if (keys && keys.length > 0) {
          keys.forEach((key) => {
            // 特殊格式处理
            const keyisNum = /^\d+$/.test(key);
            if (keyisNum) {
              const parts = key.match(/.{1,4}/g) || [];
              parentKeys.push('A20');
              if (parts) {
                let currentKey = '';
                parts.forEach((match, index) => {
                  currentKey += match;
                  // 只添加非叶子节点（不是最后一个匹配项）
                  if (index < parts.length - 1) {
                    parentKeys.push(currentKey);
                  }
                });
              }
            } else {
              // 使用正则表达式匹配模式
              const pattern = /([A-Z]\d+)/g;
              const matches = key.match(pattern);

              if (matches) {
                let currentKey = '';
                matches.forEach((match, index) => {
                  currentKey += match;
                  // 只添加非叶子节点（不是最后一个匹配项）
                  if (index < matches.length - 1) {
                    parentKeys.push(currentKey);
                  }
                });
              } else {
                parentKeys.push('A20');
              }
            }
          });
        }

        // 去重并返回结果，不直接修改 expandedKeys.value
        return [...new Set(parentKeys)];
      };

      /**
       * 确定选择
       */
      function handleOk() {
        getSelectTreeData((options, values) => {
          //回传选项和已选择的值
          emit('getSelectResult', options, values);
          //关闭弹窗
          closeModal();
        });
      }

      /**
       * 搜索处理
       */
      function handleSearch(value: string) {
        searchValue.value = value;
      }

      /**
       * 自定义过滤函数 - 只搜索部门名称
       */
      function filterFn(searchValue: string, node: any, fieldNames: any) {
        const { title: titleField } = fieldNames;
        const title = node[titleField];

        if (!searchValue) return true;

        return title && title.toLowerCase().includes(searchValue.toLowerCase());
      }

      /** 获取查询数据方法 */
      function getQueryUrl() {
        let queryFn = props.sync ? queryDepartTreeSync : queryTreeList;

        return (params) => {
          const queryParams = { ...params, primaryKey: props.rowKey };

          // 如果params中有pid，则不添加defaultIds参数
          if (!params.pid && props.sync) {
            queryParams.ids = queryParams.ids || props.defaultIds;
          }

          return queryFn(queryParams);
        };
      }

      return {
        tree,
        handleOk,
        searchInfo,
        treeRef,
        treeData,
        handleSearch,
        filterFn,
        searchValue,
        onCheck,
        onSelect,
        checkALL,
        expandAll,
        fieldNames,
        checkedKeys,
        register,
        getBindValue,
        getCheckStrictly,
        visibleChange,
        onLoadData,
        expandedKeys,
        generateParentKeys,
      };
    },
  });
</script>
