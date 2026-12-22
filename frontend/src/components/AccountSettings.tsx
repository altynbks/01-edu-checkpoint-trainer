import { useEffect, useRef, useState } from "react";
import { UserRound } from "lucide-react";
import { Button } from "./affectui/button-clean";

const endpoint = "/api/account-settings";

async function preparePhoto(file: File): Promise<string> {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
    throw new Error("Choose a PNG, JPEG or WebP image up to 5 MB.");
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const size = Math.min(image.naturalWidth, image.naturalHeight);
    if (!size) throw new Error("Could not read this image.");
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not prepare this image.");
    context.drawImage(image, (image.naturalWidth - size) / 2, (image.naturalHeight - size) / 2,
      size, size, 0, 0, 256, 256);
    return canvas.toDataURL("image/png");
  } finally { URL.revokeObjectURL(url); }
}

export function AccountSettings({ token, onDeleted }: { token: string; onDeleted: () => void }) {
  const [avatar, setAvatar] = useState<string | null>();
  const [preview, setPreview] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [retry, setRetry] = useState(0);
  const fileInput = useRef<HTMLInputElement>(null);
  const confirmationInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const request = new AbortController();
    setError("");
    fetch(endpoint, { headers: { Authorization: "Bearer " + token }, signal: request.signal })
      .then(async response => {
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (data.avatar !== null && typeof data.avatar !== "string") throw new Error();
        if (!request.signal.aborted) setAvatar(data.avatar);
      }).catch(() => { if (!request.signal.aborted) setError("Could not load your account settings."); });
    return () => request.abort();
  }, [token, retry]);

  useEffect(() => { if (confirming) confirmationInput.current?.focus(); }, [confirming]);

  async function selectPhoto(file?: File) {
    if (!file) return;
    setError(""); setNotice("");
    try { setPreview(await preparePhoto(file)); }
    catch (failure) { setError(failure instanceof Error ? failure.message : "Could not read this image."); }
    if (fileInput.current) fileInput.current.value = "";
  }

  async function savePhoto(value: string | null) {
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch(endpoint, {
        method: "PUT", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
        body: JSON.stringify({ avatar: value }),
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      setAvatar(data.avatar); setPreview(undefined);
      setNotice(value ? "Profile photo saved." : "Profile photo removed.");
    } catch { setError("Could not save your profile photo. Try again."); }
    finally { setBusy(false); }
  }

  async function deleteAccount() {
    if (confirmation !== "DELETE" || busy) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch(endpoint, {
        method: "DELETE", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: confirmation }),
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (!data.deleted) throw new Error();
      onDeleted();
    } catch { setError("Could not confirm account deletion. Check your sign-in status and try again."); }
    finally { setBusy(false); }
  }

  return <>
    <section className="account-card basic-settings" aria-labelledby="photo-title">
      <div className="settings-avatar" aria-hidden="true">
        {preview || avatar ? <img src={preview || avatar || ""} alt="" /> : <UserRound size={30} strokeWidth={1.6} />}
      </div>
      <div className="photo-controls">
        <h2 id="photo-title">Profile photo</h2>
        <p>PNG, JPEG or WebP, up to 5 MB.</p>
        <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" hidden
          onChange={event => void selectPhoto(event.target.files?.[0])} />
        <div className="settings-actions">
          <Button className="trainer-action" type="button" variant="secondary" disabled={busy || avatar === undefined}
            onClick={() => fileInput.current?.click()}>Change photo</Button>
          {preview && <>
            <Button className="trainer-action" type="button" disabled={busy} onClick={() => void savePhoto(preview)}>Save photo</Button>
            <Button className="trainer-action" type="button" variant="ghost" disabled={busy} onClick={() => setPreview(undefined)}>Cancel</Button>
          </>}
          {!preview && avatar && <Button className="trainer-action" type="button" variant="ghost" disabled={busy}
            onClick={() => void savePhoto(null)}>Remove photo</Button>}
        </div>
      </div>
    </section>
    {avatar === undefined && error && <Button className="trainer-action" type="button" variant="secondary"
      onClick={() => setRetry(n => n + 1)}>Retry settings</Button>}
    <section className="account-card delete-settings" aria-labelledby="delete-title">
      <h2 id="delete-title">Delete account</h2>
      <p>Permanently remove your account, exam history and leaderboard participation.</p>
      {confirming ? <form onSubmit={event => { event.preventDefault(); void deleteAccount(); }}>
        <label htmlFor="delete-confirm">Type DELETE to confirm</label>
        <input ref={confirmationInput} id="delete-confirm" value={confirmation} autoComplete="off" disabled={busy}
          onChange={event => setConfirmation(event.target.value)} />
        <div className="settings-actions">
          <Button className="trainer-action delete-button" type="submit" disabled={busy || confirmation !== "DELETE"}>
            {busy ? "Deleting…" : "Confirm deletion"}
          </Button>
          <Button className="trainer-action" type="button" variant="secondary" disabled={busy}
            onClick={() => { setConfirming(false); setConfirmation(""); setError(""); }}>Cancel</Button>
        </div>
      </form> : <Button className="trainer-action delete-button" type="button" variant="secondary"
        onClick={() => { setConfirming(true); setError(""); }}>Delete account</Button>}
    </section>
    {error && <p role="alert" className="account-error">{error}</p>}
    {notice && <p role="status">{notice}</p>}
  </>;
}
