# made-in-common.dev

The website for [Made in Common](https://github.com/made-in-common): open source tools for the web, looked after together.

It is a fully static Nuxt site. The project list is read from the public repositories in the organisation at build time, along with each project's description, stars and last push. The maintainers of `made-in-common/<repo>` are the people given the maintain or admin role on the repository, directly or through a team, plus anyone listed in `shared/projects.ts`, who are shown even before they have access. Organisation owners have admin on every repository, so they are only listed where they were given the role directly or are in the team named after the repository. Until someone has the role, the maintainers listed in `shared/projects.ts` are shown.

## Setup

```bash
pnpm install
```

Set `GITHUB_TOKEN` to a token with write access to the organisation's repositories, which GitHub requires to list who has a role on them, and read access to organisation members. Production builds fail without it, or when project data cannot be read. Dev builds fall back to the list in `shared/projects.ts` when GitHub cannot be read. Tests always use that list and never fetch from GitHub. Set `SITE_DATA_OFFLINE=true` to do the same for any other build.

```bash
export GITHUB_TOKEN=$(gh auth token)
```

Outside CI, GitHub data is cached in `node_modules/.cache/site-data` for an hour. Set `SITE_DATA_CACHE=false` to fetch it again.

## Development

```bash
pnpm dev
```

## Content

- `shared/projects.ts`: the category, npm name and maintainers of each project, whether it is looking for more maintainers, and an optional description to show instead of the one on GitHub, matched by repository name. Projects not yet in the organisation are listed from here.
- `content/*.md`: the about, principles and join copy
- `GOVERNANCE.md` and `CODE_OF_CONDUCT.md` in [`made-in-common/.github`](https://github.com/made-in-common/.github) are rendered at `/governance` and `/code-of-conduct`. A page and its footer link are left out until the file exists.
- `vercel.json`: redirects `chat.made-in-common.dev` to the Discord invite. The site links to `https://chat.made-in-common.dev`, so a new invite only needs changing there.
- `scripts/og.ts`: renders `public/og.png` (run `pnpm og` after changing the project list)
- `shared/logo.ts`: the logo. `scripts/icons.ts` writes `public/favicon.svg` and `public/apple-touch-icon.png` from it (run `pnpm icons`, and `pnpm og`, after changing the logo)
- `scripts/sync-teams.ts`: gives the maintainers from `shared/projects.ts` the maintain role on their repository, through a team named after it. A repository whose listed maintainers all have the role already is left without a team. `pnpm sync-teams` prints the changes, `pnpm sync-teams --apply` makes them, and `--prune` also removes members who are not listed. It needs a token that can manage teams (`gh auth refresh -s admin:org`).

## Testing

```bash
pnpm lint          # eslint
pnpm test:types    # vue-tsc
pnpm test:unit     # vitest, node environment
pnpm test:nuxt     # vitest, nuxt environment
pnpm test:browser  # playwright, against the generated site
```

## Production

```bash
pnpm generate  # writes the static site to .output/public
pnpm preview   # serves it locally
```
