// ===== REGEX PATTERNS =====

const OCTET = '(?:25[0-5]|2[0-4]\\d|1\\d{2}|[1-9]\\d|\\d)';

export const ipv4Regex: RegExp = new RegExp(`^(?:${OCTET}\\.){3}${OCTET}$`);

export const ipv6Regex: RegExp = new RegExp(
  '^(?:' +
  '(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}' +                           // full
  '|(?:[0-9a-fA-F]{1,4}:){1,7}:' +                                         // trailing ::
  '|(?:[0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}' +                        // 6+1
  '|(?:[0-9a-fA-F]{1,4}:){1,5}(?::[0-9a-fA-F]{1,4}){1,2}' +              // 5+2
  '|(?:[0-9a-fA-F]{1,4}:){1,4}(?::[0-9a-fA-F]{1,4}){1,3}' +              // 4+3
  '|(?:[0-9a-fA-F]{1,4}:){1,3}(?::[0-9a-fA-F]{1,4}){1,4}' +              // 3+4
  '|(?:[0-9a-fA-F]{1,4}:){1,2}(?::[0-9a-fA-F]{1,4}){1,5}' +              // 2+5
  '|[0-9a-fA-F]{1,4}:(?::[0-9a-fA-F]{1,4}){1,6}' +                       // 1+6
  '|:(?::[0-9a-fA-F]{1,4}){1,7}' +                                         // leading ::
  '|(?:[0-9a-fA-F]{1,4}:){1,7}:' +                                         // trailing :: (alt)
  '|::(?:[fF]{4}(?::0{1,4})?:)?' + OCTET.replace(/\\d/g, '\\d') + '\\.' + OCTET.replace(/\\d/g, '\\d') + '\\.' + OCTET.replace(/\\d/g, '\\d') + '\\.' + OCTET.replace(/\\d/g, '\\d') +  // mapped
  '|::' +                                                                   // ::
  ')$'
);

export const ipRegex: RegExp = new RegExp(`^(?:${ipv4Regex.source.slice(1, -1)}|${ipv6Regex.source.slice(1, -1)})$`);

// ===== VALIDATION =====

export function isIPv4(input: string): boolean {
  return ipv4Regex.test(input);
}

export function isIPv6(input: string): boolean {
  return ipv6Regex.test(input);
}

export function isIP(input: string): boolean {
  return isIPv4(input) || isIPv6(input);
}

// ===== PARSE =====

export type IPVersion = 4 | 6;

export interface ParsedIP {
  version: IPVersion;
  address: string;
}

export function parseIP(input: string): ParsedIP | null {
  if (isIPv4(input)) return { version: 4, address: input };
  if (isIPv6(input)) return { version: 6, address: input };
  return null;
}

// ===== EXTRACT =====

export function extractIPv4(input: string): string[] {
  const pattern = new RegExp(`\\b${OCTET}\\.${OCTET}\\.${OCTET}\\.${OCTET}\\b`, 'g');
  return input.match(pattern) ?? [];
}

export function extractIPv6(input: string): string[] {
  const pattern = /\b(?:[0-9a-fA-F]{1,4}:){2,7}[0-9a-fA-F]{1,4}\b|\b(?:[0-9a-fA-F]{1,4}:){1,7}:\b|\b::(?:[0-9a-fA-F]{1,4}:){0,5}[0-9a-fA-F]{1,4}\b|\b::\b/g;
  return input.match(pattern) ?? [];
}

export function extractIP(input: string): string[] {
  return [...new Set([...extractIPv4(input), ...extractIPv6(input)])];
}

// ===== IPv4 UTILITIES =====

export function ipv4ToNumber(ip: string): number {
  const parts = ip.split('.').map(Number);
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
}

export function numberToIPv4(num: number): string {
  return [
    (num >>> 24) & 0xff,
    (num >>> 16) & 0xff,
    (num >>> 8) & 0xff,
    num & 0xff,
  ].join('.');
}

export function ipv4ToBuffer(ip: string): Uint8Array {
  return new Uint8Array(ip.split('.').map(Number));
}

export function bufferToIPv4(buf: Uint8Array): string {
  return [buf[0], buf[1], buf[2], buf[3]].join('.');
}

// ===== IPv4 SPECIAL RANGES =====

export function isPrivateIPv4(ip: string): boolean {
  const num = ipv4ToNumber(ip);
  // 10.0.0.0/8
  if (((num & 0xff000000) >>> 0) === 0x0a000000) return true;
  // 172.16.0.0/12
  if (((num & 0xfff00000) >>> 0) === 0xac100000) return true;
  // 192.168.0.0/16
  if (((num & 0xffff0000) >>> 0) === 0xc0a80000) return true;
  return false;
}

export function isLoopbackIPv4(ip: string): boolean {
  return ip.startsWith('127.');
}

export function isMulticastIPv4(ip: string): boolean {
  const first = Number(ip.split('.')[0]);
  return first >= 224 && first <= 239;
}

export function isLinkLocalIPv4(ip: string): boolean {
  return ip.startsWith('169.254.');
}

// ===== IPv4 SUBNET =====

export function isInSubnet(ip: string, cidr: string): boolean {
  const [network, bits] = cidr.split('/');
  const maskBits = Number(bits);
  const ipNum = ipv4ToNumber(ip);
  const netNum = ipv4ToNumber(network);
  if (maskBits === 0) return true;
  const mask = (~0 << (32 - maskBits)) >>> 0;
  return (ipNum & mask) === (netNum & mask);
}

export function subnetMask(prefix: number): string {
  if (prefix === 0) return '0.0.0.0';
  const mask = (~0 << (32 - prefix)) >>> 0;
  return numberToIPv4(mask);
}
