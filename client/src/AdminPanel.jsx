import { useEffect, useState } from "react";
import { Copy, Check } from "lucide-react";

const EMPTY_LINK = { label: "", url: "" };
const EMPTY_SOCIAL = { platform: "instagram", url: "" };

export default function AdminPanel({ slug }) {
  const [profile, setProfile] = useState(null);
  const [adminKey, setAdminKey] = useState("");
  const [status, setStatus] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch(`/api/pages/${slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(setProfile);
  }, [slug]);

  if (profile === null) return <div className="page-state">Loading…</div>;

  const update = (field, value) => setProfile({ ...profile, [field]: value });
  const updateTheme = (field, value) => update("theme", { ...profile.theme, [field]: value });

  const updateLink = (i, field, value) => {
    const links = [...profile.links];
    links[i] = { ...links[i], [field]: value };
    update("links", links);
  };

  const updateSocial = (i, field, value) => {
    const socials = [...profile.socials];
    socials[i] = { ...socials[i], [field]: value };
    update("socials", socials);
  };

  const save = async () => {
    setStatus("Saving…");
    try {
      const res = await fetch(`/api/pages/${slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "x-admin-key": adminKey },
        body: JSON.stringify(profile),
      });
      const data = await res.json();
      setStatus(res.ok ? "Saved ✓" : data.error || "Save failed");
    } catch {
      setStatus("Save failed — check your connection");
    }
  };

  const publicUrl = `${window.location.origin}/${slug}`;
  const copyLink = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="admin">
      <h1>Edit {profile.name || "your page"}</h1>

      <div className="link-row">
        <span className="public-url">{publicUrl}</span>
        <button className="copy-btn" onClick={copyLink} type="button">
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>

      <section className="admin-section">
        <label>
          Admin key
          <input
            type="password"
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
            placeholder="required to save"
          />
        </label>
      </section>

      <section className="admin-section">
        <h2>Basics</h2>
        <label>
          Name
          <input value={profile.name} onChange={(e) => update("name", e.target.value)} />
        </label>
        <label>
          Tagline
          <input value={profile.tagline || ""} onChange={(e) => update("tagline", e.target.value)} />
        </label>
        <label>
          Bio
          <textarea value={profile.bio || ""} onChange={(e) => update("bio", e.target.value)} />
        </label>
        <label>
          Avatar URL
          <input value={profile.avatar || ""} onChange={(e) => update("avatar", e.target.value)} />
        </label>
      </section>

      <section className="admin-section">
        <h2>Theme</h2>
        <div className="theme-grid">
          {["bg", "surface", "text", "muted", "accent", "accent2"].map((key) => (
            <label key={key} className="color-field">
              {key}
              <div className="color-input">
                <input
                  type="color"
                  value={profile.theme?.[key] || "#000000"}
                  onChange={(e) => updateTheme(key, e.target.value)}
                />
                <input
                  className="color-hex"
                  value={profile.theme?.[key] || ""}
                  onChange={(e) => updateTheme(key, e.target.value)}
                />
              </div>
            </label>
          ))}
        </div>
      </section>

      <section className="admin-section">
        <h2>Socials</h2>
        {profile.socials.map((s, i) => (
          <div className="row" key={i}>
            <select value={s.platform} onChange={(e) => updateSocial(i, "platform", e.target.value)}>
              <option value="instagram">Instagram</option>
              <option value="tiktok">TikTok</option>
              <option value="youtube">YouTube</option>
              <option value="twitter">Twitter / X</option>
              <option value="facebook">Facebook</option>
              <option value="telegram">Telegram</option>
              <option value="mail">Email</option>
              <option value="website">Website</option>
            </select>
            <input value={s.url} onChange={(e) => updateSocial(i, "url", e.target.value)} placeholder="https://…" />
            <button
              className="remove"
              type="button"
              onClick={() => update("socials", profile.socials.filter((_, idx) => idx !== i))}
            >
              Remove
            </button>
          </div>
        ))}
        <button className="add" type="button" onClick={() => update("socials", [...profile.socials, { ...EMPTY_SOCIAL }])}>
          + Add social
        </button>
      </section>

      <section className="admin-section">
        <h2>Links</h2>
        {profile.links.map((link, i) => (
          <div className="row" key={i}>
            <input value={link.label} onChange={(e) => updateLink(i, "label", e.target.value)} placeholder="Link text" />
            <input value={link.url} onChange={(e) => updateLink(i, "url", e.target.value)} placeholder="https://…" />
            <button
              className="remove"
              type="button"
              onClick={() => update("links", profile.links.filter((_, idx) => idx !== i))}
            >
              Remove
            </button>
          </div>
        ))}
        <button className="add" type="button" onClick={() => update("links", [...profile.links, { ...EMPTY_LINK }])}>
          + Add link
        </button>
      </section>

      <div className="save-row">
        <button className="save" onClick={save} type="button">Save changes</button>
        <span className="status">{status}</span>
      </div>

      <a className="back-link" href={`/${slug}`}>← View public page</a>
    </div>
  );
}
