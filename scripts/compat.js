/**
 * 渲染兼容层：
 * 1. 关闭 Hexo 自带的代码高亮，让 <pre><code> 直接输出，交给主题 CSS 处理
 *    （主题 CSS 源自 GitHub 风格，只认裸 pre/code；开启高亮会多出 table.gutter 结构而错位）
 * 2. 关闭默认的 excerpt 分隔，摘要统一由 gh_excerpt 生成
 */
'use strict';

if (hexo.config.highlight) hexo.config.highlight.enable = false;
hexo.config.syntax_highlighter = '';