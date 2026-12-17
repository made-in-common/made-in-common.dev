export const categories = [
  'Build',
  'Packages & releases',
  'Config & runtime',
  'CLI & terminal',
  'Fonts & CSS',
  'APIs & types',
  'Linting',
  'Other',
] as const

export type Category = typeof categories[number]

/** GitHub organisation whose public repositories make up the project list. */
export const org = 'made-in-common'

/** Repositories in the organisation that are not projects. */
export const excludedRepos = ['.github', 'made-in-common.dev']

export interface ProjectSource {
  /** GitHub repository as `owner/name`. */
  repo: string
  /** npm package name, if the project is published there. */
  npm?: string
  category: Category
  /** Shown instead of the repository description on GitHub. */
  description?: string
  /**
   * GitHub handles of the people who maintain the project. The site also lists
   * everyone given the maintain or admin role on a repository in the
   * organisation, directly or through a team, so this adds people who do not
   * have access yet, and lists them alone when nobody does. `pnpm sync-teams`
   * gives the people here the role through a team named after the repository.
   */
  maintainers: string[]
  /** Whether the maintainers have asked for more people to help look after the project. */
  lookingForMaintainers?: boolean
}

export interface Project extends ProjectSource {
  name: string
  url: string
  description?: string
  stars?: number
  /** ISO date of the most recent push to the default branch. */
  pushedAt?: string
  topics: string[]
}

/**
 * Category and npm name for each project, matched to organisation repositories
 * by repository name. Entries whose repository is not yet in the organisation
 * are listed as they are.
 */
export const projects: ProjectSource[] = [
  { repo: 'made-in-common/beasties', npm: 'beasties', category: 'Fonts & CSS', maintainers: ['danielroe', 'alan-agius4'] },
  { repo: 'made-in-common/forges', npm: 'forges', category: 'APIs & types', maintainers: ['danielroe', 'serhalp', 'trueberryless', 'oritwoen'] },
  { repo: 'made-in-common/unifont', npm: 'unifont', category: 'Fonts & CSS', maintainers: ['danielroe', 'florian-lefebvre'] },
  { repo: 'made-in-common/fontaine', npm: 'fontaine', category: 'Fonts & CSS', maintainers: ['danielroe', 'gioboa'] },
  { repo: 'made-in-common/clickable-path', npm: 'clickable-path', category: 'CLI & terminal', maintainers: ['danielroe', '43081j'] },
  { repo: 'made-in-common/ni', npm: '@antfu/ni', category: 'Packages & releases', maintainers: ['antfu', 'sxzz'] },
  { repo: 'made-in-common/taze', npm: 'taze', category: 'Packages & releases', maintainers: ['antfu', 'Perdolique', 'SukkaW'] },
  { repo: 'made-in-common/bumpp', npm: 'bumpp', category: 'Packages & releases', maintainers: ['antfu', 'sxzz'] },
  { repo: 'antfu-collective/unconfig', npm: 'unconfig', category: 'Config & runtime', maintainers: ['sxzz', 'antfu'] },
  { repo: 'made-in-common/vite-node', npm: 'vite-node', category: 'Config & runtime', maintainers: ['sxzz', 'antfu'] },
  { repo: 'made-in-common/tsdown-stale-guard', npm: 'tsdown-stale-guard', category: 'Build', maintainers: ['antfu', 'sxzz'] },
  { repo: 'made-in-common/magic-string', npm: 'magic-string', category: 'Build', maintainers: ['antfu', 'Rich-Harris'] },
  { repo: 'made-in-common/unrouting', npm: 'unrouting', category: 'Build', maintainers: ['danielroe', 'posva'] },
  { repo: 'made-in-common/vite-plugin-inspect', npm: 'vite-plugin-inspect', category: 'Build', maintainers: ['antfu', 'userquin', 'sxzz'] },
  { repo: 'made-in-common/export-size', npm: 'export-size', category: 'Build', maintainers: ['antfu', 'sxzz'] },
  { repo: 'made-in-common/strip-literal', npm: 'strip-literal', category: 'Build', maintainers: ['antfu'] },
  { repo: 'made-in-common/magic-string-stack', npm: 'magic-string-stack', category: 'Build', maintainers: ['antfu'] },
  { repo: 'made-in-common/changelogithub', npm: 'changelogithub', category: 'Packages & releases', maintainers: ['antfu'] },
  { repo: 'made-in-common/install-pkg', npm: '@antfu/install-pkg', category: 'Packages & releases', maintainers: ['antfu'] },
  { repo: 'made-in-common/local-pkg', npm: 'local-pkg', category: 'Packages & releases', maintainers: ['antfu'] },
  { repo: 'made-in-common/package-manager-detector', npm: 'package-manager-detector', category: 'Packages & releases', maintainers: ['antfu', 'userquin', 'benmccann'] },
  { repo: 'made-in-common/pnpm-workspace-utils', category: 'Packages & releases', maintainers: ['antfu', 'sxzz'] },
  { repo: 'made-in-common/fast-npm-meta', npm: 'fast-npm-meta', category: 'Packages & releases', maintainers: ['antfu'] },
  { repo: 'made-in-common/case-police', npm: 'case-police', category: 'CLI & terminal', maintainers: ['antfu'] },
  { repo: 'made-in-common/birpc', npm: 'birpc', category: 'APIs & types', maintainers: ['antfu', 'sheremet-va'] },
  { repo: 'made-in-common/tsnapi', npm: 'tsnapi', category: 'APIs & types', maintainers: ['antfu'] },
  { repo: 'made-in-common/whenexpr', npm: 'whenexpr', category: 'APIs & types', description: 'Tiny when-clause expression evaluator with full type-safety', maintainers: ['antfu'] },
  { repo: 'made-in-common/eslint-config-flat-gitignore', npm: 'eslint-config-flat-gitignore', category: 'Linting', maintainers: ['antfu'] },
  { repo: 'made-in-common/eslint-flat-config-utils', npm: 'eslint-flat-config-utils', category: 'Linting', maintainers: ['antfu'] },
  { repo: 'made-in-common/eslint-typegen', npm: 'eslint-typegen', category: 'Linting', maintainers: ['antfu'] },
  { repo: 'made-in-common/eslint-plugin-command', npm: 'eslint-plugin-command', category: 'Linting', maintainers: ['antfu', 'sxzz'] },
  { repo: 'made-in-common/eslint-vitest-rule-tester', npm: 'eslint-vitest-rule-tester', category: 'Linting', maintainers: ['antfu'] },
  { repo: 'made-in-common/icones', category: 'Other', maintainers: ['antfu', 'userquin', 'zyyv', 'cyberalien'] },
  { repo: 'made-in-common/diglot', category: 'Other', maintainers: ['danielroe'] },
  { repo: 'made-in-common/zero-vue', npm: 'zero-vue', category: 'Other', maintainers: ['danielroe'] },
  { repo: 'made-in-common/gpu-icons-search', npm: 'gpu-icons-search', category: 'Other', maintainers: ['antfu'] },
  { repo: 'made-in-common/img-auto-parallax', npm: 'img-auto-parallax', category: 'Other', maintainers: ['antfu'] },
  { repo: 'made-in-common/sketch-svg-match', npm: 'sketch-svg-match', category: 'Other', maintainers: ['antfu'] },
  { repo: 'made-in-common/drauu', npm: 'drauu', category: 'Other', maintainers: ['antfu'] },
  { repo: 'made-in-common/sponsorkit', npm: 'sponsorkit', category: 'Other', description: 'Toolkit for generating sponsors images', maintainers: ['antfu'] },
  { repo: 'made-in-common/markdown-it-github-alerts', npm: 'markdown-it-github-alerts', category: 'Other', maintainers: ['antfu'] },
  { repo: 'made-in-common/vscode-ext-gen', npm: 'vscode-ext-gen', category: 'Other', maintainers: ['antfu', 'jinghaihan'] },
  { repo: 'made-in-common/error-stack-parser-es', npm: 'error-stack-parser-es', category: 'Other', maintainers: ['antfu', 'sheremet-va'] },
  { repo: 'made-in-common/diff-match-patch-es', npm: 'diff-match-patch-es', category: 'Other', maintainers: ['antfu'] },
  { repo: 'made-in-common/structured-clone-es', npm: 'structured-clone-es', category: 'Other', maintainers: ['antfu'] },
  { repo: 'made-in-common/ua-parser-modern', npm: 'ua-parser-modern', category: 'Other', maintainers: ['antfu'] },
  { repo: 'made-in-common/lz-string-es', npm: 'lz-string-es', category: 'Other', description: 'An ESM-only build of lz-string, recompiled from the upstream source', maintainers: ['antfu'] },
]
