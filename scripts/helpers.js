/**
 * 模板助手注册：菜单、日期、摘要、状态、页脚顺序。
 */
'use strict';

const {
  menuKey,
  resolveIcon,
  isActive,
  makeExcerpt,
  pad,
  STATUS_TEXT,
} = require('./lib/utils');

const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CN_MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

function toDate(value) {
  return value instanceof Date ? value : new Date(value || Date.now());
}

/** 当前页应高亮的菜单 key */
function activeKeys(page) {
  const layout = (page && page.layout) || '';
  const keys = new Set();
  if (layout === 'post' || layout === 'archives') keys.add('posts');
  if (layout === 'tag') keys.add('tags');
  if (layout === 'category') keys.add('categories');
  if (layout === 'characters') keys.add('characters');
  return keys;
}

hexo.extend.helper.register('gh_menu', function () {
  const theme = this.theme || {};
  const page = this.page || {};
  const currentPath = '/' + String(page.path || '').replace(/index\.html?$/, '');
  const keys = activeKeys(page);
  const postCount = (this.site && this.site.posts && this.site.posts.length) || 0;

  return (theme.menu || []).map((item) => {
    const key = menuKey(item.path);
    return {
      name: item.name,
      path: item.path,
      icon: resolveIcon(theme, item, key),
      key,
      active: keys.has(key) || isActive(currentPath, item.path),
      badge: theme.menu_show_post_count !== false && key === 'posts' ? postCount : 0,
    };
  });
});

hexo.extend.helper.register('gh_active', function (href) {
  const page = this.page || {};
  const keys = activeKeys(page);
  const key = menuKey(href);
  const currentPath = '/' + String(page.path || '').replace(/index\.html?$/, '');
  return keys.has(key) || isActive(currentPath, href);
});

hexo.extend.helper.register('gh_excerpt', function (post, limit) {
  const raw = (post && (post.excerpt || post.description || post.content)) || '';
  return makeExcerpt(raw, limit);
});

hexo.extend.helper.register('gh_plain', function (html, limit) {
  return makeExcerpt(html, limit || 2000);
});

hexo.extend.helper.register('gh_date', function (value, pattern) {
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) return '';
  const fmt = pattern || 'yyyy-MM-dd';
  const english = Boolean(this.theme && this.theme.home && this.theme.home.contribution_graph_english);
  const months = english ? EN_MONTHS : CN_MONTHS;
  const tokens = {
    yyyy: String(date.getFullYear()),
    MMM: months[date.getMonth()],
    MM: pad(date.getMonth() + 1),
    M: String(date.getMonth() + 1),
    dd: pad(date.getDate()),
    d: String(date.getDate()),
    HH: pad(date.getHours()),
    mm: pad(date.getMinutes()),
  };
  // 先长后短，避免 MM 被当成两个 M
  return fmt.replace(/yyyy|MMM|MM|M|dd|d|HH|mm/g, (token) => tokens[token]);
});

hexo.extend.helper.register('gh_iso', function (value) {
  return toDate(value).toISOString();
});

hexo.extend.helper.register('gh_status_text', function (emoji) {
  return STATUS_TEXT[emoji] || '状态 Emoji';
});

hexo.extend.helper.register('gh_site', function () {
  const config = this.config || {};
  const theme = this.theme || {};
  const profile = theme.profile || {};
  return {
    title: config.title || 'Monster',
    url: String(config.url || 'https://example.com').replace(/\/+$/, ''),
    description: config.description || '',
    logo: profile.avatar || config.avatar || '/avatar.svg',
    name: profile.name || config.author || config.title || 'Monster',
    username: profile.username || config.subtitle || config.author || 'hexo',
  };
});

hexo.extend.helper.register('gh_footer', function () {
  const theme = this.theme || {};
  const footer = theme.footer || {};
  const config = this.config || {};

  const haloText = footer.halo_text === '' || footer.halo_text === undefined ? 'Hexo 强力驱动' : footer.halo_text;
  const has = {
    copyright: true,
    halo: Boolean(haloText),
    records: Boolean(footer.icp_number || footer.public_security_number),
    provider: Boolean(footer.provider_name || footer.provider_logo || footer.site_start_time),
    runtime: Boolean(footer.site_start_time),
  };
  const known = ['copyright', 'halo', 'records', 'provider', 'runtime'];
  const order = [];
  for (const key of Array.isArray(footer.order) ? footer.order : []) {
    const name = String(key);
    if (known.includes(name) && has[name] && !order.includes(name)) order.push(name);
  }
  for (const key of known) {
    if (has[key] && !order.includes(key)) order.push(key);
  }

  return {
    order,
    year: new Date().getFullYear(),
    siteTitle: config.title || 'Monster',
    haloText,
    icp: footer.icp_number || '',
    police: footer.public_security_number || '',
    providerName: footer.provider_name || '',
    providerUrl: footer.provider_url || '',
    providerLogo: footer.provider_logo || '',
    startTime: footer.site_start_time || '',
  };
});
