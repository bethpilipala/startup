import Navigation from "./Navigation.jsx";
import strings from "../../strings/en.js";

export default function Header({ user, onLogout }) {
  return (
    <header>
      <div className="site-brand">
        <img className="site-logo" src="/images/the_partial_pantry_logo_white.svg" alt="" />
        <h1>{strings.common.siteName}</h1>
      </div>
      <div className="header-info">
        <p className="developer-name">By Beth Pilipala</p>
        <a 
          href="https://github.com/bethpilipala/startup" 
          target="_blank" 
          rel="noopener noreferrer"
          className="github-link"
          title="View source code on GitHub"
        >
          GitHub Repository
        </a>
      </div>
      <Navigation user={user} onLogout={onLogout} />
      <hr />
    </header>
  );
}