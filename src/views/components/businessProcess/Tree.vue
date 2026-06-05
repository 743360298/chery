<template>
  <a-col :class="{ 'disable-item': disabled }" :span="24 / span">
    <a-form-item :name="prop" :rules="computedRules" :label-col="labelCol" :wrapper-col="wrapperCol">
      <template v-if="hasLabel" #label>
        <a-tooltip :title="label" placement="topLeft" :mouse-enter-delay="0.8" :mouse-leave-delay="0.1">
          <span class="cs-form-item-label">{{ label }}</span>
        </a-tooltip>
      </template>
      <a-tree-select
        allowClear
        labelInValue
        style="width: 100%"
        :disabled="disabledItem"
        :dropdownStyle="{ maxHeight: '400px', overflow: 'auto' }"
        showCheckedStrategy="SHOW_ALL"
        :placeholder="placeholder"
        :loadData="asyncLoadTreeData"
        :value="treeValue"
        :treeData="treeData"
        :multiple="multiple"
        :fieldNames="fieldNames"
        :treeCheckable="false"
        :tree-node-filter-prop="'name'"
        @change="onChange"
      >
      </a-tree-select>
    </a-form-item>
  </a-col>
</template>

<script setup lang="ts">
  import type { Rule } from 'ant-design-vue/es/form';
  import { computed, inject, ref, watch, type ComputedRef, type Component, nextTick, onMounted } from 'vue';
  import { useRoute } from 'vue-router';
  import { useRuleFormItem } from '@/hooks/component/useFormItem';

  import { useI18n } from '@/hooks/web/useI18n';
  import { list } from '@/views/basic/businessProcess/api';

  type BaseModelValue = string | number | undefined | [string, string] | string[];
  type SelectModelValue = [string, Array<string | number>] | [string, Record<string, unknown>];
  type ModelValue = BaseModelValue | SelectModelValue;
  const { t } = useI18n();

  interface Props {
    /** 双向绑定的值 */
    modelValue?: ModelValue;
    /** 表单项标签 */
    label?: string;
    /** 表单项prop (用于表单验证) */
    prop?: string;
    /** 是否必填 */
    required?: boolean;
    check?: boolean;
    requiredText?: string;
    /** 是否只读 **/
    readonly?: boolean;
    /** 是否禁用 all **/
    // disabled?: boolean
    /** 是否禁用 item **/
    disabledItem?: boolean;
    placeholder?: string;
    /** 字典编码 **/
    code?: string;
    /** 字典编码 级联 **/
    pcode?: string;
    /** 验证规则 */
    rules?: Rule | Rule[];
    /** 表单组件类型 */
    formType?: 'input' | 'radio' | 'datePicker' | 'select' | 'imageUpload' | 'textarea' | 'checkbox' | 'cascader';
    /**  */
    filterable?: boolean;
    /** 列数 规则：24/n **/
    span?: number;
    labelCol?: object;
    wrapperCol?: object;
    rows?: string | number;
    suffix?: string;
    valueFormat?: string;
    disabledOption?: string[];
    options?: Option[]; // 固定选项值
    isOption?: boolean; // 固定获取传过来的选项值
    limit?: number;
    size?: number;
    multiple?: boolean;
    isApproval?: boolean; // 是否是审批，审批状态添加审批常用语
    accept?: string;
    viewOnly?: boolean;
    maxlength?: number;
    pId?: string;
    name?: string;
    /** 最小可选择层级（只能选择此层级及以后的节点，如设置为3，则只能选择L3、L4、L5...） */
    minSelectLevel?: number;
  }
  const props = withDefaults(defineProps<Props>(), {
    formType: 'input',
    required: false,
    isApproval: false,
    check: false,
    isOption: false,
    multiple: false,
    requiredText: '',
    label: '',
    labelWidth: '160px',
    rules: () => [],
    viewOnly: false,
    maxlength: 500,
    pId: '',
    name: '',
    minSelectLevel: 0,
  });

  interface Option {
    text: string;
    value: string | number;
  }

  const route = useRoute();
  const action = (route.params.type as string) || '';

  // 内部值
  const inputValue = ref<ModelValue>(props.modelValue);

  // 注入的全局属性
  const disabled = inject<boolean>('disabled', false);
  const formRef = inject<any>('ruleFormRef');

  const treeValue = ref();
  const treeData = ref<any[]>([]);
  const emitData = ref<any[]>([]);
  const [state, , , formItemContext] = useRuleFormItem(props, 'modelValue', 'change', emitData);

  const fieldNames = {
    value: 'id',
    label: 'name',
    children: 'children',
    isLeaf: 'isLeaf',
  };

  const hasLabel = computed(() => {
    return props.label && props.label.trim() !== '';
  });

  // 计算验证规则
  const computedRules: ComputedRef<Rule[]> = computed(() => {
    const rules = Array.isArray(props.rules) ? [...props.rules] : [props.rules];
    if (props.required) {
      rules.unshift({
        required: ['edit', 'add'].includes(action) || props.check,
        message: props.requiredText || `${props?.label}${t('sys.form.不能为空')}`,
        trigger: props.formType === 'input' ? 'blur' : 'change',
      });
    }
    return rules;
  });

  const emit = defineEmits<{
    (e: 'update:modelValue', value: ModelValue): void;
    (e: 'change', value: ModelValue): void;
  }>();

  // 监听props变化
  watch(
    () => props.modelValue,
    (newVal) => {
      if (newVal === '') {
        treeValue.value = undefined;
      } else if (newVal) {
        // TreeSelect使用labelInValue模式，需要提供完整的{label, value}格式
        // 从treeData中查找对应节点以获取label
        const findNodeLabel = (nodes, targetValue) => {
          for (let node of nodes) {
            if (node.id === targetValue) {
              return node.name;
            }
            if (node.children && node.children.length > 0) {
              const label = findNodeLabel(node.children, targetValue);
              if (label) return label;
            }
          }
          return null;
        };

        const label = findNodeLabel(treeData.value, newVal);
        if (label) {
          treeValue.value = { label, value: newVal };
        } else {
          // 如果还没加载到对应节点，暂时只设置value
          treeValue.value = { label: '', value: newVal };
        }
      }
    },
    { immediate: true }
  );
  watch(
    () => props.pId,
    async () => {
      await nextTick();
      if (props.pId) {
        await loadRoot();
      }
    },
    { deep: true, immediate: true }
  );
  watch(
    () => props.modelValue,
    async (val) => {
      await nextTick();
      treeValue.value = {
        label: props.name,
        value: val,
      };
    },
    { immediate: true }
  );

  // 处理值变化
  watch(
    inputValue,
    async (newVal) => {
      emit('update:modelValue', newVal);
      // emit('change', newVal)

      if (newVal && props.required) {
        await nextTick();
        formRef?.value?.clearValidate?.(props.prop as string);
      }
    },
    { deep: true }
  );

  const changeVal = (val: ModelValue) => {
    emit('change', val);
  };

  /**
   * 判断节点是否应该被禁用（根据层级限制）
   * @param level 节点层级字符串，如 'L1', 'L2', 'L3'
   * @returns 是否禁用
   */
  const isNodeDisabled = (level: string): boolean => {
    if (!props.minSelectLevel || props.minSelectLevel === 0) {
      return false;
    }
    // 从层级字符串中提取数字，如 'L1' -> 1, 'L2' -> 2
    const levelNum = parseInt(level?.replace(/\D/g, '') || '0', 10);
    return levelNum < props.minSelectLevel;
  };

  const addChildren = (pid, children, treeArray) => {
    if (treeArray && treeArray.length > 0) {
      for (let item of treeArray) {
        if (item.key === pid) {
          if (!children || children.length === 0) {
            item.isLeaf = true;
          } else {
            item.children = children;
          }
          break;
        } else {
          addChildren(pid, children, item.children);
        }
      }
    }
  };

  /**
   * 递归设置节点的禁用状态
   */
  const setNodeDisabledRecursive = (node: any) => {
    // 设置当前节点
    node.value = node.key;
    if (node.children.length === 0) {
      node.isLeaf = true;
    } else {
      node.isLeaf = false;
    }
    // 根据层级限制设置禁用和不可选状态
    const shouldDisable = isNodeDisabled(node.level);
    node.disabled = shouldDisable;
    node.selectable = !shouldDisable;

    // 递归处理子节点
    if (node.children && node.children.length > 0) {
      node.children.forEach((child: any) => {
        setNodeDisabledRecursive(child);
      });
    }
  };

  const loadRoot = () => {
    let param = {
      businessDomain: props.pId,
    };
    list(param).then((res) => {
      if (res && res.length > 0) {
        // 递归设置所有节点的属性
        res.forEach((node) => {
          setNodeDisabledRecursive(node);
        });
        treeData.value = res;
      }
    });
  };

  const asyncLoadTreeData = (treeNode) => {
    return new Promise<void>((resolve) => {
      if (treeNode.children && treeNode.children.length > 0) {
        resolve();
        return;
      }
      let pid = treeNode.id;
      let param = {
        pid: pid,
      };
      list(param).then((res) => {
        if (res) {
          // 递归设置所有节点的属性
          res.forEach((node) => {
            setNodeDisabledRecursive(node);
          });
          addChildren(pid, res, treeData.value);
          resolve();
        }
      });
    });
  };

  const backValue = (value, label) => {
    let obj = {};
    if (props.back) {
      obj[props.back] = label;
    }
    emit('update:modelValue', value);
    emit('change', value, obj);
  };

  const getparentlist = (targetId, treeNodes, path = []) => {
    for (let node of treeNodes) {
      const currentPath = [...path, node.id];

      // 找到目标节点，返回完整路径
      if (node.id === targetId) {
        return currentPath;
      }

      // 递归查找子节点
      if (node.children && node.children.length > 0) {
        const result = getparentlist(targetId, node.children, currentPath);
        if (result) {
          return result;
        }
      }
    }

    // 未找到目标节点
    return null;
  };

  const onChange = (value) => {
    if (!value) {
      treeValue.value = undefined;
      emit('update:modelValue', '');
      emit('change', '');
    } else if (Array.isArray(value)) {
      let labels = [];
      let values = value.map((item) => {
        labels.push(item.label);
        return item.value;
      });
      backValue(values.join(','), labels.join(','));
      treeValue.value = value;
    } else {
      // 单选模式：从 treeData 中查找完整数据
      const findNode = (nodes) => {
        for (let node of nodes) {
          if (node.id === value.value) {
            return node;
          }
          if (node.children) {
            const found = findNode(node.children);
            if (found) return found;
          }
        }
        return null;
      };
      const fullData = findNode(treeData.value) || value;
      const ancestorIds = getparentlist(value.value, treeData.value);

      // 传递完整数据对象
      emit('update:modelValue', value.value);
      emit('change', fullData, ancestorIds);
      treeValue.value = value;
    }

    nextTick(() => {
      formItemContext?.onFieldChange();
    });
  };
</script>

<style lang="less">
  .cs-form-item-label {
    display: inline-block;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    vertical-align: bottom;
  }

  .disable-item .cs-textarea .ant-input-textarea-show-count::after {
    display: none !important;
  }

  .disable-item .ant-form-item-required::before {
    display: none !important;
  }
</style>
