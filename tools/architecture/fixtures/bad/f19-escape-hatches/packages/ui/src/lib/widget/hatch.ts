interface Row {
  id: number;
}
export const a = (value: any): any => value;
export const b = (value: Row | undefined): number => value!.id;
export const c = { id: 1 } as Row;
