declare module "qss" {
  export function encode(query: Record<string, string | number | boolean>): string;
}