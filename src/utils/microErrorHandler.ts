export function microErrorHandler(app, props) {
  // 1. 拦截 Vue 框架内错误（优先捕获）
  app.config.errorHandler = (error) => {
    // oxlint-disable-next-line no-console
    console.error('[子应用内部] ' + props.name + ' Vue错误:', error);
    // 上报到主应用
    props.reportError(error);
  };

  // 2. 拦截全局脚本错误（window.onerror）
  window.onerror = function (message, source, lineno, colno, error) {
    // oxlint-disable-next-line no-console
    console.error('[子应用内部] ' + props.name + ' 脚本错误:', error || message);
    props.reportError(error || message instanceof Event ? message : new Error(message));
    return true;
  };

  // 3. 拦截 Promise 未捕获拒绝（动态导入错误核心）
  window.addEventListener('unhandledrejection', (event) => {
    // oxlint-disable-next-line no-console
    console.error('[子应用内部] ' + props.name + ' Promise错误:', event);
    props.reportError(event);
    event.preventDefault();
  });
  //
  // 4. 捕获Promise异常
  Promise.reject = (reason) => {
    props.reportError(typeof reason === 'string' ? new Error(reason) : reason);
    return new Promise((resolve, reject) => {
      reject(reason);
    });
  };
}
