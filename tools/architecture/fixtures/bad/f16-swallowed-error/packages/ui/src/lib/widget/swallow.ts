export function read(parse: () => void): void {
  try {
    parse();
  } catch (error) {}
}
