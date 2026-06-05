<template>
  <div class="pr-review-record bg-white">
    <div class="header-section">
      <div class="header-title">{{ t('main.pr.复核记录') }}</div>
    </div>

    <a-spin :spinning="loading" :tip="t('main.pr.加载中...')">
      <div class="content-section">
        <!-- 复核记录详情 -->
        <div v-if="reviewRecordData && reviewRecordData.length > 0" class="review-record-list">
          <div v-for="(item, index) in reviewRecordData" :key="item.id || index" class="review-record-item">
            <CsCard :title="t('main.pr.复核记录')">
              <div class="review-record-content">
                <!-- 检查表明细表格 -->
                <div class="table-section">
                  <div class="section-title">{{ t('main.pr.检查表明细') }}</div>
                  <BasicTable @register="registerTable" :dataSource="getCheckSubListForRecord(item)" :loading="false" :pagination="false" />
                </div>

                <!-- 复核结果信息 -->
                <div class="review-result-section bg-white">
                  <a-row :gutter="16">
                    <a-col :span="8">
                      <div class="result-line">
                        <span class="result-label">{{ t('main.pr.是否驳回') }}</span>
                        <span class="result-value">{{ item.isPass === false ? t('main.pr.是') : t('main.pr.否') }}</span>
                      </div>
                    </a-col>
                    <a-col :span="8">
                      <div class="result-line">
                        <span class="result-label">{{ t('main.pr.复核人：') }}</span>
                        <span class="result-value">{{ item.reviewPerson || '-' }}</span>
                      </div>
                    </a-col>
                    <a-col :span="8">
                      <div class="result-line">
                        <span class="result-label">{{ t('main.pr.复核时间：') }}</span>
                        <span class="result-value">{{ item.reviewTime || '-' }}</span>
                      </div>
                    </a-col>
                    <a-col :span="24" v-if="item.rejectReason">
                      <div class="result-line">
                        <span class="result-label">{{ t('main.pr.驳回原因：') }}</span>
                        <span class="result-value">{{ item.rejectReason }}</span>
                      </div>
                    </a-col>
                    <a-col :span="24" v-if="item.exceptionExplain">
                      <div class="result-line">
                        <span class="result-label">{{ t('main.pr.异常解释') }}：</span>
                        <span class="result-value">{{ item.exceptionExplain }}</span>
                      </div>
                    </a-col>
                  </a-row>
                </div>
              </div>
            </CsCard>
          </div>
        </div>

        <a-empty v-else :description="t('main.pr.暂无复核记录')" />
      </div>

      <!-- 底部关闭按钮 -->
      <div class="footer-section bg-white">
        <a-space>
          <a-button @click="handleClose">{{ t('sys.btn.关闭') }}</a-button>
        </a-space>
      </div>
    </a-spin>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted, nextTick } from 'vue';
  import { useRoute } from 'vue-router';
  import { message } from 'ant-design-vue';
  import { BasicTable, useTable, BasicColumn } from '@/components/Table';
  // @ts-ignore
  import CsCard from '@/components/CsCard/index.vue';
  import { getPRPlanDetail } from './api';
  import microHelper from '@/utils/microHelper';
  import { useI18n } from '@/hooks/web/useI18n';

  interface CheckDetail {
    name?: string;
    mandatory?: string;
    checkProgram?: string;
    remark?: string;
  }

  interface CheckSub {
    id?: string | number;
    isExecute?: number | string;
    isHaveDoc?: number | string;
    isReview?: number | string;
    reviewRemark?: string;
    checkDetail?: CheckDetail;
    rejectHistory?: number | string;
  }

  interface ReviewResult {
    id?: string | number;
    isPass?: boolean;
    reviewPerson?: string;
    reviewTime?: string;
    rejectReason?: string;
    exceptionExplain?: string;
    reviewCount?: number;
  }

  const route = useRoute();
  const { t } = useI18n();
  const id = route.params.id as string;
  const loading = ref(false);
  const reviewRecordData = ref<ReviewResult[]>([]);
  const checkSubList = ref<CheckSub[]>([]);

  // （已将显示逻辑内联到列配置中）

  // 表格列配置（使用 BasicTable 的 BasicColumn，超出显示省略并用 tooltip 展示）
  const columns: BasicColumn[] = [
    {
      title: t('main.pr.序号'),
      dataIndex: 'index',
      key: 'index',
      align: 'center',
      width: 60,
      customRender: ({ index }) => index + 1,
    },
    {
      title: t('main.pr.检查点名称'),
      dataIndex: 'checkDetailName',
      key: 'checkDetailName',
      align: 'center',
      width: 200,
      ellipsis: true,
      customRender: ({ record }) => record.checkDetail?.name || '',
    },
    {
      title: t('main.pr.必查项标识'),
      dataIndex: 'checkDetailMandatory',
      key: 'checkDetailMandatory',
      align: 'center',
      width: 100,
      customRender: ({ record }) => (record.checkDetail?.mandatory === '1' ? t('main.pr.是') : t('main.pr.否')),
    },
    {
      title: t('main.pr.检查程序'),
      dataIndex: 'checkDetailCheckProgram',
      key: 'checkDetailCheckProgram',
      align: 'left',
      width: 320,
      ellipsis: true,
      customRender: ({ record }) => record.checkDetail?.checkProgram || '',
    },
    {
      title: t('main.pr.备注'),
      dataIndex: 'checkDetailRemark',
      key: 'checkDetailRemark',
      align: 'left',
      width: 200,
      ellipsis: true,
      customRender: ({ record }) => record.checkDetail?.remark || '',
    },
    {
      title: t('main.pr.是否执行'),
      dataIndex: 'isExecute',
      key: 'isExecute',
      align: 'center',
      width: 120,
      customRender: ({ record }) =>
        record.isExecute === undefined || record.isExecute === null || record.isExecute === ''
          ? '-'
          : Number(record.isExecute) === 1
            ? t('main.pr.是')
            : t('main.pr.否'),
    },
    {
      title: t('main.pr.是否有对应文档'),
      dataIndex: 'isHaveDoc',
      key: 'isHaveDoc',
      align: 'center',
      width: 150,
      customRender: ({ record }) =>
        record.isHaveDoc === undefined || record.isHaveDoc === null || record.isHaveDoc === ''
          ? '-'
          : Number(record.isHaveDoc) === 1
            ? t('main.pr.是')
            : t('main.pr.否'),
    },
    {
      title: t('main.pr.是否复核'),
      dataIndex: 'isReview',
      key: 'isReview',
      align: 'center',
      width: 120,
      customRender: ({ record }) =>
        record.isReview === undefined || record.isReview === null || record.isReview === ''
          ? '-'
          : Number(record.isReview) === 0
            ? t('main.pr.通过')
            : Number(record.isReview) === 1
              ? t('main.pr.不通过')
              : '-',
    },
    {
      title: t('main.pr.复核说明'),
      dataIndex: 'reviewRemark',
      key: 'reviewRemark',
      align: 'left',
      width: 200,
      ellipsis: true,
      customRender: ({ record }) => record.reviewRemark || '-',
    },
  ];

  // 注册 BasicTable（配置列宽、无分页、小尺寸、固定高度滚动）
  const [registerTable] = useTable({
    columns,
    rowKey: (record: any) => record.id || undefined,
    bordered: true,
    pagination: false,
    useSearchForm: false,
    showTableSetting: false,
    showIndexColumn: false,
    immediate: false,
    canResize: false,
    size: 'small',
    scroll: { y: 300 },
  });

  // 获取指定复核记录对应的检查表明细（只显示 rejectHistory === 1 的历史记录）
  const getCheckSubListForRecord = (reviewResult: ReviewResult) => {
    // 如果是驳回记录（isPass === false），返回 rejectHistory === 1 的记录
    if (reviewResult.isPass === false) {
      return checkSubList.value.filter((item) => Number(item.rejectHistory || 0) === 1);
    }
    // 否则返回所有记录
    return checkSubList.value;
  };

  // 获取数据
  const fetchData = async () => {
    if (!id) {
      message.error(t('main.pr.缺少必要参数'));
      return;
    }

    loading.value = true;
    try {
      const detailRes = await getPRPlanDetail(id);
      const data = detailRes?.result || detailRes?.data || detailRes;

      // 获取复核记录列表
      const reviewResultList = data?.reviewResult || [];
      // 只显示驳回的记录（isPass === false）
      reviewRecordData.value = reviewResultList.filter((item: any) => item?.isPass === false);

      // 获取检查表明细
      checkSubList.value = data?.checkSubList || [];
    } catch (error) {
      message.error(t('main.pr.获取数据失败'));
    } finally {
      loading.value = false;
    }
  };

  // 关闭页面
  const handleClose = async () => {
    try {
      await microHelper.closeCurrent();
    } catch (error) {
      // 如果 microHelper 失败，尝试使用 router 返回
      window.history.back();
    }
  };

  // 初始化
  onMounted(async () => {
    await nextTick();
    await fetchData();
  });
</script>

<style scoped lang="less">
  .pr-review-record {
    height: calc(100vh - 142px);
    display: flex;
    flex-direction: column;
    //background: #fff;
    margin: 16px;

    .header-section {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 0 0 16px 0;
      //border-bottom: 1px solid #e8e8e8;
      margin-bottom: 16px;

      .header-title {
        padding-top: 15px;
        font-size: 20px;
        font-weight: 600;
        text-align: center;
      }
    }

    .content-section {
      flex: 1;
      overflow: auto;
      padding: 0;
      margin-bottom: 16px;

      .review-record-list {
        display: flex;
        flex-direction: column;
        gap: 16px;

        .review-record-item {
          .review-record-content {
            display: flex;
            flex-direction: column;
            gap: 16px;

            .review-result-section {
              padding: 16px;
              //background-color: #fafafa;
              border-radius: 4px;

              .result-line {
                display: flex;
                align-items: center;
                flex-wrap: nowrap;
                min-height: 24px;
                margin-bottom: 8px;

                &:last-child {
                  margin-bottom: 0;
                }
              }

              .result-label {
                font-weight: 500;
                //color: #666;
                font-size: 13px;
                margin-right: 4px;
                white-space: nowrap;
              }

              .result-value {
                //color: #333;
                font-size: 14px;
                word-break: break-all;
              }
            }

            .table-section {
              .section-title {
                font-weight: 600;
                margin-bottom: 12px;
                font-size: 14px;
              }
            }
          }
        }
      }
    }

    .footer-section {
      display: flex;
      justify-content: center;
      padding: 16px 0 0;
      //border-top: 1px solid #e8e8e8;
      //background: #fff;
      margin-top: 16px;
    }
  }
</style>
