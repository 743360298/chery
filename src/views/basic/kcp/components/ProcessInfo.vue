<!-- KCP流程信息 -->
<template>
  <a-layout class="company-cancellation-form">
    <a-spin tip="Loading..." :spinning="false">
      <a-layout-content>
        <CsCard :title="t(`main.index.${props.itemTitle}`)">
          <div class="product-release-base-info-form">
            <a-form ref="formRef" :model="props.formState" layout="vertical" :wrapper-col="{ span: 24 }">
              <a-row :gutter="32">
                <!-- 业务领域 -->
                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.业务领域')" :validate-status="fieldErrors.businessDomain ? 'error' : ''" required>
                    <a-select
                      v-model:value="props.formState.businessDomain"
                      :placeholder="t('main.index.请选择')"
                      :disabled="props.disabled"
                      :options="businessDomainOptions"
                      @change="handleBusinessDomainChange"
                    />
                    <div v-if="fieldErrors.businessDomain" class="error-text">{{ fieldErrors.businessDomain }}</div>
                  </a-form-item>
                </a-col>

                <!-- 流程名称 -->
                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.流程名称')" :validate-status="fieldErrors.processNodeId ? 'error' : ''" required>
                    <a-tree-select
                      v-model:value="processNodeValue"
                      :placeholder="t('main.index.请选择')"
                      :disabled="props.disabled || !props.formState.businessDomain"
                      :tree-data="treeData"
                      :field-names="{ label: 'name', value: 'id', children: 'children' }"
                      tree-node-filter-prop="name"
                      allow-clear
                      show-search
                      style="width: 100%"
                      :dropdown-style="{ maxHeight: '400px', overflow: 'auto' }"
                      @change="handleProcessNodeChange"
                      @blur="validateField('processNodeId')"
                    />
                    <div v-if="fieldErrors.processNodeId" class="error-text">{{ fieldErrors.processNodeId }}</div>
                  </a-form-item>
                </a-col>

                <!-- 流程层级 -->
                <a-col class="gutter-row" :span="8">
                  <a-form-item :label="t('main.index.流程层级')">
                    <a-input v-model:value="props.formState.processLevel" :placeholder="t('main.index.请输入')" disabled />
                  </a-form-item>
                </a-col>

                <!-- 业务成功要素 -->
                <a-col class="gutter-row" :span="24">
                  <a-form-item :label="t('main.index.业务成功要素')">
                    <a-textarea v-model:value="props.formState.businessSuccessFactors" :placeholder="t('main.index.请输入')" :rows="4" disabled />
                  </a-form-item>
                </a-col>
              </a-row>
            </a-form>
          </div>
        </CsCard>
      </a-layout-content>
    </a-spin>
  </a-layout>
</template>

<script lang="ts" name="KCPProcessInfo" setup>
  import CsCard from '@/components/CsCard/index.vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { KcpFormData } from '../type';
  import { ref, reactive, computed, watch } from 'vue';
  import { getDictItemsFromCache } from '@/utils/dict';
  import { message } from 'ant-design-vue';
  import { getTree } from '../api';

  const { t } = useI18n();
  const props = defineProps<{
    disabled: boolean;
    itemTitle: string;
    formState: KcpFormData;
  }>();

  // 表单引用
  const formRef = ref();

  // 字段错误信息
  const fieldErrors = reactive<Record<string, string>>({
    businessDomain: '',
    processNodeId: '',
  });

  // 业务领域选项
  const businessDomainOptions = computed(() => getDictItemsFromCache('business_domain'));

  // 流程树数据
  const treeData = ref<any[]>([]);

  // 流程节点缓存（用于快速查找节点信息）
  const nodeCache = new Map<string, any>();

  // 流程节点显示值
  const processNodeValue = computed({
    get: () => props.formState.processNodeId || undefined,
    set: (val) => {
      props.formState.processNodeId = val || '';
    },
  });

  // 验证规则配置
  const validationRules = {
    businessDomain: {
      required: true,
      message: t('main.index.业务领域') + t('sys.form.不能为空'),
      validator: (value: any) => value && typeof value === 'string' && value.trim() !== '',
    },
    processNodeId: {
      required: true,
      message: t('main.index.流程名称') + t('sys.form.不能为空'),
      validator: (value: any) => value && typeof value === 'string' && value.trim() !== '',
    },
  };

  // 验证单个字段
  const validateField = (field: keyof typeof fieldErrors) => {
    const rule = validationRules[field];
    if (!rule) return true;

    const value = props.formState[field];
    if (rule.required && !rule.validator(value)) {
      fieldErrors[field] = rule.message;
      return false;
    }

    fieldErrors[field] = '';
    return true;
  };

  // 清除字段错误
  const clearFieldError = (field: keyof typeof fieldErrors) => {
    fieldErrors[field] = '';
  };

  // 验证所有字段
  const validateAllFields = (): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];

    Object.keys(fieldErrors).forEach((field) => {
      const valid = validateField(field as keyof typeof fieldErrors);
      if (!valid) {
        const fieldName = field as keyof typeof fieldErrors;
        const errorMsg = fieldErrors[fieldName];
        if (errorMsg) {
          errors.push(errorMsg);
        }
      }
    });

    return { isValid: errors.length === 0, errors };
  };

  /**
   * 递归处理节点，设置缓存
   */
  const processTreeNode = (node: any) => {
    if (!node) return;

    // 标记叶子节点
    const children = Array.isArray(node.children) ? node.children : [];
    node.children = children;
    node.isLeaf = children.length === 0;

    nodeCache.set(node.id, node);

    if (children.length > 0) {
      children.forEach((child: any) => processTreeNode(child));
    }
  };

  /**
   * 加载流程树根节点
   */
  const loadProcessTree = async () => {
    if (!props.formState.businessDomain) {
      treeData.value = [];
      return;
    }

    try {
      nodeCache.clear();
      const res = await getTree({ businessDomain: props.formState.businessDomain });
      if (res && Array.isArray(res)) {
        const processed = res.map((node) => {
          processTreeNode(node);
          return node;
        });
        treeData.value = processed;
      } else {
        treeData.value = [];
      }
    } catch (error) {
      message.error(t('main.rt.加载流程树失败'));
      treeData.value = [];
    }
  };

  /**
   * 处理流程节点选择变化
   */
  const handleProcessNodeChange = (value: string) => {
    if (!value) {
      // 清空选择
      props.formState.processNodeId = '';
      props.formState.processName = '';
      props.formState.processLevel = '';
      props.formState.businessSuccessFactors = '';
      clearFieldError('processNodeId');
      return;
    }

    // 从缓存中获取完整节点信息
    const nodeInfo = nodeCache.get(value);
    if (nodeInfo) {
      props.formState.processNodeId = nodeInfo.id || '';
      props.formState.processName = nodeInfo.name || '';
      props.formState.processLevel = nodeInfo.level || '';
      props.formState.businessSuccessFactors = nodeInfo.businessSuccessFactors || '';
    }

    clearFieldError('processNodeId');
  };

  /**
   * 业务领域变化处理
   */
  const handleBusinessDomainChange = (_value: any) => {
    if (props.disabled) {
      return;
    }
    // 清空相关字段
    props.formState.processNodeId = '';
    props.formState.processName = '';
    props.formState.processLevel = '';
    props.formState.businessSuccessFactors = '';

    // 清空错误
    clearFieldError('businessDomain');
    clearFieldError('processNodeId');

    // 清空树数据和缓存
    treeData.value = [];
    nodeCache.clear();

    // 重新加载流程树
    loadProcessTree();
  };

  // 监听业务领域变化，加载流程树
  watch(
    () => props.formState.businessDomain,
    (newVal) => {
      if (newVal) {
        loadProcessTree();
      }
    },
    { immediate: true }
  );

  // 暴露验证方法
  defineExpose({
    validate: async () => {
      const { isValid, errors } = validateAllFields();

      if (!isValid) {
        return Promise.reject(new Error(`${t('main.index.缺少必填项')}: ${errors.join(', ')}`));
      }

      return Promise.resolve();
    },
  });
</script>

<style scoped>
  .error-text {
    color: #ff4d4f;
    font-size: 12px;
    margin-top: 4px;
    line-height: 1.5;
  }

  :deep(.ant-form-item-has-error .ant-select-selector),
  :deep(.ant-form-item-has-error .ant-tree-select .ant-select-selector) {
    border-color: #ff4d4f !important;
  }

  :deep(.ant-form-item-has-error .ant-select-selector:focus),
  :deep(.ant-form-item-has-error .ant-tree-select .ant-select-selector:focus) {
    border-color: #ff4d4f !important;
    box-shadow: 0 0 0 2px rgba(255, 77, 79, 0.2) !important;
  }
</style>
