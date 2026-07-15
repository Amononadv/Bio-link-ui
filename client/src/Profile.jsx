import { useEffect, useState } from "react";
import { getSocialIcon } from "./icons.js";

export default function Profile({ slug }) {
  const [profile, setProfile] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | notfound | error

  useEffect(() => {
    fetch(`/api/pages/${slug}`)
      .then((r) => {
        if (r.status === 404) {
          setStatus("notfound");
          return null;
        }
        if (!r.ok) throw new Error("bad response");
        return r.json();
      })
      .then((data) => {
        if (data) {
          setProfile(data);
          setStatus("ready");
        }
      })
      .catch(() => setStatus("error"));
  }, [slug]);

  if (status === "loading") {
    return (
      <div className="page-state">
        <div className="spinner" />
      </div>
    );
  }
  if (status === "notfound") {
    return <div className="page-state">This page doesn't exist yet.</div>;
  }
  if (status === "error") {
    return <div className="page-state">Couldn't load this page. Try refreshing.</div>;
  }

  const t = profile.theme || {};
  const style = {
    "--bg": t.bg,
    "--surface": t.surface,
    "--text": t.text,
    "--muted": t.muted,
    "--accent": t.accent,
    "--accent2": t.accent2,
  };

  return (
    <div className="page" style={style}>
      <div className="contour-bg" aria-hidden="true">
        <svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
          <path className="contour" d="M-20,120 C 80,60 160,180 260,110 S 440,40 460,140" />
          <path className="contour" d="M-20,220 C 90,170 150,290 250,220 S 430,150 460,250" />
          <path className="contour" d="M-20,320 C 100,270 140,390 240,320 S 420,260 460,350" />
        </svg>
      </div>

      <main className="card">
        <img className="avatar" src={profile.avatar} alt={profile.name} />
        <h1 className="name">{profile.name}</h1>
        {profile.tagline && <p className="tagline">{profile.tagline}</p>}
        {profile.bio && <p className="bio">{profile.bio}</p>}

        {profile.socials?.length > 0 && (
          <div className="socials">
            {profile.socials.map((s, i) => {
              const Icon = getSocialIcon(s.platform);
              return (
                <a
                  key={i}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.platform}
                  className="social-icon"
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <Icon size={20} strokeWidth={1.75} />
                </a>
              );
            })}
          </div>
        )}

        <nav className="links">
          {profile.links?.map((link, i) => (
            <a
              key={i}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="link-button"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <footer className="footer">made with a bio-link page</footer>
      </main>
    </div>
  );
}
