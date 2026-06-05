<!-- 职责信息 -->
<template>
  <a-layout class="company-cancellation-form">
    <a-spin tip="Loading..." :spinning="false">
      <a-layout-content>
        <CsCard :title="props.itemTitle">
          <div class="duty-info-container">
            <!-- 新增按钮 -->
            <div class="action-bar" v-if="!props.disabled">
              <a-button type="primary" preIcon="ant-design:plus-outlined" @click="handleAdd">
                {{ t('sys.btn.新增') }}
              </a-button>
            </div>

            <!-- 职责表格 -->
            <a-table
              :columns="dutyColumns"
              :data-source="props.formState.duties || []"
              :pagination="false"
              :scroll="{ x: 'max-content' }"
              row-key="code"
              bordered
            >
              <!-- 职责代码列 -->
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'code'">
                  <div class="readonly-cell">{{ record.code }}</div>
                </template>

                <!-- 职责名称列 -->
                <template v-else-if="column.key === 'name'">
                  <div>
                    <a-input
                      v-model:value="record.name"
                      :placeholder="t('main.index.请输入')"
                      :disabled="props.disabled"
                      :status="getDutyNameStatus(record)"
                      @blur="validateDutyName(record)"
                      @change="clearDutyNameError(record)"
                    />
                    <div v-if="getDutyNameStatus(record) === 'error'" class="error-text">
                      {{ t('main.index.职责名称') }}{{ t('sys.form.不能为空') }}
                    </div>
                  </div>
                </template>

                <!-- 说明列 -->
                <template v-else-if="column.key === 'dutyExplain'">
                  <a-input v-model:value="record.dutyExplain" :placeholder="t('main.index.请输入')" :disabled="props.disabled" />
                </template>

                <!-- 操作列 -->
                <template v-else-if="column.key === 'action'">
                  <a-button
                    v-if="!props.disabled"
                    type="primary"
                    danger
                    shape="circle"
                    size="small"
                    preIcon="ant-design:minus-outlined"
                    @click="handleDelete(record.code)"
                  />
                </template>
              </template>
            </a-table>
          </div>
        </CsCard>
      </a-layout-content>
    </a-spin>
  </a-layout>
</template>

<script lang="ts" setup>
  import { useI18n } from '@/hooks/web/useI18n';
  import { computed, ref } from 'vue';
  import { SodFormData, DuTies } from '../type';
  import { dutyColumns } from '../data';
  import CsCard from '@/components/CsCard/index.vue';
  const { t } = useI18n();

  const props = defineProps<{
    disabled: boolean;
    itemTitle: string;
    formState: SodFormData;
  }>();

  // 职责名称验证错误状态
  const dutyNameErrors = ref<Set<string>>(new Set());

  // 清除职责名称错误（当用户输入时）
  const clearDutyNameError = (record: DuTies) => {
    if (record.name && record.name.trim() !== '') {
      dutyNameErrors.value.delete(record.code);
    }
  };

  // 验证职责名称
  const validateDutyName = (record: DuTies) => {
    if (!record.name || record.name.trim() === '') {
      dutyNameErrors.value.add(record.code);
    } else {
      dutyNameErrors.value.delete(record.code);
    }
  };

  // 获取职责名称状态
  const getDutyNameStatus = (record: DuTies): 'error' | '' => {
    return dutyNameErrors.value.has(record.code) ? 'error' : '';
  };

  // 验证所有职责名称
  const validateAllDutyNames = (): boolean => {
    dutyNameErrors.value.clear();
    if (!props.formState.duties || props.formState.duties.length === 0) {
      return true; // 如果没有职责，不需要验证
    }
    let isValid = true;
    props.formState.duties.forEach((duty) => {
      if (!duty.name || duty.name.trim() === '') {
        dutyNameErrors.value.add(duty.code);
        isValid = false;
      }
    });
    return isValid;
  };

  // 职责列表
  const dutyList = computed({
    get: () => props.formState.duties || [],
    set: (val) => {
      if (props.formState.duties) {
        props.formState.duties = val;
      }
    },
  });

  // 将职责代码转换为数字索引
  const codeToIndex = (code: string): number => {
    if (code.length === 1) {
      // A-Z => 0-25
      return code.charCodeAt(0) - 65;
    }
    // AA, AB, ..., AZ => 26-51, BA, BB, ..., BZ => 52-77
    const firstIndex = code.charCodeAt(0) - 65;
    const secondIndex = code.charCodeAt(1) - 65;
    return 26 + firstIndex * 26 + secondIndex;
  };

  // 将数字索引转换为职责代码
  const indexToCode = (index: number): string => {
    if (index < 26) {
      // A-Z
      return String.fromCharCode(65 + index);
    }
    // AA, AB, ..., AZ, BA, BB, ...
    const firstIndex = Math.floor((index - 26) / 26);
    const secondIndex = (index - 26) % 26;
    return String.fromCharCode(65 + firstIndex) + String.fromCharCode(65 + secondIndex);
  };

  // 生成下一个职责代码（A-Z, AA-AZ, BA-BZ, CA-CZ...）
  const getNextDutyCode = (): string => {
    const list = dutyList.value;
    if (list.length === 0) {
      return 'A';
    }

    // 找到最大的索引
    let maxIndex = -1;
    list.forEach((duty) => {
      const index = codeToIndex(duty.code);
      if (index > maxIndex) {
        maxIndex = index;
      }
    });

    // 返回下一个代码
    return indexToCode(maxIndex + 1);
  };

  // 新增职责
  const handleAdd = () => {
    const newDuty: DuTies = {
      code: getNextDutyCode(),
      name: '',
      dutyExplain: '',
      conflictDuties: [], // 初始化为空数组
    };

    if (!props.formState.duties) {
      props.formState.duties = [];
    }
    props.formState.duties.push(newDuty);
  };

  // 删除职责
  const handleDelete = (code: string) => {
    if (!props.formState.duties) return;

    const index = props.formState.duties.findIndex((item: DuTies) => item.code === code);
    if (index > -1) {
      // 在删除前，先清理其他职责中对该职责的引用
      props.formState.duties.forEach((duty: DuTies) => {
        if (duty.conflictDuties) {
          const conflictIndex = duty.conflictDuties.indexOf(code);
          if (conflictIndex > -1) {
            duty.conflictDuties.splice(conflictIndex, 1);
          }
        }
      });

      // 删除该职责
      props.formState.duties.splice(index, 1);
      // 清除该职责的验证错误
      dutyNameErrors.value.delete(code);
    }
  };

  // 暴露验证方法
  defineExpose({
    validate: async () => {
      const isValid = validateAllDutyNames();
      if (!isValid) {
        return Promise.reject(new Error(t('main.index.职责名称') + t('sys.form.不能为空')));
      }
      return Promise.resolve();
    },
  });
</script>

<style scoped>
  .duty-info-container {
    padding: 16px 0;
  }

  .action-bar {
    margin-bottom: 5px;
    text-align: right;
  }

  .readonly-cell {
    padding: 4px 11px;
    color: rgba(0, 0, 0, 0.85);
    border-radius: 2px;
  }

  .error-text {
    color: #ff4d4f;
    font-size: 12px;
    margin-top: 4px;
  }

  :deep(.ant-table) {
    font-size: 14px;
  }

  :deep(.ant-table-thead > tr > th) {
    font-weight: 600;
  }
</style>
