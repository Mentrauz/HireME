import { adapters, type BoardProvider } from "../ats";
import { isRecentPosting } from "./postingWindow";

/** Keep the provider's response shape so saved snapshots can still be parsed. */
export function recentAtsSnapshot(provider: BoardProvider, payload: unknown, slug: string, day: string): unknown {
  const adapter = adapters[provider];
  // Validate the board before writing anything, including empty boards.
  adapter.parse(payload, slug);
  if (Array.isArray(payload)) {
    return payload.filter((item) => adapter.parse([item], slug).some((job) => isRecentPosting(job.postedOn, day)));
  }
  const board = payload as { jobs: unknown[] };
  return {
    ...board,
    jobs: board.jobs.filter((item) => adapter.parse({ ...board, jobs: [item] }, slug)
      .some((job) => isRecentPosting(job.postedOn, day))),
  };
}
