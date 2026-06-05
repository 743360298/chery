import { getCurrentInstance, onUnmounted } from 'vue';
import eventBus from '@/utils/bus';

export function useEventBusListener(eventName: string, handler: Function) {
  const instance = getCurrentInstance();
  const componentName = instance?.type.name;

  // 包装处理函数，增加组件名称检查
  const wrappedHandler = (viewId: string) => {
    if (viewId && viewId === componentName) {
      handler(viewId);
    }
  };

  // 注册事件监听
  eventBus.on(eventName, wrappedHandler);

  // 组件卸载时自动清理
  onUnmounted(() => {
    eventBus.off(eventName, wrappedHandler);
  });

  return {
    eventName,
    handler: wrappedHandler,
  };
}
