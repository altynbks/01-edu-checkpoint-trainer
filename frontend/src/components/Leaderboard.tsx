import { Button } from "./affectui/button-clean";
import { FormEvent, useEffect, useState } from "react";
import { Trophy, ArrowUpRight } from "lucide-react";
import "./Leaderboard.css";

type Entry = { nickname: string; solved: number; rank: number };
const endpoint = "/api/leaderboard";

export function Leaderboard({ signedIn, onAccount }: { signedIn: boolean; onAccount: () => void }) {
  const [entries, setEntries] = useState<Entry[]>();
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    setError(false);
    fetch(endpoint, { signal: request.signal })
      .then(async response => {
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!Array.isArray(data.entries)) throw new Error();
        if (!request.signal.aborted) setEntries(data.entries);
      })
      .catch(() => { if (!request.signal.aborted) setError(true); });
    return () => request.abort();
  }, [retry]);

  return <main className="account-main leaderboard-main">
    <div className="account-heading leaderboard-heading">
      <div>
        <h1>Leaderboard</h1>
        <p>Ranked by tasks solved in your best exam. Ties share a place.</p>
      </div>
      <Button type="button" className="trainer-action" onClick={onAccount}>
        {signedIn ? "My participation" : "Sign in to join"}
      </Button>
    </div>
    {error ? <section className="account-card leaderboard-results">
      <p role="alert">Could not load the leaderboard.</p>
      <Button type="button" className="trainer-action" variant="secondary" onClick={() => setRetry(value => value + 1)}>Retry</Button>
    </section> : !entries ? <p role="status">Loading leaderboard…</p> :
      <section className="leaderboard-results" aria-label="Leaderboard results">
        {!entries.length ? <>
          <header className="leaderboard-empty">
            <div className="leaderboard-empty-copy">
              <Trophy size={24} aria-hidden="true" />
              <h2>No ranked results yet</h2>
              <p>Join with a public nickname and solve an exam task to appear here.</p>
            </div>
            <div className="empty-podium" aria-hidden="true">
              <span>02</span><span>01</span><span>03</span>
            </div>
          </header>
        </> : <>
          <h2 className="leaderboard-section-title">Leading results</h2>
          <ol className="leaderboard-podium" aria-label="Leading results">
            {entries.slice(0, 3).map((entry, index) => <li key={entry.nickname} data-leading={index === 0 || undefined}>
              <div className="podium-top"><span>Rank {String(entry.rank).padStart(2, "0")}</span>
                {index === 0 && <Trophy size={19} aria-hidden="true" />}</div>
              <strong>{entry.nickname}</strong>
              <div className="podium-score"><span>{entry.solved}<small> / 10</small></span><span>solved</span></div>
            </li>)}
          </ol>
          {entries.length > 3 && <table className="leaderboard-table">
          <caption>Top 50 exam results</caption>
          <thead><tr><th scope="col">Rank</th><th scope="col">Nickname</th><th scope="col">Solved</th></tr></thead>
          <tbody>{entries.slice(3).map(entry => <tr key={entry.nickname}>
            <td>{entry.rank}</td><th scope="row">{entry.nickname}</th>
            <td>{entry.solved}<span> / 10</span></td>
          </tr>)}</tbody>
          </table>}
        </>}
      </section>}
  </main>;
}

export function LeaderboardSettings({ token }: { token: string }) {
  const [nickname, setNickname] = useState<string | null>();
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    setError("");
    fetch(endpoint + "?settings", { headers: { Authorization: "Bearer " + token }, signal: request.signal })
      .then(async response => {
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (data.nickname !== null && typeof data.nickname !== "string") throw new Error();
        if (!request.signal.aborted) {
          setNickname(data.nickname);
          setDraft(data.nickname ?? "");
        }
      })
      .catch(() => { if (!request.signal.aborted) setError("Could not load participation settings."); });
    return () => request.abort();
  }, [token, retry]);

  async function update(method: "PUT" | "DELETE", event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (busy) return;
    setBusy(true);
    setNotice("");
    setError("");
    try {
      const response = await fetch(endpoint, {
        method,
        headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
        ...(method === "PUT" && { body: JSON.stringify({ nickname: draft.trim() }) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.status);
      setNickname(data.nickname);
      setDraft(data.nickname ?? "");
      setNotice(method === "PUT" ? "Your public nickname is saved." : "You have left the leaderboard.");
    } catch (failure) {
      setError(failure instanceof Error && failure.message && !(failure instanceof SyntaxError || failure instanceof TypeError)
        ? failure.message : "Could not update participation. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="account-card leaderboard-settings" aria-labelledby="participation-title">
    <header className="account-card-header">
      <h2 id="participation-title"><ArrowUpRight size={17} aria-hidden="true" /> Leaderboard participation</h2>
      <p>Your nickname and best exam score will be public. You can leave at any time.</p>
    </header>
    {nickname === undefined ? (error ?
      <Button type="button" className="trainer-action" variant="secondary" onClick={() => setRetry(value => value + 1)}>Retry settings</Button> :
      <p role="status">Loading participation settings…</p>) :
      <form onSubmit={event => void update("PUT", event)} aria-busy={busy}>
        <label htmlFor="leaderboard-nickname">Public nickname</label>
        <small id="leaderboard-nickname-help">3–20 letters, numbers, hyphens or underscores.</small>
        <div className="leaderboard-form-actions">
          <input id="leaderboard-nickname" autoComplete="off" aria-describedby="leaderboard-nickname-help"
            required maxLength={40} value={draft} disabled={busy} onChange={event => setDraft(event.target.value)} />
          <Button type="submit" className="trainer-action" disabled={busy || draft.trim() === nickname}>
            {nickname ? "Save nickname" : "Join leaderboard"}
          </Button>
          {nickname && <Button type="button" className="trainer-action" variant="secondary" disabled={busy}
            onClick={() => void update("DELETE")}>Leave leaderboard</Button>}
        </div>
      </form>}
    {error && <p role="alert" className="account-error">{error}</p>}
    {notice && <p role="status">{notice}</p>}
  </section>;
}
