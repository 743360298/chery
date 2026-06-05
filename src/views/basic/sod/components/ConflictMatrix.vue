<!-- 职责兼容维护 -->
<template>
  <a-layout class="company-cancellation-form">
    <a-spin tip="Loading..." :spinning="false">
      <a-layout-content>
        <CsCard :title="props.itemTitle">
          <div class="incompatible-container">
            <!-- 提示信息 -->
            <a-alert :message="t('main.index.请在下方列表中相互冲突的职责点击单元格')" type="warning" show-icon :closable="false" class="alert-tip" />

            <!-- 冲突矩阵表格 -->
            <div class="matrix-container" v-if="dutyCodes.length > 0">
              <table class="conflict-matrix" border="1">
                <thead>
                  <tr>
                    <th class="header-cell">{{ t('main.index.职责代码') }}</th>
                    <th v-for="code in dutyCodes" :key="code" class="header-cell">
                      {{ code }}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(rowCode, rowIndex) in dutyCodes" :key="rowCode">
                    <!-- 第一列：职责代码 -->
                    <td class="code-cell">{{ rowCode }}</td>

                    <!-- 数据单元格 -->
                    <td
                      v-for="(colCode, colIndex) in dutyCodes"
                      :key="colCode"
                      class="data-cell"
                      :class="{
                        'disabled-cell': colIndex === rowIndex,
                        'conflict-cell': colIndex !== rowIndex && hasConflict(rowCode, colCode),
                        'clickable-cell': colIndex !== rowIndex && !props.disabled,
                      }"
                      @click="toggleConflict(rowCode, colCode)"
                    >
                      <span v-if="colIndex !== rowIndex && hasConflict(rowCode, colCode)" class="conflict-mark">X</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- 无数据提示 -->
            <a-empty v-else :description="t('main.index.请先在职责信息中添加职责')" :image="simpleImage" />
          </div>
        </CsCard>
      </a-layout-content>
    </a-spin>
  </a-layout>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';
  import { DuTies, SodFormData } from '../type';
  import { Empty } from 'ant-design-vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import CsCard from '@/components/CsCard/index.vue';
  const { t } = useI18n();
  const simpleImage = Empty.PRESENTED_IMAGE_SIMPLE;

  const props = defineProps<{
    disabled: boolean;
    formState: SodFormData;
    itemTitle: string;
  }>();

  // 获取所有职责代码
  const dutyCodes = computed(() => {
    return (props.formState.duties || []).map((item: DuTies) => item.code);
  });

  // 根据职责代码查找职责对象
  const findDutyByCode = (code: string): DuTies | undefined => {
    return props.formState.duties?.find((duty) => duty.code === code);
  };

  // 检查两个职责是否有冲突
  const hasConflict = (code1: string, code2: string): boolean => {
    const duty1 = findDutyByCode(code1);
    if (!duty1 || !duty1.conflictDuties) {
      return false;
    }
    return duty1.conflictDuties.includes(code2);
  };

  // 切换冲突状态
  const toggleConflict = (rowCode: string, colCode: string) => {
    // 对角线单元格不允许点击（职责不能与自己冲突）
    if (rowCode === colCode || props.disabled) {
      return;
    }

    const duty1 = findDutyByCode(rowCode);
    const duty2 = findDutyByCode(colCode);

    if (!duty1 || !duty2) {
      return;
    }

    // 初始化 conflictDuties 数组
    if (!duty1.conflictDuties) {
      duty1.conflictDuties = [];
    }
    if (!duty2.conflictDuties) {
      duty2.conflictDuties = [];
    }

    // 检查是否已存在冲突关系
    const index1 = duty1.conflictDuties.indexOf(colCode);
    const index2 = duty2.conflictDuties.indexOf(rowCode);

    if (index1 > -1) {
      // 已存在冲突，删除双向关系
      duty1.conflictDuties.splice(index1, 1);
      if (index2 > -1) {
        duty2.conflictDuties.splice(index2, 1);
      }
    } else {
      // 不存在冲突，添加双向关系
      duty1.conflictDuties.push(colCode);
      duty2.conflictDuties.push(rowCode);
    }
  };
</script>

<style scoped>
  .incompatible-container {
    padding: 16px 0;
  }

  .alert-tip {
    margin-bottom: 16px;
  }

  .matrix-container {
    overflow-x: auto;
    margin-top: 16px;
  }

  .conflict-matrix {
    border-collapse: collapse;
    width: 100%;
    background-color: #fff;
    font-size: 14px;
  }

  .conflict-matrix th,
  .conflict-matrix td {
    border: 1px solid #e8e8e8;
    text-align: center;
    padding: 8px;
    min-width: 50px;
    height: 50px;
  }

  .header-cell {
    background-color: #fafafa;
    font-weight: 600;
    color: rgba(0, 0, 0, 0.85);
  }

  .code-cell {
    background-color: #fafafa;
    font-weight: 500;
    color: rgba(0, 0, 0, 0.85);
  }

  .data-cell {
    background-color: #fff;
    position: relative;
  }

  .disabled-cell {
    background-color: #f5f5f5;
    cursor: not-allowed;
  }

  .clickable-cell {
    cursor: pointer;
    transition: background-color 0.3s;
  }

  .clickable-cell:hover {
    background-color: #f0f0f0;
  }

  .conflict-cell {
    background-color: #fff1f0;
  }

  .conflict-cell:hover {
    background-color: #ffe7e3;
  }

  .conflict-mark {
    font-size: 20px;
    font-weight: bold;
    color: #ff4d4f;
    user-select: none;
  }
</style>
