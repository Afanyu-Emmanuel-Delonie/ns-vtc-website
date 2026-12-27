export function generateReferenceNumber() {
  return `NSVTC-${Date.now().toString(36).toUpperCase()}`;
}
