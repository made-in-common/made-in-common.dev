import { describe, expect, it, vi } from 'vitest'
import { resolveProjects, resolveSponsors } from '../../modules/site-data/github.ts'
import type { ProjectSource } from '../../shared/projects.ts'

const sources: ProjectSource[] = [
  { repo: 'danielroe/beasties', npm: 'beasties', category: 'Fonts & CSS', maintainers: ['danielroe'], lookingForMaintainers: true },
  { repo: 'antfu-collective/taze', npm: 'taze', category: 'Packages & releases', maintainers: ['antfu', 'sxzz'] },
]

function repo(fullName: string, extra: Record<string, unknown> = {}) {
  const name = fullName.split('/')[1]
  return { name, full_name: fullName, html_url: `https://github.com/${fullName}`, description: `${name} description`, stargazers_count: 1, ...extra }
}

const forbidden = () => new Response('{}', { status: 403, statusText: 'Forbidden' })

const owners = { '/orgs/made-in-common/members?role=admin': [{ login: 'danielroe' }, { login: 'antfu' }, { login: 'ghostdevv' }] }

type Roles = Record<string, string>
const collaborators = (roles: Roles) => Object.entries(roles).map(([login, role_name]) => ({ login, role_name }))

function access(name: string, { direct = {}, team = {}, inherited = {} }: { direct?: Roles, team?: Roles, inherited?: Roles } = {}) {
  return {
    [`/repos/made-in-common/${name}/collaborators?affiliation=direct`]: collaborators(direct),
    [`/repos/made-in-common/${name}/collaborators?affiliation=all`]: collaborators({ ...inherited, ...team, ...direct }),
    ...Object.keys(team).length ? { [`/orgs/made-in-common/teams/${name}/members`]: collaborators(team) } : {},
  }
}

function fakeGitHub(routes: Record<string, unknown>) {
  return vi.fn(async (input: string | URL | Request) => {
    const url = String(input).replace('https://api.github.com', '').replace('https://raw.githubusercontent.com', 'raw:')
    const path = url.replace(/[?&](type|per_page|page)=[^&]*/g, '')
    if (routes[path] instanceof Response) {
      return routes[path]
    }
    return path in routes
      ? new Response(JSON.stringify(routes[path]))
      : new Response('{}', { status: 404, statusText: 'Not Found' })
  }) as unknown as typeof fetch
}

describe('resolveSponsors', () => {
  it('returns each maintainer with a GitHub Sponsors profile once', async () => {
    const fetch = vi.fn(async (_input: string | URL | Request, init?: RequestInit) => {
      expect(String(init?.body)).toContain('u0: repositoryOwner(login: \\"antfu\\")')
      return new Response(JSON.stringify({ data: { u0: { hasSponsorsListing: true }, u1: { hasSponsorsListing: false }, u2: null } }))
    }) as unknown as typeof globalThis.fetch

    const sponsors = await resolveSponsors(['antfu', 'sxzz', 'antfu', 'ghost'], { token: 't', strict: true, warn: vi.fn(), fetch })

    expect(sponsors).toEqual(['antfu'])
  })

  it('leaves sponsors out with a warning when GitHub cannot be read outside a strict build', async () => {
    const warn = vi.fn()

    expect(await resolveSponsors(['antfu'], { strict: false, warn })).toEqual([])
    expect(warn).toHaveBeenCalledOnce()
  })
})

describe('resolveProjects', () => {
  it('takes org repositories from the organisation and lists whoever was given the maintain or admin role, directly or through a team', async () => {
    const fetch = fakeGitHub({
      '/orgs/made-in-common/repos': [
        repo('made-in-common/beasties'),
        repo('made-in-common/new-tool'),
        repo('made-in-common/.github'),
        repo('made-in-common/old', { archived: true }),
      ],
      ...owners,
      ...access('beasties', {
        direct: { danielroe: 'admin', contributor: 'write' },
        team: { 'alan-agius4': 'maintain', 'ghostdevv': 'admin' },
        inherited: { antfu: 'admin', reader: 'read' },
      }),
      ...access('new-tool', { direct: { a: 'maintain' }, team: { b: 'maintain' } }),
      'raw:/made-in-common/new-tool/HEAD/package.json': { name: 'new-tool' },
      '/repos/antfu-collective/taze': repo('antfu-collective/taze'),
    })
    const warn = vi.fn()

    const result = await resolveProjects({ strict: true, warn, fetch, sources })

    expect(result.map(project => [project.repo, project.category, project.npm, project.maintainers])).toEqual([
      ['made-in-common/beasties', 'Fonts & CSS', 'beasties', ['danielroe', 'alan-agius4', 'ghostdevv']],
      ['made-in-common/new-tool', 'Other', 'new-tool', ['b', 'a']],
      ['antfu-collective/taze', 'Packages & releases', 'taze', ['antfu', 'sxzz']],
    ])
    expect(result.map(project => project.lookingForMaintainers)).toEqual([true, undefined, undefined])
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('made-in-common/new-tool has no entry'))
  })

  it('lists the maintainers named in shared/projects.ts alongside the people who hold a role', async () => {
    const fetch = fakeGitHub({
      '/orgs/made-in-common/repos': [repo('made-in-common/beasties')],
      ...owners,
      ...access('beasties', { direct: { danielroe: 'admin' } }),
    })

    const [beasties] = await resolveProjects({
      strict: true,
      warn: vi.fn(),
      fetch,
      sources: [{ ...sources[0]!, maintainers: ['danielroe', 'alan-agius4'] }],
    })

    expect(beasties?.maintainers).toEqual(['danielroe', 'alan-agius4'])
  })

  it('prefers a description from shared/projects.ts to the one on GitHub', async () => {
    const fetch = fakeGitHub({
      '/orgs/made-in-common/repos': [repo('made-in-common/beasties'), repo('made-in-common/taze')],
      ...owners,
      ...access('beasties'),
      ...access('taze'),
    })

    const result = await resolveProjects({ strict: true, warn: vi.fn(), fetch, sources: [{ ...sources[0]!, description: 'Inline critical CSS' }, sources[1]!] })

    expect(result.map(project => project.description)).toEqual(['Inline critical CSS', 'taze description'])
  })

  it('lists the maintainers from shared/projects.ts in a strict build when nobody has the maintain role', async () => {
    const fetch = fakeGitHub({
      '/orgs/made-in-common/repos': [repo('made-in-common/beasties'), repo('made-in-common/taze')],
      ...owners,
      ...access('beasties', { inherited: { danielroe: 'admin' } }),
      ...access('taze', { direct: { contributor: 'write' }, inherited: { antfu: 'admin' } }),
    })
    const warn = vi.fn()

    const [beasties, taze] = await resolveProjects({ strict: true, warn, fetch, sources })

    expect(beasties?.maintainers).toEqual(['danielroe'])
    expect(taze?.maintainers).toEqual(['antfu', 'sxzz'])
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('maintain role on made-in-common/beasties'))
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('maintain role on made-in-common/taze'))
  })

  it('fails a strict build when the roles on a repository cannot be read', async () => {
    const fetch = fakeGitHub({
      '/orgs/made-in-common/repos': [repo('made-in-common/beasties')],
      ...owners,
      ...access('beasties'),
      '/repos/made-in-common/beasties/collaborators?affiliation=all': forbidden(),
    })

    await expect(resolveProjects({ strict: true, warn: vi.fn(), fetch, sources: [] }))
      .rejects.toThrow('maintain role on made-in-common/beasties')
  })

  it('falls back to the listed maintainers when the roles on a repository cannot be read outside a strict build', async () => {
    const fetch = fakeGitHub({
      '/orgs/made-in-common/repos': [repo('made-in-common/taze')],
      ...access('taze', { direct: { someone: 'maintain' } }),
      '/orgs/made-in-common/members?role=admin': forbidden(),
    })
    const onFailure = vi.fn()

    const [taze] = await resolveProjects({ strict: false, warn: vi.fn(), onFailure, fetch, sources })

    expect(taze?.maintainers).toEqual(['antfu', 'sxzz'])
    expect(onFailure).toHaveBeenCalled()
  })
})
