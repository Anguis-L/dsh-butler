export function mb(bytes) {
  return Math.round(((Number(bytes) || 0) / 1048576) * 100) / 100;
}
export function gb(bytes) {
  return Math.round(((Number(bytes) || 0) / 1073741824) * 100) / 100;
}
export function humanSize(bytes) {
  const b = Number(bytes) || 0;
  if (b >= 1073741824) return (Math.round((b / 1073741824) * 10) / 10) + " GB";
  if (b >= 1048576) return (Math.round((b / 1048576) * 10) / 10) + " MB";
  if (b >= 1024) return (Math.round((b / 1024) * 10) / 10) + " KB";
  return b + " B";
}
