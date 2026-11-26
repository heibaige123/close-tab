import { describe, expect, it } from 'vitest';
import {
  dedupeTabsByNormalizedUrl,
  getTabDomain,
  isBlockedUrl,
  normalizeDomain,
  normalizeUrl,
  parseDomainList,
} from '@/utils/url';

describe('normalizeUrl', () => {
  it('去掉锚点和结尾斜杠', () => {
    expect(normalizeUrl('https://example.com/a/#section')).toBe('https://example.com/a');
    expect(normalizeUrl('https://example.com/')).toBe('https://example.com/');
  });

  it('空串与非法 URL 原样返回', () => {
    expect(normalizeUrl('   ')).toBe('');
    expect(normalizeUrl('not a url')).toBe('not a url');
  });
});

describe('dedupeTabsByNormalizedUrl', () => {
  it('同一页面只保留第一条', () => {
    const tabs = [
      { url: 'https://example.com/a', title: 'A' },
      { url: 'https://example.com/a#x', title: 'A again' },
      { url: 'https://example.com/b', title: 'B' },
    ];
    expect(dedupeTabsByNormalizedUrl(tabs)).toEqual([
      { url: 'https://example.com/a', title: 'A' },
      { url: 'https://example.com/b', title: 'B' },
    ]);
  });
});

describe('normalizeDomain / parseDomainList', () => {
  it('剥掉协议、路径、端口和 www', () => {
    expect(normalizeDomain('https://www.Example.com/path')).toBe('example.com');
    expect(normalizeDomain('*.inner.example.com:8443')).toBe('inner.example.com');
    expect(normalizeDomain('')).toBeNull();
  });

  it('多行输入去重并小写', () => {
    expect(parseDomainList('A.com\nb.com, a.com；c.com')).toEqual(['a.com', 'b.com', 'c.com']);
  });
});

describe('isBlockedUrl', () => {
  const blocked = ['bank.com'];

  it('命中主域和子域', () => {
    expect(isBlockedUrl('https://bank.com/login', blocked)).toBe(true);
    expect(isBlockedUrl('https://safe.bank.com/login', blocked)).toBe(true);
  });

  it('不做后缀误匹配', () => {
    expect(isBlockedUrl('https://notbank.com/x', blocked)).toBe(false);
    expect(isBlockedUrl('https://bank.com.evil.io/x', blocked)).toBe(false);
  });

  it('没有屏蔽列表时永远放行', () => {
    expect(isBlockedUrl('https://bank.com', [])).toBe(false);
  });
});

describe('getTabDomain', () => {
  it('取 hostname，非法输入回落', () => {
    expect(getTabDomain('https://sub.example.com/a')).toBe('sub.example.com');
    expect(getTabDomain('about:blank')).toBe('未知域名');
    expect(getTabDomain(undefined)).toBe('未知域名');
  });
});
