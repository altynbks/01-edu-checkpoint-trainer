import { Button } from "./affectui/button-clean";
import { FormEvent, useEffect, useState } from "react";
import { GitBranch, UserRound } from "lucide-react";
import type { Session } from "@supabase/auth-js";
import { auth } from "../account";
import { LeaderboardSettings } from "./Leaderboard";
import "./Account.css";

type Counts = { attempted: number; solved: number };
type Exam = Counts & { id: string; startedAt: number; level: number; status: "completed" | "expired" | "in-progress" };
type Profile = Counts & { bestLevel: number; history: Exam[]; topics: (Counts & { name: string })[] };

function percent({ attempted, solved }: Counts) {
  return attempted ? Math.round(100 * solved / attempted) : null;
}

export function SignIn({ onGuest }: { onGuest: () => void }) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(() => new URLSearchParams(window.location.search).has("error") ? "GitHub sign-in did not finish. Try again." : "");

  async function signIn(event?: FormEvent) {
    event?.preventDefault();
    if (!auth || busy) return;
    setBusy(true);
    setError("");
    try {
      if (!event) {
        const { error } = await auth.signInWithOAuth({
          provider: "github",
          options: { redirectTo: window.location.origin + "/" },
        });
        if (error) throw error;
      } else if (sent) {
        const { error } = await auth.verifyOtp({ email: email.trim(), token: code, type: "email" });
        if (error) throw error;
      } else {
        const { error } = await auth.signInWithOtp({ email: email.trim() });
        if (error) throw error;
        setSent(true);
      }
    } catch {
      setError(!event ? "Could not open GitHub. Try again." : sent
        ? "The code is invalid or expired. Check it or request a new code."
        : "Could not send a code. Check your email address and try again shortly.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="account-main sign-in-page">
      <div className="account-heading"><div><h1>Sign in</h1>
        <p>Save your exam history and track your Go progress across devices.</p></div></div>
      <section className="account-card sign-in" aria-labelledby="sign-in-title">
        <header className="account-card-header"><h2 id="sign-in-title">Account access</h2></header>
        {auth ? <>
          <Button className="trainer-action sign-in-provider" variant="secondary" type="button" disabled={busy} onClick={() => void signIn()}><GitBranch size={17} aria-hidden="true" /> Continue with GitHub</Button>
          <form aria-busy={busy} onSubmit={signIn}>
            <label htmlFor="account-email">Email</label>
            <input id="account-email" type="email" autoComplete="email" required maxLength={254}
              value={email} onChange={event => setEmail(event.target.value)} readOnly={sent} />
            {sent && <>
              <label htmlFor="account-code">One-time code</label>
              <input id="account-code" autoComplete="one-time-code" inputMode="numeric" required pattern="[0-9]{6,10}"
                maxLength={10} value={code} onChange={event => setCode(event.target.value)} />
              <p role="status">Check your inbox for the sign-in code.</p>
            </>}
            {error && <p className="account-error" role="alert">{error}</p>}
            <Button type="submit" className="trainer-action" disabled={busy}>
              {busy ? "Please wait…" : sent ? "Verify code" : "Send sign-in code"}
            </Button>
            {sent && <Button type="button" className="trainer-action" variant="secondary" disabled={busy}
              onClick={() => { setSent(false); setCode(""); setError(""); }}>Change email or request a new code</Button>}
          </form>
        </> : <p role="status">Account sign-in is unavailable in this installation.</p>}
        <Button className="trainer-action sign-in-guest" variant="ghost" type="button" onClick={onGuest}>Continue as guest</Button>
      </section>
    </main>
  );
}

export function Account({ session, onExam, onSignOut }: { session: Session; onExam: () => void; onSignOut: () => Promise<void> }) {
  const [profile, setProfile] = useState<Profile>();
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const token = session.access_token;

  useEffect(() => {
    const request = new AbortController();
    setError("");
    fetch("/api/profile", { headers: { Authorization: "Bearer " + token }, signal: request.signal })
      .then(async response => {
        if (!response.ok) throw new Error();
        const data: Profile = await response.json();
        if (!Array.isArray(data.history) || !Array.isArray(data.topics)) throw new Error();
        if (!request.signal.aborted) setProfile(data);
      })
      .catch(() => { if (!request.signal.aborted) setError("Could not load your profile."); });
    return () => request.abort();
  }, [token, retry]);

  const date = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
  const status = { completed: "Completed", expired: "Time expired", "in-progress": "In progress" };
  async function signOut() {
    setSigningOut(true);
    setSignOutError("");
    try { await onSignOut(); }
    catch { setSignOutError("Could not sign out. Try again."); }
    finally { setSigningOut(false); }
  }

  return (
    <main className="account-main">
      <div className="account-heading profile-heading">
        <div className="profile-identity"><span className="profile-mark" aria-hidden="true"><UserRound size={26} strokeWidth={1.6} /></span>
          <div><h1>Profile</h1><p>{session.user.email || "GitHub account"}</p></div>
        </div>
        <Button className="trainer-action" variant="secondary" type="button" disabled={signingOut} onClick={signOut}>
          {signingOut ? "Signing out…" : "Sign out"}
        </Button>
      </div>
      {signOutError && <p role="alert" className="account-error">{signOutError}</p>}
      {error && <div className="account-card"><p role="alert">{error}</p>
        <Button className="trainer-action" variant="secondary" type="button" onClick={() => setRetry(value => value + 1)}>Retry</Button></div>}
      {!profile && !error && <div className="account-metrics" aria-busy="true" role="status">
        <div className="account-card">Loading exam statistics…</div>
      </div>}
      {profile && <>
        <dl className="account-metrics">
          <div className="account-metric"><dt>Best level reached</dt><dd>{profile.bestLevel || "—"}<small> / 10</small></dd></div>
          <div className="account-metric"><dt>Tasks solved</dt><dd>{profile.solved}<small> / {profile.attempted} attempted</small></dd></div>
          <div className="account-metric"><dt>Success rate</dt><dd>{profile.attempted ? percent(profile) + "%" : "—"}</dd></div>
        </dl>
        <div className="account-grid">
          <section className="account-card account-detail-card">
            <header className="account-card-header"><h2>Exam history</h2></header>
            {profile.history.length ? <ul className="exam-history">
              {profile.history.map(exam => <li key={exam.id}>
                <div><strong>{date.format(exam.startedAt)}</strong><span>{status[exam.status]}</span></div>
                <div><strong>Level {exam.level}</strong><span>{exam.solved}/{exam.attempted} solved</span></div>
              </li>)}
            </ul> : <><p>No exams yet.</p><Button className="trainer-action" type="button" onClick={onExam}>Start an exam</Button></>}
          </section>
          <section className="account-card account-detail-card">
            <header className="account-card-header"><h2>Go topics</h2></header>
            {profile.topics.length ? <ul className="topic-stats">
              {profile.topics.map(topic => <li key={topic.name}>
                <div><strong>{topic.name}</strong><span>{topic.solved}/{topic.attempted}</span></div>
                <progress aria-label={topic.name + " tasks solved"} value={topic.solved} max={topic.attempted} />
              </li>)}
            </ul> : <p>Submit a task in an exam to see your topic statistics.</p>}
          </section>
        </div>
      </>}
      <LeaderboardSettings token={token} />
    </main>
  );
}
