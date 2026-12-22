import { Button } from "./affectui/button-clean";
import { FormEvent, useEffect, useState } from "react";
import { KeyRound, Mail } from "lucide-react";
import type { Session } from "@supabase/auth-js";
import { auth } from "../account";
import { LeaderboardSettings } from "./Leaderboard";
import { AccountSettings } from "./AccountSettings";
import "./Account.css";

type Counts = { attempted: number; solved: number };
type Exam = Counts & { id: string; startedAt: number; level: number; status: "completed" | "expired" | "in-progress" };
type Profile = Counts & { bestLevel: number; history: Exam[]; topics: (Counts & { name: string })[] };

function percent({ attempted, solved }: Counts) {
  return attempted ? Math.round(100 * solved / attempted) : null;
}

function GitHubMark() {
  return <svg viewBox="0 0 16 16" width="20" height="20" fill="currentColor" aria-hidden="true">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.65 7.65 0 0 1 2 .27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
  </svg>;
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
        <h2 id="sign-in-title" className="sign-in-title">Account access</h2>
        {auth ? <>
          <Button className="trainer-action sign-in-provider" variant="secondary" type="button" disabled={busy} icon={<GitHubMark />} onClick={() => void signIn()}>Continue with GitHub</Button>
          <div className="sign-in-divider"><span>or continue with email</span></div>
          <form aria-busy={busy} onSubmit={signIn}>
            <label htmlFor="account-email">Email</label>
            <div className="sign-in-input"><Mail size={18} aria-hidden="true" />
              <input id="account-email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={254}
                value={email} onChange={event => setEmail(event.target.value)} readOnly={sent} /></div>
            {sent && <>
              <label htmlFor="account-code">One-time code</label>
              <div className="sign-in-input"><KeyRound size={18} aria-hidden="true" />
                <input id="account-code" autoComplete="one-time-code" inputMode="numeric" required pattern="[0-9]{6,10}"
                  maxLength={10} value={code} onChange={event => setCode(event.target.value)} /></div>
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

export function Account({ session, onSignOut, onDeleted }: {
  session: Session; onSignOut: () => Promise<void>; onDeleted: () => void;
}) {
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

  function accountDeleted() {
    try {
      const examPrefixes = (profile?.history ?? []).map(exam => "checkpoint.draft." + exam.id + ".");
      const historyKey = "checkpoint.practice.history." + session.user.id;
      const draftPrefix = "checkpoint.practice.draft." + historyKey + ".";
      for (const key of Object.keys(localStorage)) {
        if (key === historyKey || key.startsWith(draftPrefix) || examPrefixes.some(prefix => key.startsWith(prefix))) {
          localStorage.removeItem(key);
        }
      }
    } catch { /* Local storage may be unavailable. */ }
    onDeleted();
  }

  return (
    <main className="account-main">
      <div className="account-heading profile-heading">
        <div><h1>Profile</h1><p>{session.user.email || "GitHub account"}</p></div>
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
        <details className="account-card basic-history">
          <summary>Exam history</summary>
            {profile.history.length ? <ul className="exam-history">
              {profile.history.map(exam => <li key={exam.id}>
                <div><strong>{date.format(exam.startedAt)}</strong><span>{status[exam.status]}</span></div>
                <div><strong>Level {exam.level}</strong><span>{exam.solved}/{exam.attempted} solved</span></div>
              </li>)}
            </ul> : <p>No exams yet.</p>}
        </details>
      </>}
      <AccountSettings token={token} onDeleted={accountDeleted} />
      <details className="basic-leaderboard"><summary>Leaderboard settings</summary><LeaderboardSettings token={token} /></details>
    </main>
  );
}
