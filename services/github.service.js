const EXCLUDED_REPOS = new Set(['keyvansilverio', 'First-Project', 'wiki']);

const FALLBACK_REPOS = [
  {
    name: 'quant-tree-turnover-infra',
    url: 'https://github.com/keyvansilverio/quant-tree-turnover-infra',
    description: 'Oracle Cloud Always Free Terraform IaC & deployment automation for Quant Tree Turnover',
    language: 'HCL',
    pushed_date: 'Dec 13, 2026',
  },
  {
    name: 'quant-tree-turnover',
    url: 'https://github.com/keyvansilverio/quant-tree-turnover',
    description: 'High-frequency GBDT + Capital Turnover trading engine for short-term crypto Up/Down markets',
    language: 'Python',
    pushed_date: 'Dec 13, 2026',
  },
  {
    name: 'about-me',
    url: 'https://github.com/keyvansilverio/about-me',
    description: 'Executive portfolio & interactive bilingual CV (GitHub Pages)',
    language: 'HTML',
    pushed_date: 'Oct 22, 2025',
  },
  {
    name: 'Terraform-AzureBR',
    url: 'https://github.com/keyvansilverio/Terraform-AzureBR',
    description: 'Terraform with Azure — 9-lab Infrastructure-as-Code learning series',
    language: 'HCL',
    pushed_date: 'Sep 15, 2019',
  },
];

function formatPushedDate(isoDate) {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return 'Recent';
  }
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'America/Sao_Paulo',
  });
}

/**
 * Fetches the 4 most recently pushed original public repositories for the user.
 * Falls back to verified public repositories if the GitHub API is unreachable.
 */
async function getRecentActivity(username = 'keyvansilverio') {
  const url = `https://api.github.com/users/${encodeURIComponent(username)}/repos?type=owner&sort=pushed&per_page=20`;
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'keyvansilverio-profile-readme',
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const response = await fetch(url, {
      headers,
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      throw new Error(`GitHub API HTTP ${response.status}`);
    }

    const repos = await response.json();
    if (!Array.isArray(repos)) {
      throw new Error('Unexpected GitHub API payload');
    }

    const filtered = repos
      .filter(
        (repo) =>
          repo &&
          !repo.fork &&
          !repo.archived &&
          !EXCLUDED_REPOS.has(repo.name)
      )
      .slice(0, 4)
      .map((repo) => ({
        name: repo.name,
        url: repo.html_url,
        description: repo.description || 'Public repository',
        language: repo.language || 'Docs / Config',
        pushed_date: formatPushedDate(repo.pushed_at),
      }));

    return filtered.length > 0 ? filtered : FALLBACK_REPOS;
  } catch (error) {
    console.warn(`[github.service] Falling back due to error: ${error.message}`);
    return FALLBACK_REPOS;
  }
}

module.exports = { getRecentActivity };
