import { describe, expect, it } from 'vitest';
import { fetchRemoteImage, isPublicAddress } from './remote-image.js';

describe('isPublicAddress', () => {
  it('refuses loopback, private, link-local and mapped addresses', () => {
    for (const address of [
      '127.0.0.1',
      '10.1.2.3',
      '172.20.0.1',
      '192.168.1.1',
      '169.254.169.254',
      '0.0.0.0',
      '::1',
      'fd00::1',
      'fe80::1',
      '::ffff:127.0.0.1',
      '::ffff:7f00:1',
      'localhost',
    ]) {
      expect(isPublicAddress(address), address).toBe(false);
    }
  });

  it('allows public addresses', () => {
    expect(isPublicAddress('93.184.216.34')).toBe(true);
    expect(isPublicAddress('2606:4700::1111')).toBe(true);
  });
});

describe('fetchRemoteImage', () => {
  it('never reaches the local machine or other schemes', async () => {
    expect(await fetchRemoteImage('http://127.0.0.1:1/photo.jpg')).toBeNull();
    expect(await fetchRemoteImage('http://localhost:1/photo.jpg')).toBeNull();
    expect(await fetchRemoteImage('file:///etc/passwd')).toBeNull();
    expect(await fetchRemoteImage('not a url')).toBeNull();
  });
});
