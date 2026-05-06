import { getDashboardData } from "@/lib/github";
import { RepoTable } from "@/components/repo-table";
import { ThemeToggle } from "@/components/theme-toggle";

function formatDate(input: string): string {
  return new Date(input).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function kpiLabelClassName() {
  return "text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400";
}

export default async function Home() {
  const dashboardResult = await getDashboardData()
    .then((data) => ({ data, errorMessage: null as string | null }))
    .catch((error: unknown) => ({
      data: null,
      errorMessage:
        error instanceof Error ? error.message : "Unknown dashboard error",
    }));

  if (!dashboardResult.data) {
    return (
      <main className="min-h-screen bg-zinc-100 px-6 py-8 dark:bg-zinc-950">
        <div className="mx-auto max-w-2xl rounded-2xl border border-red-200 bg-white p-6 dark:border-red-900 dark:bg-zinc-900">
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
            Dashboard setup required
          </h1>
          <p className="mt-3 text-sm text-zinc-700 dark:text-zinc-300">
            Add a personal access token to <code>GITHUB_TOKEN</code> in your local
            environment so the app can read repository activity.
          </p>
          <pre className="mt-4 overflow-x-auto rounded-lg bg-zinc-950 p-3 text-xs text-zinc-100">
            {dashboardResult.errorMessage}
          </pre>
        </div>
      </main>
    );
  }

  const data = dashboardResult.data;
  const maxDailyCommits =
    Math.max(...data.dailyCommitsLast14Days.map((point) => point.commits), 1) || 1;

  return (
    <main className="min-h-screen bg-zinc-100 px-6 py-8 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight">
                GitHub Team Progress
              </h1>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                Live snapshot from your account repositories, focused on recent
                delivery momentum.
              </p>
            </div>
            <ThemeToggle />
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <p className={kpiLabelClassName()}>Tracked repos</p>
            <p className="mt-2 text-3xl font-semibold">{data.totals.repos}</p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <p className={kpiLabelClassName()}>Commits (30d)</p>
            <p className="mt-2 text-3xl font-semibold">
              {data.totals.commitsLast30Days}
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <p className={kpiLabelClassName()}>Active repos (30d)</p>
            <p className="mt-2 text-3xl font-semibold">
              {data.totals.activeReposLast30Days}
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <p className={kpiLabelClassName()}>Avg commits / repo</p>
            <p className="mt-2 text-3xl font-semibold">
              {data.totals.avgCommitsPerRepo}
            </p>
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <article className="rounded-2xl border border-zinc-200 bg-white p-5 lg:col-span-2 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-lg font-semibold">Commit Trend (Last 14 Days)</h2>
            <div
              className="mt-4 grid items-end gap-2"
              style={{ gridTemplateColumns: "repeat(14, minmax(0, 1fr))" }}
            >
              {data.dailyCommitsLast14Days.map((point) => {
                const height = Math.max(
                  8,
                  Math.round((point.commits / maxDailyCommits) * 120)
                );
                return (
                  <div key={point.date} className="group flex flex-col items-center gap-2">
                    <div
                      className="w-full rounded bg-blue-500/85 transition group-hover:bg-blue-500"
                      style={{ height }}
                      title={`${formatDate(point.date)}: ${point.commits} commits`}
                    />
                    <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                      {new Date(point.date).getDate()}
                    </span>
                  </div>
                );
              })}
            </div>
          </article>
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <article className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-lg font-semibold">Top Repositories (30 Days)</h2>
            <ul className="mt-4 space-y-3">
              {data.repos.slice(0, 6).map((repo) => (
                <li
                  key={repo.fullName}
                  className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800"
                >
                  <div className="flex items-start justify-between gap-3">
                    <a
                      href={repo.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium hover:underline"
                    >
                      {repo.name}
                    </a>
                    <span className="text-sm text-zinc-600 dark:text-zinc-400">
                      {repo.commitsLast30Days} commits
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    Updated {formatDate(repo.lastPushAt)}
                  </p>
                </li>
              ))}
            </ul>
          </article>

          <article className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-lg font-semibold">Top Repositories This Week</h2>
            <ul className="mt-4 space-y-3">
              {[...data.repos]
                .sort((a, b) => b.commitsThisWeek - a.commitsThisWeek)
                .slice(0, 6)
                .map((repo) => (
                  <li
                    key={`${repo.fullName}-weekly`}
                    className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium hover:underline"
                      >
                        {repo.name}
                      </a>
                      <span className="text-sm text-zinc-600 dark:text-zinc-400">
                        {repo.commitsThisWeek} commits
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      Updated {formatDate(repo.lastPushAt)}
                    </p>
                  </li>
                ))}
            </ul>
          </article>
        </section>

        <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-lg font-semibold">Repository Health Snapshot</h2>
          <RepoTable repos={data.repos} />
        </section>
      </div>
    </main>
  );
}
