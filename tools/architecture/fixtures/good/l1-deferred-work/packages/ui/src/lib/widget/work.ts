// The caller owns the retry, so this only reports.
export function run(): void {
  console.warn('retry exhausted');
}
