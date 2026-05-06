"use client";

import { useState } from "react";
import type { RepoProgress } from "@/lib/github";

type RepoTableProps = {
  repos: RepoProgress[];
};

function formatDate(input: string): string {
  return new Date(input).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export function RepoTable({ repos }: RepoTableProps) {
  const [selectedRepo, setSelectedRepo] = useState<RepoProgress | null>(null);

  return (
    <>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[900px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 dark:border-zinc-800">
              <th className="py-2 pr-3 font-medium">Repository</th>
              <th className="py-2 pr-3 font-medium">Commits (week)</th>
              <th className="py-2 pr-3 font-medium">Commits (30d)</th>
              <th className="py-2 pr-3 font-medium">Total commits</th>
              <th className="py-2 pr-3 font-medium">Open issues</th>
              <th className="py-2 pr-3 font-medium">Stars</th>
              <th className="py-2 pr-3 font-medium">Visibility</th>
              <th className="py-2 pr-3 font-medium">Last push</th>
              <th className="py-2 font-medium">View</th>
            </tr>
          </thead>
          <tbody>
            {repos.slice(0, 20).map((repo) => (
              <tr
                key={repo.fullName}
                className="border-b border-zinc-100 dark:border-zinc-900"
              >
                <td className="py-2 pr-3">
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:underline"
                  >
                    {repo.fullName}
                  </a>
                </td>
                <td className="py-2 pr-3">{repo.commitsThisWeek}</td>
                <td className="py-2 pr-3">{repo.commitsLast30Days}</td>
                <td className="py-2 pr-3">{repo.totalCommits}</td>
                <td className="py-2 pr-3">{repo.openIssues}</td>
                <td className="py-2 pr-3">{repo.stars}</td>
                <td className="py-2 pr-3">{repo.isPrivate ? "Private" : "Public"}</td>
                <td className="py-2 pr-3">{formatDate(repo.lastPushAt)}</td>
                <td className="py-2">
                  <button
                    type="button"
                    onClick={() => setSelectedRepo(repo)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
                    aria-label={`View ${repo.fullName}`}
                    title="View repository details"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-4 w-4"
                    >
                      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedRepo ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-xl rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-700 dark:bg-zinc-900">
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-xl font-semibold">{selectedRepo.fullName}</h3>
              <button
                type="button"
                onClick={() => setSelectedRepo(null)}
                className="rounded-md border border-zinc-300 px-2 py-1 text-xs hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
              >
                Close
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <InfoRow label="Visibility" value={selectedRepo.isPrivate ? "Private" : "Public"} />
              <InfoRow label="Stars" value={String(selectedRepo.stars)} />
              <InfoRow label="Open issues" value={String(selectedRepo.openIssues)} />
              <InfoRow label="Commits this week" value={String(selectedRepo.commitsThisWeek)} />
              <InfoRow label="Commits (30d)" value={String(selectedRepo.commitsLast30Days)} />
              <InfoRow label="Total commits" value={String(selectedRepo.totalCommits)} />
              <InfoRow label="Last push" value={formatDate(selectedRepo.lastPushAt)} />
            </div>

            <a
              href={selectedRepo.url}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex rounded-md border border-zinc-300 px-3 py-2 text-sm hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              Open on GitHub
            </a>
          </div>
        </div>
      ) : null}
    </>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-700">
      <p className="text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        {label}
      </p>
      <p className="mt-1 font-medium">{value}</p>
    </div>
  );
}
