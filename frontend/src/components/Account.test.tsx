import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { Session } from "@supabase/auth-js";
import { Account, SignIn } from "./Account";
import { auth } from "../account";

jest.mock("../account", () => ({
  auth: { signInWithOAuth: jest.fn(), signInWithOtp: jest.fn(), verifyOtp: jest.fn() },
}));

const originalFetch = globalThis.fetch;
afterEach(() => {
  jest.clearAllMocks();
  globalThis.fetch = originalFetch;
});

test("offers guest access, GitHub and email verification", async () => {
  const guest = jest.fn();
  (auth!.signInWithOAuth as jest.Mock).mockResolvedValue({ error: null });
  (auth!.signInWithOtp as jest.Mock).mockResolvedValue({ error: null });
  (auth!.verifyOtp as jest.Mock).mockResolvedValue({ error: null });
  render(<SignIn onGuest={guest} />);

  fireEvent.click(screen.getByRole("button", { name: "Continue as guest" }));
  expect(guest).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole("button", { name: "Continue with GitHub" }));
  await waitFor(() => expect(auth!.signInWithOAuth).toHaveBeenCalledWith({
    provider: "github", options: { redirectTo: window.location.origin + "/" },
  }));
  await waitFor(() => expect(screen.getByRole("button", { name: "Send sign-in code" })).toBeEnabled());

  fireEvent.change(screen.getByLabelText("Email"), { target: { value: "student@example.com" } });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Send sign-in code" }));
  });
  const code = screen.getByLabelText("One-time code");
  expect(auth!.signInWithOtp).toHaveBeenCalledWith({ email: "student@example.com" });
  fireEvent.change(code, { target: { value: "123456" } });
  fireEvent.click(screen.getByRole("button", { name: "Verify code" }));
  await waitFor(() => expect(auth!.verifyOtp).toHaveBeenCalledWith({
    email: "student@example.com", token: "123456", type: "email",
  }));
});

test("renders progress from the authenticated profile and supports sign-out", async () => {
  globalThis.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      attempted: 4, solved: 3, bestLevel: 4,
      topics: [{ name: "Strings and runes", attempted: 2, solved: 1 }],
      history: [{ id: "a", startedAt: 1000, status: "expired", level: 4, attempted: 4, solved: 3 }],
    }),
  });
  const session = { access_token: "fixture", user: { email: "student@example.com" } } as Session;
  const logout = jest.fn().mockResolvedValue(undefined);
  render(<Account session={session} onExam={jest.fn()} onPractice={jest.fn()} onSignOut={logout} />);
  expect(await screen.findByText("75%")).toBeInTheDocument();
  expect(screen.getByText("Time expired", { selector: "small" })).toBeInTheDocument();
  expect(screen.getByRole("progressbar", { name: "Strings and runes tasks solved" })).toHaveValue(1);
  expect(globalThis.fetch).toHaveBeenCalledWith("/api/profile", expect.objectContaining({
    headers: { Authorization: "Bearer fixture" },
  }));
  fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
  await waitFor(() => expect(logout).toHaveBeenCalledTimes(1));
});
