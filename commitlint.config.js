/**
 * 提交信息规范（Conventional Commits）
 * 例：feat(popup): 语言切换记住上次选择
 */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // 只允许这几类前缀，和 CHANGELOG 分组保持一致
    'type-enum': [
      2,
      'always',
      [
        'feat',
        'fix',
        'refactor',
        'perf',
        'style',
        'test',
        'docs',
        'build',
        'ci',
        'chore',
        'revert',
      ],
    ],
    // 标题与正文都要写清楚，但别太长
    'header-max-length': [2, 'always', 100],
    'subject-max-length': [2, 'always', 90],
    'subject-empty': [2, 'never'],
    // 中文主题没有大小写概念，句末也不习惯加句号
    'subject-case': [0],
    'subject-full-stop': [0],
    // 正文允许写长行（中文换行会破坏格式）
    'body-max-line-length': [0],
    'footer-max-line-length': [0],
  },
};
