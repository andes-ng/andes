interface Row {
  id: number;
}
export const a = (value: unknown): unknown => value;
export const b = (value: Row | undefined): number => value?.id ?? 0;
export const c: Row = { id: 1 };
