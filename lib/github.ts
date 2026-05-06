type GitHubRepo = {
  name: string;
  full_name: string;
  private: boolean;
  html_url: string;
  pushed_at: string;
  stargazers_count: number;
  open_issues_count: number;
};

type GitHubCommit = {
  sha: string;
  commit: {
    author: {
      date: string;
      name: string;
    };
    message: string;
  };
  author: {
    login: string;
  } | null;
};

export type RepoProgress = {
  name: string;
  fullName: string;
  url: string;
  isPrivate: boolean;
  openIssues: number;
  stars: number;
  lastPushAt: string;
  commitsThisWeek: number;
  commitsLast30Days: number;
  totalCommits: number;
};

export type DashboardData = {
  repos: RepoProgress[];
  totals: {
    repos: number;
    commitsLast30Days: number;
    activeReposLast30Days: number;
    avgCommitsPerRepo: number;
  };
  dailyCommitsLast14Days: Array<{ date: string; commits: number }>;
};

const GITHUB_API = "https://api.github.com";

async function githubFetch<T>(path: string): Promise<T> {
  const token = process.env.GITHUB_TOKEN;

  if (!token) {
    throw new Error("Missing GITHUB_TOKEN in environment.");
  }

  const response = await fetch(`${GITHUB_API}${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
    },
    next: { revalidate: 900 },
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`GitHub API failed (${response.status}): ${message}`);
  }

  return (await response.json()) as T;
}

async function fetchUserRepos(): Promise<GitHubRepo[]> {
  const repos: GitHubRepo[] = [];
  let page = 1;

  while (page <= 3) {
    const chunk = await githubFetch<GitHubRepo[]>(
      `/user/repos?sort=updated&per_page=100&page=${page}`
    );

    repos.push(...chunk);
    if (chunk.length < 100) {
      break;
    }
    page += 1;
  }

  return repos;
}

async function fetchRepoCommits(
  ownerAndRepo: string,
  sinceISO: string
): Promise<GitHubCommit[]> {
  const commits: GitHubCommit[] = [];
  let page = 1;

  while (page <= 3) {
    const response = await fetch(
      `${GITHUB_API}/repos/${ownerAndRepo}/commits?since=${encodeURIComponent(
        sinceISO
      )}&per_page=100&page=${page}`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
          "X-GitHub-Api-Version": "2022-11-28",
        },
        next: { revalidate: 900 },
      }
    );

    if (response.status === 409) {
      return commits;
    }

    if (!response.ok) {
      const message = await response.text();
      throw new Error(
        `Failed commits for ${ownerAndRepo} (${response.status}): ${message}`
      );
    }

    const chunk = (await response.json()) as GitHubCommit[];
    commits.push(...chunk);
    if (chunk.length < 100) {
      break;
    }
    page += 1;
  }

  return commits;
}

async function fetchRepoTotalCommits(ownerAndRepo: string): Promise<number> {
  let total = 0;
  let page = 1;

  while (page <= 10) {
    const response = await fetch(
      `${GITHUB_API}/repos/${ownerAndRepo}/commits?per_page=100&page=${page}`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
          "X-GitHub-Api-Version": "2022-11-28",
        },
        next: { revalidate: 900 },
      }
    );

    if (response.status === 409) {
      return total;
    }

    if (!response.ok) {
      const message = await response.text();
      throw new Error(
        `Failed total commits for ${ownerAndRepo} (${response.status}): ${message}`
      );
    }

    const chunk = (await response.json()) as GitHubCommit[];
    total += chunk.length;
    if (chunk.length < 100) {
      break;
    }
    page += 1;
  }

  return total;
}

function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export async function getDashboardData(): Promise<DashboardData> {
  const now = new Date();
  const since30Days = new Date(now);
  since30Days.setDate(now.getDate() - 30);
  const since30DaysISO = since30Days.toISOString();

  const repos = (await fetchUserRepos()).slice(0, 40);

  const repoData: RepoProgress[] = [];
  const commitHistogram = new Map<string, number>();

  for (const repo of repos) {
    const commits = await fetchRepoCommits(repo.full_name, since30DaysISO);
    const totalCommits = await fetchRepoTotalCommits(repo.full_name);
    const commitsThisWeek = commits.filter((commit) => {
      const commitDate = new Date(commit.commit.author.date);
      const daysAgo = Math.floor(
        (now.getTime() - commitDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      return daysAgo <= 7;
    }).length;

    for (const commit of commits) {
      const commitDate = new Date(commit.commit.author.date);
      const daysAgo = Math.floor(
        (now.getTime() - commitDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (daysAgo <= 14) {
        const key = toDateKey(commitDate);
        commitHistogram.set(key, (commitHistogram.get(key) ?? 0) + 1);
      }
    }

    repoData.push({
      name: repo.name,
      fullName: repo.full_name,
      url: repo.html_url,
      isPrivate: repo.private,
      openIssues: repo.open_issues_count,
      stars: repo.stargazers_count,
      lastPushAt: repo.pushed_at,
      commitsThisWeek,
      commitsLast30Days: commits.length,
      totalCommits,
    });
  }

  repoData.sort((a, b) => b.commitsLast30Days - a.commitsLast30Days);

  const totalCommits = repoData.reduce(
    (sum, repo) => sum + repo.commitsLast30Days,
    0
  );
  const activeRepos = repoData.filter((repo) => repo.commitsLast30Days > 0).length;

  const dailyCommitsLast14Days: Array<{ date: string; commits: number }> = [];
  for (let i = 13; i >= 0; i -= 1) {
    const date = new Date(now);
    date.setDate(now.getDate() - i);
    const key = toDateKey(date);
    dailyCommitsLast14Days.push({
      date: key,
      commits: commitHistogram.get(key) ?? 0,
    });
  }

  return {
    repos: repoData,
    totals: {
      repos: repoData.length,
      commitsLast30Days: totalCommits,
      activeReposLast30Days: activeRepos,
      avgCommitsPerRepo:
        repoData.length > 0 ? Number((totalCommits / repoData.length).toFixed(1)) : 0,
    },
    dailyCommitsLast14Days,
  };
}
