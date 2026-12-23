/**
 * 纯函数工具：菜单图标、激活态、摘要、纯文本。
 * 单独放 lib 目录，模板助手和生成器都会用到。
 */
'use strict';

const DEFAULT_ICONS = {
  home: 'octicon:home-16',
  posts: 'octicon:repo-16',
  tags: 'octicon:tag-16',
  categories: 'octicon:file-directory-16',
  characters: 'octicon:people-16',
  about: 'octicon:person-16',
  links: 'ri:links-line',
  photos: 'lineicons:photos',
  moments: 'mingcute:moment-line',
  message: 'tabler:message',
  sponsor: 'iconoven:sponsor-tag',
  love: 'octicon:heart-16',
  business: 'octicon:briefcase-16',
  works: 'octicon:apps-16',
  fallback: 'octicon:star-16',
};

const STATUS_TEXT = {
  '😊': '开心',
  '🤔': '思考',
  '💻': '写代码',
  '🚀': '发布',
  '☕': '喝咖啡',
  '📚': '学习',
  '🎧': '听歌',
  '🌙': '夜间模式',
  '🔥': '忙碌',
  '✨': '灵感',
};

/** 统一成 /xxx 形式，用于判断菜单激活态 */
function normalizePath(value) {
  let path = String(value || '/').trim();
  path = path.replace(/^https?:\/\/[^/]+/i, '');
  path = path.replace(/index\.html?$/i, '');
  if (!path.startsWith('/')) path = '/' + path;
  path = path.replace(/\/{2,}/g, '/');
  if (path.length > 1) path = path.replace(/\/$/, '');
  return path === '' ? '/' : path;
}

function menuKey(href) {
  const path = normalizePath(href);
  if (path === '/') return 'home';
  if (path === '/archives') return 'posts';
  if (path === '/tags') return 'tags';
  if (path === '/categories' || path.startsWith('/categories/')) return 'categories';
  if (path === '/characters') return 'characters';
  if (path === '/about') return 'about';
  if (path === '/links') return 'links';
  if (path === '/photos') return 'photos';
  if (path === '/works') return 'works';
  if (path === '/moments') return 'moments';
  if (path === '/message') return 'message';
  if (path === '/sponsor') return 'sponsor';
  if (path === '/love') return 'love';
  if (path === '/services' || path === '/business') return 'business';
  return 'fallback';
}

function customIcon(theme, href) {
  const list = (theme.icons && theme.icons.custom) || [];
  const target = normalizePath(href);
  for (const item of list) {
    if (!item || !item.icon) continue;
    if (normalizePath(item.path) === target) return item.icon;
  }
  return '';
}

function resolveIcon(theme, item, key) {
  const overrides = theme.icons || {};
  const custom = customIcon(theme, item.path);
  if (custom) return custom;
  if (item.icon) return item.icon;
  return overrides[key] || DEFAULT_ICONS[key] || overrides.fallback || DEFAULT_ICONS.fallback;
}

function isActive(currentPath, href) {
  const current = normalizePath(currentPath);
  const target = normalizePath(href);
  if (target === '/') return current === '/';
  return current === target || current.startsWith(target + '/');
}

function plainText(html) {
  return String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&[a-z]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function makeExcerpt(html, limit) {
  const text = plainText(html);
  const max = limit || 120;
  return text.length > max ? text.slice(0, max) + '…' : text;
}

function pad(value) {
  return String(value).padStart(2, '0');
}

function iso(date) {
  const value = date instanceof Date ? date : new Date(date || Date.now());
  return Number.isNaN(value.getTime()) ? new Date().toISOString() : value.toISOString();
}

module.exports = {
  normalizePath,
  menuKey,
  resolveIcon,
  isActive,
  plainText,
  makeExcerpt,
  pad,
  iso,
  DEFAULT_ICONS,
  STATUS_TEXT,
};
