import Link from "next/link";
import { listRuns, PAGE_SIZE, type Run } from "@/lib/api";
import { ErrorBox } from "./error-box";

function StatusBadge({ run }: { run: Run }) {
  if (run.status === "ok" && !run.redacted) return <span className="badge">ok</span>;
  return (
    <span className="badge warn">
      {run.status !== "ok" ? run.status : "redacted"}
    </span>
  );
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: raw } = await searchParams;
  const parsed = Number(raw ?? "1");
  const page = Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
  let fetched: Run[];
  try {
    fetched = await listRuns(page);
  } catch (e) {
    return <ErrorBox error={e} />;
  }
  const runs = fetched.slice(0, PAGE_SIZE);
  const hasNext = fetched.length > PAGE_SIZE;
  if (runs.length === 0 && page > 1) {
    return <p className="muted">No runs on this page. <Link href="/">Back to the first page</Link>.</p>;
  }
  if (runs.length === 0) {
    return <p className="muted">No runs yet. Record one with <code>agentgit record</code>.</p>;
  }
  return (
    <>
      <h1>Runs</h1>
      <table>
        <thead>
          <tr><th>Run</th><th>Steps</th><th>Status</th><th>Agent</th><th>Parent</th></tr>
        </thead>
        <tbody>
          {runs.map((r) => (
            <tr key={r.id}>
              <td><Link href={`/runs/${r.id}`} className="mono">{r.id.slice(0, 12)}</Link></td>
              <td>{r.step_count}</td>
              <td><StatusBadge run={r} /></td>
              <td>{r.metadata.agent ?? <span className="muted">-</span>}</td>
              <td>
                {r.parents[0] ? (
                  <Link href={`/diff?a=${r.parents[0]}&b=${r.id}`}>diff vs parent</Link>
                ) : (
                  <span className="muted">-</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="pager">
        {page > 1 && <Link href={`/?page=${page - 1}`}>Newer</Link>}
        <span className="muted">Page {page}</span>
        {hasNext && <Link href={`/?page=${page + 1}`}>Older</Link>}
      </p>
    </>
  );
}
