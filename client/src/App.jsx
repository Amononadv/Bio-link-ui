import Profile from "./Profile.jsx";
import AdminPanel from "./AdminPanel.jsx";
import CreatePage from "./CreatePage.jsx";

// No router library — just enough path parsing for three shapes:
//   /                -> your tool for creating a new client page
//   /:slug           -> that client's public bio-link page
//   /:slug/admin     -> that client's editor
export default function App() {
  const parts = window.location.pathname.split("/").filter(Boolean);

  if (parts.length === 0) {
    return <CreatePage />;
  }
  if (parts.length === 2 && parts[1] === "admin") {
    return <AdminPanel slug={parts[0]} />;
  }
  if (parts.length === 1) {
    return <Profile slug={parts[0]} />;
  }
  return <div className="page-state">Page not found.</div>;
}
