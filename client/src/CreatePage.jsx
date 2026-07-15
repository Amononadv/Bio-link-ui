import { useState } from "react";
import { Sparkles } from "lucide-react";

export default function CreatePage() {
  const [masterKey, setMasterKey] = useState("");
  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");
  const [adminKey, setAdminKey] = useState("");
  const [result, setResult] = useState(null); // { ok, error, slug }
  const [busy, setBusy] = useState(false);

  const create = async (e) => {
    e.preventDefault();
    setBusy(true);
    setResult(null);
    try {
      const res = await fetch("/api/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-master-key": masterKey },
        body: JSON.stringify({ slug, name, adminKey }),
      });
      const data = await res.json();
      setResult(res.ok ? { ok: true, slug: data.slug } : { ok: false, error: data.error });
    } catch {
      setResult({ ok: false, error: "Network error" });
    }
    setBusy(false);
  };

  return (
    <div className="create-page">
      <div className="create-card">
        <div className="create-icon">
          <Sparkles size={22} strokeWidth={1.75} />
        </div>
        <h1>New client page</h1>
        <p className="create-hint">
          This is your tool, not something to share with clients. Spin up a
          new page, then hand them their own <code>/slug/admin</code> link.
        </p>

        <form onSubmit={create}>
          <label>
            Your master key
            <input type="password" value={masterKey} onChange={(e) => setMasterKey(e.target.value)} required />
          </label>
          <label>
            Page link (slug)
            <input
              value={slug}
              onChange={(e) => setSlug(e.target.value.trim().toLowerCase())}
              placeholder="e.g. maya"
              required
            />
          </label>
          <label>
            Client name
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Maya Rios" required />
          </label>
          <label>
            Their admin password (you choose it, tell them after)
            <input value={adminKey} onChange={(e) => setAdminKey(e.target.value)} required />
          </label>

          <button type="submit" disabled={busy}>
            {busy ? "Creating…" : "Create page"}
          </button>
        </form>

        {result?.ok && (
          <div className="create-result ok">
            Created! Public page: <a href={`/${result.slug}`}>/{result.slug}</a>
            <br />
            Editor: <a href={`/${result.slug}/admin`}>/{result.slug}/admin</a>
          </div>
        )}
        {result?.error && <div className="create-result error">{result.error}</div>}
      </div>
    </div>
  );
}
