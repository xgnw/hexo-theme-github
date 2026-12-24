/**
 * 路由生成器：归档、标签、分类、角色墙、404、站内数据接口。
 * 不依赖 hexo-generator-* 插件，主题自带全部列表页与分页。
 */
'use strict';

const { makeExcerpt, iso, normalizePath } = require('./lib/utils');

const DEFAULT_PAGE_SIZE = 10;

/**
 * 文章永久链接：
 * - 目录式 permalink（posts/:slug/）→ /posts/xxx/
 * - 文件式 permalink（:slug.html）→ /xxx.html
 * 两种都直接沿用 Hexo 生成的真实路径，主题不做二次拼接。
 */
function postUrl(post) {
  let value = String(post.path || '');
  if (value.endsWith('index.html')) value = value.slice(0, -10);
  if (!value.startsWith('/')) value = '/' + value;
  // 已经是具体文件（以 .html 结尾）就原样返回，不再补斜杠
  if (/\.html?$/i.test(value)) return value;
  if (!value.endsWith('/')) value += '/';
  return value;
}

/** 列表页自身的路径前缀，如 /archives 或 /tags/foo */
function baseOf(value) {
  return normalizePath(String(value || '/').replace(/index\.html$/, ''));
}

function pageRoute(base, page) {
  const clean = base === '/' ? '' : base.replace(/^\//, '');
  if (page <= 1) return (clean ? clean + '/' : '') + 'index.html';
  return clean + '/page/' + page + '/index.html';
}

function pushPaged(routes, { base, layout, posts, extra, pageSize }) {
  const size = Number(pageSize) || DEFAULT_PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(posts.length / size));
  for (let page = 1; page <= totalPages; page += 1) {
    routes.push({
      path: pageRoute(base, page),
      layout,
      data: Object.assign(
        {
          layout,
          base: (base === '/' ? '' : base) + '/',
          current: page,
          total: totalPages,
          posts: {
            items: posts.slice((page - 1) * size, page * size),
            page,
            totalPages,
          },
        },
        extra || {},
      ),
    });
  }
}

hexo.extend.generator.register('github_theme_pages', function (locals) {
  const routes = [];
  const pageSize = Number(this.config.per_page) || DEFAULT_PAGE_SIZE;
  const posts = locals.posts.sort('-date').toArray();

  routes.push({ path: 'index.html', layout: 'index', data: { layout: 'index', title: '' } });
  pushPaged(routes, { base: '/archives', layout: 'archives', posts, extra: { title: '文章' }, pageSize });

  routes.push({ path: 'tags/index.html', layout: 'tags', data: { layout: 'tags', title: 'Tags' } });
  routes.push({ path: 'categories/index.html', layout: 'categories', data: { layout: 'categories', title: '分类' } });

  for (const tag of locals.tags.toArray()) {
    const list = tag.posts ? tag.posts.sort('-date').toArray().filter(Boolean) : [];
    pushPaged(routes, {
      base: baseOf(tag.path),
      layout: 'tag',
      posts: list,
      extra: { title: 'Tag: ' + tag.name, tag: { name: tag.name, slug: tag.slug } },
      pageSize,
    });
  }

  for (const category of locals.categories.toArray()) {
    const list = category.posts ? category.posts.sort('-date').toArray().filter(Boolean) : [];
    pushPaged(routes, {
      base: baseOf(category.path),
      layout: 'category',
      posts: list,
      extra: {
        title: 'Category: ' + category.name,
        category: { name: category.name, description: category.description || '' },
      },
      pageSize,
    });
  }

  routes.push({ path: 'characters/index.html', layout: 'characters', data: { layout: 'characters', title: '角色墙' } });
  routes.push({ path: '404.html', layout: '404', data: { layout: '404', title: '页面不存在' } });

  return routes;
});

/** 站内数据接口：/data/content.json、/data/search-index.json */
hexo.extend.generator.register('github_theme_data', function (locals) {
  const config = this.config || {};
  const theme = this.theme || {};
  const profile = theme.profile || {};
  const posts = locals.posts.sort('-date').toArray();
  const pages = locals.pages.toArray();
  const dataDir = locals.data || {};

  const site = {
    title: config.title || 'Monster',
    url: String(config.url || 'https://example.com').replace(/\/+$/, ''),
    logo: profile.avatar || '/avatar.svg',
    description: config.description || '',
  };

  const apiPosts = posts.map((post) => {
    const cats = post.categories ? post.categories.toArray() : [];
    const tags = post.tags ? post.tags.toArray() : [];
    const permalink = postUrl(post);
    return {
      metadata: { name: post.slug || permalink, creationTimestamp: iso(post.date) },
      spec: {
        title: post.title,
        slug: post.slug || '',
        publishTime: iso(post.date),
        cover: post.cover || '',
        categoryNames: cats.map((item) => item.name),
        tagNames: tags.map((item) => item.name),
        pinned: Boolean(post.pinned),
      },
      status: {
        permalink,
        excerpt: post.excerpt ? makeExcerpt(post.excerpt, 120) : makeExcerpt(post.content, 120),
      },
      stats: {
        visit: Number(post.visit || 0),
        comment: Number(post.comment || 0),
        upvote: Number(post.upvote || 0),
      },
      categories: cats.map((item) => ({
        spec: { displayName: item.name },
        status: { permalink: '/' + String(item.path || '') },
      })),
      tags: tags.map((item) => ({
        spec: { displayName: item.name },
        status: { permalink: '/' + String(item.path || '') },
      })),
    };
  });

  const apiTags = locals.tags.toArray().map((tag) => ({
    metadata: { name: tag.name, creationTimestamp: iso(tag.date || new Date()) },
    spec: { displayName: tag.name },
    status: { permalink: '/' + String(tag.path || ''), postCount: tag.length || 0 },
    postCount: tag.length || 0,
  }));

  const apiCategories = locals.categories.toArray().map((category) => ({
    metadata: { name: category.name, creationTimestamp: iso(category.date || new Date()) },
    spec: { displayName: category.name, description: category.description || '' },
    status: { permalink: '/' + String(category.path || ''), postCount: category.length || 0 },
    postCount: category.length || 0,
  }));

  const apiPages = pages.map((page) => {
    const permalink = '/' + String(page.path || '').replace(/index\.html$/, '').replace(/^\//, '');
    return {
      metadata: { name: page.slug || page.path, creationTimestamp: iso(page.date) },
      spec: {
        title: page.title,
        slug: page.slug || '',
        template: page.layout === 'about' ? 'page-about' : 'page.html',
        allowComment: false,
        cover: page.cover || '',
        excerpt: makeExcerpt(page.content, 80),
      },
      status: { permalink, excerpt: makeExcerpt(page.content, 80) },
    };
  });

  const momentsRaw = Array.isArray(dataDir.moments) ? dataDir.moments : [];
  const moments = momentsRaw.map((item, index) => ({
    metadata: { name: String(item.id || 'moment-' + (index + 1)), creationTimestamp: iso(item.date) },
    spec: { content: { html: item.html || item.content || '', raw: item.content || '' }, releaseTime: iso(item.date) },
    stats: { upvote: Number(item.upvote || 0), approvedComment: Number(item.comment || 0) },
    status: { permalink: '/moments/' + String(item.id || index + 1) + '/' },
  }));

  const photosRaw = Array.isArray(dataDir.photos) ? dataDir.photos : [];
  const photos = [];
  photosRaw.forEach((group, groupIndex) => {
    const groupSlug = group.slug || 'album-' + (groupIndex + 1);
    (group.photos || []).forEach((photo, index) => {
      photos.push({
        metadata: { name: groupSlug + '-' + (index + 1), creationTimestamp: iso(group.date) },
        spec: {
          displayName: photo.name || '',
          url: photo.url,
          groupName: group.name || '',
          description: photo.description || '',
        },
        status: { permalink: '/photos/' + groupSlug + '/' + (index + 1) + '/' },
      });
    });
  });

  const payload = { site, posts: apiPosts, tags: apiTags, categories: apiCategories, moments, photos, singlePages: apiPages };

  const searchDocs = [
    ...posts.map((post) => ({
      title: post.title,
      permalink: postUrl(post),
      description: post.excerpt ? makeExcerpt(post.excerpt, 120) : makeExcerpt(post.content, 120),
      content: makeExcerpt(post.content, 2000),
      categories: post.categories ? post.categories.toArray().map((item) => item.name) : [],
      tags: post.tags ? post.tags.toArray().map((item) => item.name) : [],
    })),
    ...pages.map((page) => ({
      title: page.title,
      permalink: '/' + String(page.path || '').replace(/index\.html$/, ''),
      description: makeExcerpt(page.content, 120),
      content: makeExcerpt(page.content, 2000),
      categories: [],
      tags: [],
    })),
  ];

  return [
    { path: 'data/content.json', data: JSON.stringify(payload) },
    { path: 'data/search-index.json', data: JSON.stringify(searchDocs) },
  ];
});
