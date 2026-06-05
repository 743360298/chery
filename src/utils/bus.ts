import mitt from 'mitt';

/**
 * 事件总线
 * 事件总线用于组件间通信，避免使用 props 和事件
 *
 * 使用示例：
 * 1. import bus from '@/utils/bus'
 * 2. 被监听方（列表页刷新等）：bus.on('event', (data) => {})
 * 3. 发送方（表单页新增、编辑等）：bus.emit('event', { id: 1 })
 */
export default mitt();
