import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AccountSettings } from "./AccountSettings";

const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; });

test("requires explicit confirmation before deleting the signed-in account", async () => {
  globalThis.fetch = jest.fn().mockImplementation(async (_url, options) => ({
    ok: true, json: async () => options?.method === "DELETE" ? { deleted: true } : { avatar: null },
  }));
  const onDeleted = jest.fn();
  render(<AccountSettings token="fixture" onDeleted={onDeleted} />);
  await waitFor(() => expect(screen.getByRole("button", { name: "Change photo" })).toBeEnabled());
  fireEvent.click(screen.getByRole("button", { name: "Delete account" }));
  const confirm = screen.getByLabelText("Type DELETE to confirm");
  expect(screen.getByRole("button", { name: "Confirm deletion" })).toBeDisabled();
  fireEvent.change(confirm, { target: { value: "DELETE" } });
  fireEvent.click(screen.getByRole("button", { name: "Confirm deletion" }));
  await waitFor(() => expect(onDeleted).toHaveBeenCalledTimes(1));
  expect(globalThis.fetch).toHaveBeenCalledWith("/api/account-settings", expect.objectContaining({
    method: "DELETE", headers: expect.objectContaining({ Authorization: "Bearer fixture" }),
  }));
});

test("keeps the account when deletion fails", async () => {
  globalThis.fetch = jest.fn().mockImplementation(async (_url, options) => ({
    ok: options?.method !== "DELETE", json: async () => ({ avatar: null }),
  }));
  const onDeleted = jest.fn();
  render(<AccountSettings token="fixture" onDeleted={onDeleted} />);
  fireEvent.click(screen.getByRole("button", { name: "Delete account" }));
  fireEvent.change(screen.getByLabelText("Type DELETE to confirm"), { target: { value: "DELETE" } });
  fireEvent.click(screen.getByRole("button", { name: "Confirm deletion" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not confirm");
  expect(onDeleted).not.toHaveBeenCalled();
});
