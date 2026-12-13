// Conventional Commits, with the subject capped at 72 characters like the pull request title check
// (.github/workflows/pr-title.yml): the squash commit takes the title.
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'header-max-length': [2, 'always', 72],
  },
};
