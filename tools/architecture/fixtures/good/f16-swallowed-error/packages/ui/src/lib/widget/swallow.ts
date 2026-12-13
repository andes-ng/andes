export function read(parse: () => void, report: (e: unknown) => void): void {
  try {
    parse();
  } catch (error) {
    report(error);
  }
}
