// 导入各个子模块
import rt from './rt';
import ct from './ct';
import saca from './saca';
import btn from './btn';
import basic from './basic';
import pr from './pr';

// 使用扩展运算符合并所有模块，生成扁平结构
// 使用时：t('main.index.控制点编号')、t('main.index.确认')、t('main.index.重置') 等
export default {
  ...btn, // 按钮模块
  ...rt, // rt模块
  ...ct, // ct模块
  ...saca, //saca模块
  ...basic, // Basic：KCP、业务流程、规则、内控文档、责任体系、抽样方案
  ...pr, // PR模块
};
