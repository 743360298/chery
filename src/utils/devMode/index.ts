/**
 * 是否开启开发者模式，不许告诉测试人员和产品人员
 */
export const getDevMode = () => {
  const devMode = localStorage.getItem('devMode') ? localStorage.getItem('devMode') : false
  // t 是开发模式
  // f 非开发模式
  return devMode
}
