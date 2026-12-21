/** Where the code of Gerfaut lives on GitHub. Every GitHub address of the
    site, and the redirects written next to it at build time, start from
    GITHUB_OWNER: moving the repositories to another account means
    changing this one line. */
export const GITHUB_OWNER = "gerfaut-wallet";

const GITHUB = "https://github.com";

/** The account page: https://github.com/<owner>. */
export const ownerUrl = `${GITHUB}/${GITHUB_OWNER}`;

/** The account as the page writes it out: github.com/<owner>. */
export const ownerLabel = `github.com/${GITHUB_OWNER}`;

/** A repository, or a page inside it: repoUrl("gerfaut-web", "issues"). */
export function repoUrl(repo: string, path = ""): string {
  const base = `${ownerUrl}/${repo}`;
  return path ? `${base}/${path.replace(/^\/+/, "")}` : base;
}

/** The GitHub API answer for the latest release of a repository. */
export function latestReleaseApi(repo: string): string {
  return `https://api.github.com/repos/${GITHUB_OWNER}/${repo}/releases/latest`;
}

/** The path under https://github.com that holds the files of every
    release of a repository. */
export function releaseDownloadPath(repo: string): string {
  return `/${GITHUB_OWNER}/${repo}/releases/download/`;
}

/** The repositories /source/<name> leads to, as gerfaut-<name>. */
export const SOURCE_REPOS = ["core", "desktop", "mobile", "web", "docs"] as const;

/** The _redirects file of the host (Cloudflare Pages). The apps open
    /issues/desktop and /issues/android, so these addresses never change;
    the targets follow GITHUB_OWNER. 302, never 301: a permanent redirect
    stays in browser caches after the owner changes. */
export function redirectsFile(): string {
  const rules: [string, string][] = [
    ["/issues/desktop", repoUrl("gerfaut-desktop", "issues")],
    ["/issues/android", repoUrl("gerfaut-mobile", "issues")],
  ];
  for (const name of SOURCE_REPOS) {
    rules.push([`/source/${name}`, repoUrl(`gerfaut-${name}`)]);
    rules.push([`/source/${name}/*`, repoUrl(`gerfaut-${name}`, ":splat")]);
  }
  const lines = rules.map(([from, to]) => `${from} ${to} 302`);
  return `# Written by astro.config.mjs from src/lib/github.ts.\n${lines.join("\n")}\n`;
}
