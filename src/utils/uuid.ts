let counter = 0;
export function uuidv4(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}-${++counter}`;
}
