import { useEffect, useState } from "react";
import type { Session } from "@supabase/auth-js";
import { CodeXml, ListChecks, Trophy, UserRound } from "lucide-react";
import { auth } from "./account";
import { Account, SignIn } from "./components/Account";
import Checkpoint from "./components/Checkpoint";
import Practice from "./components/Practice";
import { Leaderboard } from "./components/Leaderboard";
import { TrainerHeader } from "./components/TrainerHeader";
import type { PracticeTarget } from "./data/practiceHistory";
import "./App.css";

// --- ГЛОБАЛЬНЫЙ ФИКС ОШИБКИ RESIZEOBSERVER ---
if (typeof window !== "undefined" && window.ResizeObserver) {
  // 1. Подавление через классический обработчик ошибок
  const errorHandler = (e: ErrorEvent) => {
    if (
      e.message.includes("ResizeObserver loop completed with undelivered notifications") ||
      e.message.includes("ResizeObserver loop limit exceeded")
    ) {
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  };

  window.addEventListener("error", errorHandler);

  // 2. Хак для обхода ошибки внутри самого ResizeObserver (для Chrome/Edge)
  const debounce = (callback: any) => {
    let tid: any;
    return (...args: any) => {
      window.cancelAnimationFrame(tid);
      tid = window.requestAnimationFrame(() => callback(...args));
    };
  };

  const RS = window.ResizeObserver;
  window.ResizeObserver = class ResizeObserver extends RS {
    constructor(callback: any) {
      super(debounce(callback));
    }
  };
}

function App() {
  const [session, setSession] = useState<Session | null>();
  const [practiceTarget, setPracticeTarget] = useState<PracticeTarget>();
  const [screen, setScreen] = useState<"exam" | "account" | "signin" | "practice" | "leaderboard">(() => {
    const query = new URLSearchParams(window.location.search);
    return query.has("code") ? "account" : query.has("error") ? "signin" : "exam";
  });

  useEffect(() => {
    if (!auth) return;
    const { data } = auth.onAuthStateChange((event, next) => {
      setSession(next);
      if (event === "SIGNED_IN" && next) setScreen(current => current === "signin" ? "account" : current);
      if (event === "SIGNED_OUT") setScreen(current => current === "account" ? "exam" : current);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const isAccount = Boolean(session);
  const authReady = !auth || session !== undefined;
  const nav = <nav className="account-section-nav" aria-label="Checkpoint navigation">
    <button type="button" className="account-button" aria-current={screen === "exam" ? "page" : undefined}
      onClick={() => setScreen("exam")}><CodeXml aria-hidden="true" />{isAccount ? "Exam" : "Guest exam"}</button>
    <button type="button" className="account-button" aria-current={screen === "practice" ? "page" : undefined}
      onClick={() => { setPracticeTarget(undefined); setScreen("practice"); }}><ListChecks aria-hidden="true" />Practice</button>
    <button type="button" className="account-button" aria-current={screen === "leaderboard" ? "page" : undefined}
      onClick={() => setScreen("leaderboard")}><Trophy aria-hidden="true" />Leaderboard</button>
    <button type="button" className="account-button" aria-current={screen === "account" || screen === "signin" ? "page" : undefined}
      onClick={() => setScreen(isAccount ? "account" : "signin")}><UserRound aria-hidden="true" />{isAccount ? "My account" : "Sign in"}</button>
  </nav>;

  if (!authReady) {
    return <div className="account-shell"><main className="account-main"><p role="status">Loading checkpoint…</p></main></div>;
  }
  if (screen === "practice") {
    return <Practice key={JSON.stringify(practiceTarget) || "catalog"} navigation={nav} userId={session?.user.id}
      token={session?.access_token} target={practiceTarget} />;
  }
  if (screen === "leaderboard") {
    return <div className="account-shell">
      <TrainerHeader navigation={nav} />
      <Leaderboard signedIn={isAccount} onAccount={() => setScreen(isAccount ? "account" : "signin")} />
    </div>;
  }
  if (screen !== "exam") {
    return <div className="account-shell">
      <TrainerHeader navigation={nav} />
      {session ? <Account key={session.user.id} session={session} onExam={() => setScreen("exam")}
        onPractice={target => { setPracticeTarget(target); setScreen("practice"); }}
        onSignOut={async () => {
          const { error } = await auth!.signOut({ scope: "local" });
          if (error) throw error;
          setScreen("exam");
        }} /> : <SignIn onGuest={() => setScreen("exam")} />}
    </div>;
  }
  return <div className="app-container">
    <Checkpoint key={session?.user.id ?? "guest"} token={session?.access_token} navigation={nav} />
  </div>;
}

export default App;
