<template>
  <CsCard :title="t('main.rectification.整改流程预览')" :collapsed="!expanded" @toggle="$emit('update:expanded', $event)">
    <a-tabs v-model:activeKey="activeKey">
      <a-tab-pane v-for="(item, index) in tabs" :key="index">
        <template #tab>
          <slot name="tab" :item="item" :index="index" :active-key="activeKey">
            <div class="tab-title" :title="`${t('main.rectification.整改问题')}：${item.name}`">{{
              `${t('main.rectification.整改问题')}：${item.name}`
            }}</div>
          </slot>
        </template>
        <slot :item="item" :index="index" :active-key="activeKey"></slot>
      </a-tab-pane>
    </a-tabs>

    <a-steps direction="vertical" size="small">
      <a-step
        v-for="(item, index) in stepOptions"
        :key="index"
        :title="stepNames[item].name"
        :status="modelValue[item][activeKey].infoResults.length > 0 ? 'process' : 'wait'"
        disabled
      >
        <template #description>
          <a-row class="step-data" v-if="modelValue[item][activeKey].infoResults.length > 0">
            <template v-for="info in modelValue[item][activeKey].infoResults">
              <a-col :span="data.span" v-for="(data, dataIndex) in stepItemdata" :key="dataIndex">
                <a-row :gutter="16">
                  <a-col
                    class="step-data-item-key"
                    align="right"
                    :span="data.span === 6 ? 8 : 2"
                    :style="data.span === 6 ? 'padding-right: 12px;' : ''"
                  >
                    <span class="state-active" :class="info[data.value] === 1 ? 'green' : 'red'" v-if="data.value === 'confirmResult'"
                      >{{ data.key }}:</span
                    >
                    <span v-else>{{ data.key }}:</span>
                  </a-col>
                  <a-col v-if="data.value === 'attachment'" class="step-data-item-value" :span="data.span === 6 ? 16 : 22">
                    <template v-if="Array.isArray(info[stepNames[item].fileKey])">
                      <div v-for="(link, linkIndex) in info[stepNames[item].fileKey]" :key="linkIndex">
                        <a href="javascript:;" class="preview-link" @click="preview(link.attachmentId)">{{ link.attachmentName }}</a>
                        <a href="javascript:;" class="download-link" @click="onDownload(link.attachmentId, link.attachmentName)">
                          {{ t('layout.common.下载') }}</a
                        >
                      </div>
                    </template>
                  </a-col>
                  <a-col
                    v-else
                    class="step-data-item-value"
                    :span="data.span === 6 ? 16 : 22"
                    :style="data.value === 'admPersonChargeDictText' ? 'padding-left: 3px;' : ''"
                  >
                    <p class="with-ellipsis" :title="formatStayTime(info[data.value])" v-if="data.value === 'stayTime'">{{
                      formatStayTime(info[data.value])
                    }}</p>
                    <p class="with-ellipsis" :title="getConfirmResult(info[data.value])" v-else-if="data.value === 'confirmResult'">{{
                      getConfirmResult(info[data.value])
                    }}</p>
                    <p class="with-ellipsis" :title="info[stepNames[item].personCharge]" v-else-if="data.value === 'admPersonChargeDictText'">{{
                      info[stepNames[item].personCharge]
                    }}</p>
                    <p class="with-ellipsis" :title="info[stepNames[item].dep]" v-else-if="data.value === 'orgCodeDictText'">{{
                      info[stepNames[item].dep]
                    }}</p>
                    <p class="with-ellipsis" :title="info[data.value]" v-else>{{ info[data.value] }}</p>
                  </a-col>
                </a-row>
              </a-col>
              <a-divider dashed />
            </template>
          </a-row>
          <a-row class="step-data" v-else>
            <a-col :span="data.span" v-for="(data, dataIndex) in stepItemdata" :key="dataIndex">
              <a-row :gutter="16">
                <a-col
                  class="step-data-item-key"
                  align="right"
                  :span="data.span === 6 ? 8 : 2"
                  :style="data.span === 6 ? 'padding-right: 12px;' : ''"
                >
                  <span>{{ data.key }}:</span>
                </a-col>
                <a-col class="step-data-item-value" :span="data.span === 6 ? 16 : 22">
                  <p class="with-ellipsis"></p>
                </a-col>
              </a-row>
            </a-col>
            <a-divider dashed />
          </a-row>
        </template>
      </a-step>
    </a-steps>
  </CsCard>
</template>

<script lang="ts" setup>
  import { computed, ref } from 'vue';
  import CsCard from '@/components/CsCard/index.vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { preview } from '@/utils/file/preview';
  import { onDownload } from '@/utils/file/download';
  import { getDictItemsFromCache } from '@/utils/dict';
  const { t } = useI18n();

  interface Props {
    modelValue?: Array<Record<string, any>>;
    tabs?: Array<Record<string, any>>;
    expanded?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    modelValue: () => [],
    tabs: () => [],
    expanded: true,
  });

  const activeKey = ref(0);

  const stepNames = ref({
    planConfirm: {
      name: t('main.rectification.方案确认'),
      fileKey: 'baseFiles1',
      personCharge: 'admPersonChargeName',
      dep: 'admPersonChargeCode',
    },
    planReview: {
      name: t('main.rectification.方案复核'),
      fileKey: 'baseFiles4',
      personCharge: 'supervisoryPersonName',
      dep: 'supervisoryPersonCode',
    },
    rectifyReview: {
      name: t('main.rectification.整改确认'),
      fileKey: 'baseFiles2',
      personCharge: 'admPersonChargeName',
      dep: 'admPersonChargeCode',
    },
    rectifyAcceptance: {
      name: t('main.rectification.整改验收'),
      fileKey: 'baseFiles3',
      personCharge: 'rectifyInitiatorName',
      dep: 'rectifyInitiatorCode',
    },
  });

  const stepOptions = computed(() => {
    const keys = Object.keys(props.modelValue);
    return keys;
  });

  const stepItemdata = computed(() => {
    const data = [
      {
        key: t('main.rectification.操作人'),
        value: 'admPersonChargeDictText',
        span: 6,
      },
      {
        key: t('main.rectification.部门'),
        value: 'orgCodeDictText',
        span: 6,
      },
      {
        key: t('main.rectification.操作时间'),
        value: 'createTime',
        span: 6,
      },
      {
        key: t('main.rectification.停留时长'),
        value: 'stayTime',
        span: 6,
      },
      {
        key: t('main.rectification.确认结果'),
        value: 'confirmResult',
        span: 24,
      },
      {
        key: t('main.rectification.确认说明'),
        value: 'confirmMsg',
        span: 24,
      },
      {
        key: t('main.rectification.附件'),
        value: 'attachment',
        span: 24,
      },
    ];
    return data;
  });
  const getConfirmResult = (value: number) => {
    const options = getDictItemsFromCache('nk_review_results');
    if (value) {
      return options.find((item) => +item.value === value)?.text;
    }
    return '';
  };
  // 格式化停留时长为时分秒
  const formatStayTime = (milliseconds: string | number) => {
    if (!milliseconds) {
      return '-';
    }

    const ms = typeof milliseconds === 'string' ? parseInt(milliseconds, 10) : milliseconds;
    if (Number.isNaN(ms) || ms < 0) {
      return '-';
    }

    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours}${t('main.rectification.小时')}${minutes}${t('main.rectification.分钟')}${seconds}${t('main.rectification.秒')}`;
    }
    if (minutes > 0) {
      return `${minutes}${t('main.rectification.分钟')}${seconds}${t('main.rectification.秒')}`;
    }
    return `${seconds}${t('main.rectification.秒')}`;
  };
</script>

<style scoped lang="less">
  :deep(.ant-steps .ant-steps-item-container) {
    cursor: auto;
  }
  .download-link {
    margin-left: 10px;
  }
  .with-ellipsis {
    white-space: nowrap;
  }
  .state-active {
    position: relative;
    &::after {
      content: '●';
      position: absolute;
      left: -18px;
      top: 50%;
      transform: translateY(-50%);
    }
  }
  .green {
    &::after {
      color: #52c41a;
    }
  }
  .red {
    &::after {
      color: #f5222d;
    }
  }
  p {
    margin-bottom: 2px;
  }
</style>
