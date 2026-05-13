import { describe, it, expect } from 'vitest';
import {
  ipv4Regex,
  ipv6Regex,
  ipRegex,
  isIPv4,
  isIPv6,
  isIP,
  parseIP,
  extractIPv4,
  extractIPv6,
  extractIP,
  ipv4ToNumber,
  numberToIPv4,
  ipv4ToBuffer,
  bufferToIPv4,
  isPrivateIPv4,
  isLoopbackIPv4,
  isMulticastIPv4,
  isLinkLocalIPv4,
  isInSubnet,
  subnetMask,
} from '../src/index';

describe('@chaisser/ip-regex', () => {
  // ===== IPv4 VALIDATION =====

  describe('isIPv4', () => {
    it('accepts valid addresses', () => {
      expect(isIPv4('0.0.0.0')).toBe(true);
      expect(isIPv4('127.0.0.1')).toBe(true);
      expect(isIPv4('192.168.1.1')).toBe(true);
      expect(isIPv4('255.255.255.255')).toBe(true);
      expect(isIPv4('10.0.0.1')).toBe(true);
      expect(isIPv4('1.2.3.4')).toBe(true);
    });

    it('rejects invalid addresses', () => {
      expect(isIPv4('256.0.0.1')).toBe(false);
      expect(isIPv4('1.2.3')).toBe(false);
      expect(isIPv4('1.2.3.4.5')).toBe(false);
      expect(isIPv4('1.2.3.')).toBe(false);
      expect(isIPv4('.1.2.3.4')).toBe(false);
      expect(isIPv4('1.2.3.4a')).toBe(false);
      expect(isIPv4('')).toBe(false);
      expect(isIPv4('abc')).toBe(false);
    });

    it('rejects non-numeric parts', () => {
      expect(isIPv4('a.b.c.d')).toBe(false);
      expect(isIPv4('1.2.3.x')).toBe(false);
    });
  });

  // ===== IPv6 VALIDATION =====

  describe('isIPv6', () => {
    it('accepts full form', () => {
      expect(isIPv6('2001:0db8:85a3:0000:0000:8a2e:0370:7334')).toBe(true);
      expect(isIPv6('0000:0000:0000:0000:0000:0000:0000:0000')).toBe(true);
      expect(isIPv6('ffff:ffff:ffff:ffff:ffff:ffff:ffff:ffff')).toBe(true);
    });

    it('accepts compressed form with ::', () => {
      expect(isIPv6('::1')).toBe(true);
      expect(isIPv6('::')).toBe(true);
      expect(isIPv6('2001:db8::1')).toBe(true);
      expect(isIPv6('fe80::1')).toBe(true);
      expect(isIPv6('::ffff:192.168.1.1')).toBe(true);
    });

    it('accepts mixed case', () => {
      expect(isIPv6('2001:DB8:85A3::8A2E:370:7334')).toBe(true);
      expect(isIPv6('2001:0Db8:85a3::8A2e:0370:7334')).toBe(true);
    });

    it('accepts shortened groups', () => {
      expect(isIPv6('2001:db8:85a3:0:0:8a2e:370:7334')).toBe(true);
      expect(isIPv6('2001:db8::8a2e:370:7334')).toBe(true);
    });

    it('rejects invalid addresses', () => {
      expect(isIPv6('')).toBe(false);
      expect(isIPv6('12345::1')).toBe(false);
      expect(isIPv6('1:2:3:4:5:6:7:8:9')).toBe(false);
      expect(isIPv6(':::1')).toBe(false);
      expect(isIPv6('gggg::1')).toBe(false);
      expect(isIPv6('hello')).toBe(false);
    });
  });

  // ===== COMBINED =====

  describe('isIP', () => {
    it('accepts both IPv4 and IPv6', () => {
      expect(isIP('192.168.1.1')).toBe(true);
      expect(isIP('::1')).toBe(true);
      expect(isIP('2001:db8::1')).toBe(true);
    });

    it('rejects non-IP strings', () => {
      expect(isIP('')).toBe(false);
      expect(isIP('hello')).toBe(false);
      expect(isIP('999.999.999.999')).toBe(false);
    });
  });

  // ===== PARSE =====

  describe('parseIP', () => {
    it('parses IPv4', () => {
      expect(parseIP('192.168.1.1')).toEqual({ version: 4, address: '192.168.1.1' });
    });

    it('parses IPv6', () => {
      expect(parseIP('::1')).toEqual({ version: 6, address: '::1' });
    });

    it('returns null for invalid', () => {
      expect(parseIP('hello')).toBeNull();
      expect(parseIP('')).toBeNull();
    });
  });

  // ===== EXTRACT =====

  describe('extractIPv4', () => {
    it('extracts IPv4 from text', () => {
      expect(extractIPv4('connect to 192.168.1.1 and 10.0.0.1')).toEqual(['192.168.1.1', '10.0.0.1']);
    });

    it('returns empty array for no matches', () => {
      expect(extractIPv4('no ips here')).toEqual([]);
    });
  });

  describe('extractIPv6', () => {
    it('extracts IPv6 from text', () => {
      const result = extractIPv6('addr ::1 and 2001:db8::1');
      expect(result.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('extractIP', () => {
    it('extracts both IPv4 and IPv6', () => {
      const result = extractIP('v4: 192.168.1.1 v6: ::1');
      expect(result).toContain('192.168.1.1');
    });
  });

  // ===== IPv4 CONVERSIONS =====

  describe('ipv4ToNumber', () => {
    it('converts to numeric', () => {
      expect(ipv4ToNumber('0.0.0.0')).toBe(0);
      expect(ipv4ToNumber('0.0.0.1')).toBe(1);
      expect(ipv4ToNumber('127.0.0.1')).toBe(2130706433);
      expect(ipv4ToNumber('255.255.255.255')).toBe(4294967295);
      expect(ipv4ToNumber('192.168.1.1')).toBe(3232235777);
    });
  });

  describe('numberToIPv4', () => {
    it('converts from numeric', () => {
      expect(numberToIPv4(0)).toBe('0.0.0.0');
      expect(numberToIPv4(1)).toBe('0.0.0.1');
      expect(numberToIPv4(2130706433)).toBe('127.0.0.1');
      expect(numberToIPv4(4294967295)).toBe('255.255.255.255');
    });

    it('round-trips', () => {
      expect(numberToIPv4(ipv4ToNumber('192.168.1.1'))).toBe('192.168.1.1');
      expect(numberToIPv4(ipv4ToNumber('10.0.0.1'))).toBe('10.0.0.1');
    });
  });

  describe('ipv4ToBuffer', () => {
    it('converts to bytes', () => {
      expect(ipv4ToBuffer('192.168.1.1')).toEqual(new Uint8Array([192, 168, 1, 1]));
    });
  });

  describe('bufferToIPv4', () => {
    it('converts from bytes', () => {
      expect(bufferToIPv4(new Uint8Array([192, 168, 1, 1]))).toBe('192.168.1.1');
    });

    it('round-trips', () => {
      expect(bufferToIPv4(ipv4ToBuffer('10.0.0.1'))).toBe('10.0.0.1');
    });
  });

  // ===== SPECIAL RANGES =====

  describe('isPrivateIPv4', () => {
    it('detects 10.0.0.0/8', () => {
      expect(isPrivateIPv4('10.0.0.1')).toBe(true);
      expect(isPrivateIPv4('10.255.255.255')).toBe(true);
    });

    it('detects 172.16.0.0/12', () => {
      expect(isPrivateIPv4('172.16.0.1')).toBe(true);
      expect(isPrivateIPv4('172.31.255.255')).toBe(true);
    });

    it('detects 192.168.0.0/16', () => {
      expect(isPrivateIPv4('192.168.1.1')).toBe(true);
      expect(isPrivateIPv4('192.168.0.1')).toBe(true);
    });

    it('rejects public addresses', () => {
      expect(isPrivateIPv4('8.8.8.8')).toBe(false);
      expect(isPrivateIPv4('1.1.1.1')).toBe(false);
    });
  });

  describe('isLoopbackIPv4', () => {
    it('detects loopback', () => {
      expect(isLoopbackIPv4('127.0.0.1')).toBe(true);
      expect(isLoopbackIPv4('127.0.0.0')).toBe(true);
      expect(isLoopbackIPv4('127.255.255.255')).toBe(true);
    });

    it('rejects non-loopback', () => {
      expect(isLoopbackIPv4('192.168.1.1')).toBe(false);
    });
  });

  describe('isMulticastIPv4', () => {
    it('detects multicast', () => {
      expect(isMulticastIPv4('224.0.0.1')).toBe(true);
      expect(isMulticastIPv4('239.255.255.255')).toBe(true);
    });

    it('rejects non-multicast', () => {
      expect(isMulticastIPv4('192.168.1.1')).toBe(false);
      expect(isMulticastIPv4('240.0.0.1')).toBe(false);
    });
  });

  describe('isLinkLocalIPv4', () => {
    it('detects link-local', () => {
      expect(isLinkLocalIPv4('169.254.0.1')).toBe(true);
      expect(isLinkLocalIPv4('169.254.255.255')).toBe(true);
    });

    it('rejects non-link-local', () => {
      expect(isLinkLocalIPv4('192.168.1.1')).toBe(false);
    });
  });

  // ===== SUBNET =====

  describe('isInSubnet', () => {
    it('checks /24 subnet', () => {
      expect(isInSubnet('192.168.1.1', '192.168.1.0/24')).toBe(true);
      expect(isInSubnet('192.168.1.255', '192.168.1.0/24')).toBe(true);
      expect(isInSubnet('192.168.2.1', '192.168.1.0/24')).toBe(false);
    });

    it('checks /16 subnet', () => {
      expect(isInSubnet('10.0.5.100', '10.0.0.0/16')).toBe(true);
      expect(isInSubnet('10.1.0.1', '10.0.0.0/16')).toBe(false);
    });

    it('checks /8 subnet', () => {
      expect(isInSubnet('10.255.255.255', '10.0.0.0/8')).toBe(true);
    });

    it('checks /0 subnet (matches all)', () => {
      expect(isInSubnet('1.2.3.4', '0.0.0.0/0')).toBe(true);
    });

    it('checks /32 subnet (exact match)', () => {
      expect(isInSubnet('192.168.1.1', '192.168.1.1/32')).toBe(true);
      expect(isInSubnet('192.168.1.2', '192.168.1.1/32')).toBe(false);
    });
  });

  describe('subnetMask', () => {
    it('returns correct masks', () => {
      expect(subnetMask(24)).toBe('255.255.255.0');
      expect(subnetMask(16)).toBe('255.255.0.0');
      expect(subnetMask(8)).toBe('255.0.0.0');
      expect(subnetMask(32)).toBe('255.255.255.255');
      expect(subnetMask(0)).toBe('0.0.0.0');
    });
  });

  // ===== REGEX EXPORTS =====

  describe('regex patterns', () => {
    it('ipv4Regex matches correctly', () => {
      expect(ipv4Regex.test('192.168.1.1')).toBe(true);
      expect(ipv4Regex.test('999.999.999.999')).toBe(false);
    });

    it('ipv6Regex matches correctly', () => {
      expect(ipv6Regex.test('::1')).toBe(true);
      expect(ipv6Regex.test('hello')).toBe(false);
    });

    it('ipRegex matches both', () => {
      expect(ipRegex.test('192.168.1.1')).toBe(true);
      expect(ipRegex.test('::1')).toBe(true);
      expect(ipRegex.test('not an ip')).toBe(false);
    });
  });
});
