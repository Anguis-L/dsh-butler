export function mb(bytes) {
  return Math.round(((Number(bytes) || 0) / 1048576) * 10) / 10;
}
export function gb(bytes) {
  return Math.round(((Number(bytes) || 0) / 1073741824) * 100) / 100;
}
