
import { useState, useEffect } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import "./Navbar.css";
import useTheme from "../utils/useTheme.js";
import { IconHeart, IconSiren } from "./Icons.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const PUBLIC_LINKS = [
  { path: "/", label: "Home", icon: "home" },
  { path: "/about", label: "About", icon: "info" },
  { path: "/contact", label: "Contact", icon: "mail" },
];

const PUBLIC_RESOURCES = [
  { path: "/emergency/bed", label: "Find Hospital Beds", icon: "bed" },
  { path: "/emergency/blood", label: "Find Blood", icon: "droplet" },
  { path: "/emergency/ambulance", label: "Find Ambulance", icon: "truck" },
];

const PUBLIC_TRACKING = [
 { path: "/emergency/history", label: "Track Emergency", icon: "map" },
  { path: "/emergency/history", label: "Emergency History", icon: "clock" },
];

const PROVIDER_DASHBOARDS = {
  hospital: { path: "/hospital", label: "Hospital Dashboard" },
  blood_bank: { path: "/bloodbank", label: "Blood Bank Dashboard" },
  ambulance_service: { path: "/ambulance", label: "Ambulance Dashboard" },
};

const PROVIDER_RESOURCES = {
  hospital: [
    { path: "/hospital/beds", label: "Bed Inventory", icon: "bed" },
  ],
  blood_bank: [
    { path: "/bloodbank/inventory", label: "Blood Inventory", icon: "droplet" },
  ],
};

const PROVIDER_EMERGENCY = {
  hospital: [
    { path: "/hospital/requests", label: "Emergency Requests", icon: "clipboard" },
  ],
  blood_bank: [
    { path: "/bloodbank/requests", label: "Blood Requests", icon: "droplet" },
    { path: "/bloodbank/donor-recall", label: "Donor Recall", icon: "users" },
  ],
};

const PROVIDER_OPERATIONS = {
  ambulance_service: [
    { path: "/ambulance/fleet", label: "Fleet Management", icon: "truck" },
    { path: "/ambulance/dispatch", label: "Dispatch", icon: "radio" },
    { path: "/ambulance/active-trip", label: "Active Trips", icon: "map" },
    { path: "/ambulance/history", label: "Trip History", icon: "clock" },
  ],
};

function NavGlyph({ name }) {
  const common = {
    width: 19,
    height: 19,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  const paths = {
    home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9" /><path d="M9 20v-7h6v7" /></>,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><path d="M12 8h.01" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
    dashboard: <><rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="13" y="3" width="8" height="5" rx="1.5" /><rect x="13" y="10" width="8" height="11" rx="1.5" /><rect x="3" y="13" width="8" height="8" rx="1.5" /></>,
    bed: <><path d="M3 18V6" /><path d="M3 14h18v4" /><path d="M5 14V9h5a3 3 0 0 1 3 3v2" /><path d="M21 14v-3a3 3 0 0 0-3-3h-5" /></>,
    droplet: <><path d="M12 3s7 7.2 7 12a7 7 0 0 1-14 0c0-4.8 7-12 7-12Z" /><path d="M9 16a3 3 0 0 0 3 3" /></>,
    clipboard: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V3h6v1" /><path d="M9 10h6M9 14h6M9 18h3" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    truck: <><path d="M3 6h11v12H3z" /><path d="M14 10h4l3 4v4h-7" /><circle cx="7.5" cy="18.5" r="1.5" /><circle cx="17.5" cy="18.5" r="1.5" /></>,
    radio: <><path d="M4 8h16v12H4z" /><path d="m7 8 10-5" /><circle cx="9" cy="14" r="2" /><path d="M14 13h3M14 17h3" /></>,
    map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z" /><path d="M9 3v15M15 6v15" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    chevron: <path d="m7 10 5 5 5-5" />,
    logout: <><path d="M10 17l5-5-5-5" /><path d="M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  };

  return <svg {...common}>{paths[name] || paths.dashboard}</svg>;
}

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [theme, toggleTheme] = useTheme();

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
    setOpenDropdown(null);
  }, [location.pathname]);

  const closeMenu = () => {
    setIsMenuOpen(false);
    setOpenDropdown(null);
  };

  function handleLogout() {
    logout();
    closeMenu();
    navigate("/", { replace: true });
  }

  const isPathActive = (path) =>
    location.pathname === path ||
    (path !== "/" && location.pathname.startsWith(`${path}/`));

  const renderLink = ({ path, label, icon = "dashboard" }) => (
    <NavLink
      key={path}
      to={path}
      end
      onClick={closeMenu}
      className={({ isActive }) =>
        `navbar__dropdown-link ${
          isActive ? "navbar__dropdown-link--active" : ""
        }`
      }
    >
      <span className="navbar__dropdown-link-icon">
        <NavGlyph name={icon} />
      </span>
      <span>{label}</span>
    </NavLink>
  );

  const renderDropdown = (label, links, icon) => {
    if (!links.length) return null;

    const isActive = links.some((link) => isPathActive(link.path));
    const isOpen = openDropdown === label;

    return (
      <li
        key={label}
        className={`navbar__item navbar__dropdown ${
          isOpen ? "navbar__dropdown--open" : ""
        }`}
      >
        <button
          type="button"
          className={`navbar__link navbar__dropdown-trigger ${
            isActive ? "navbar__link--active" : ""
          }`}
          aria-expanded={isOpen}
          onClick={() =>
            setOpenDropdown((current) => current === label ? null : label)
          }
        >
          <span className="navbar__link-content">
            <NavGlyph name={icon} />
            <span>{label}</span>
          </span>
          <span className="navbar__chevron">
            <NavGlyph name="chevron" />
          </span>
        </button>

        <div className="navbar__dropdown-menu">
          <div className="navbar__dropdown-heading">{label}</div>
          {links.map(renderLink)}
        </div>
      </li>
    );
  };

  let navigation = null;
  let accountRole = "";
  let accountName = "";
  let accountInitial = "R";

  if (!user || user.role === "patient") {
    accountRole = user ? "PATIENT ACCOUNT" : "EMERGENCY RESOURCE NETWORK";
    accountName = user
      ? user.full_name || user.name || user.email || "Patient"
      : "Care starts with connection";
    accountInitial = accountName.charAt(0).toUpperCase();

   navigation = (
  <>
    {PUBLIC_LINKS.map(({ path, label, icon }) => (
      <li key={path}>
        <NavLink
          to={path}
          end
          onClick={closeMenu}
          className={({ isActive }) =>
            `navbar__link ${isActive ? "navbar__link--active" : ""}`
          }
        >
          <span className="navbar__link-content">
            <NavGlyph name={icon} />
            <span>{label}</span>
          </span>
        </NavLink>
      </li>
    ))}

    {renderDropdown("Find Resources", PUBLIC_RESOURCES, "dashboard")}
    {renderDropdown("Track Emergency", PUBLIC_TRACKING, "map")}
  </>
);
  } else if (user.role === "admin") {
    accountRole = "ADMINISTRATOR";
    accountName = user.full_name || user.name || user.email || "Admin";
    accountInitial = accountName.charAt(0).toUpperCase();

    navigation = (
      <li>
        <NavLink
          to="/admin"
          onClick={closeMenu}
          className={({ isActive }) =>
            `navbar__link ${isActive ? "navbar__link--active" : ""}`
          }
        >
          <span className="navbar__link-content">
            <NavGlyph name="dashboard" />
            <span>Dashboard</span>
          </span>
        </NavLink>
      </li>
    );
  } else if (user.role === "provider") {
    const providerTypes = [
      ...new Set(
        (user.provider_facilities || []).map(
          (facility) => facility.provider_type
        )
      ),
    ];

    const dashboardLinks = providerTypes
      .map((type) => PROVIDER_DASHBOARDS[type])
      .filter(Boolean);

    const resourceLinks = providerTypes.flatMap(
      (type) => PROVIDER_RESOURCES[type] || []
    );

    const emergencyLinks = providerTypes.flatMap(
      (type) => PROVIDER_EMERGENCY[type] || []
    );

    const operationLinks = providerTypes.flatMap(
      (type) => PROVIDER_OPERATIONS[type] || []
    );

    accountRole = "VERIFIED PROVIDER PORTAL";
    accountName = user.full_name || user.name || user.email || "Provider";
    accountInitial = accountName.charAt(0).toUpperCase();

    navigation = (
      <>
        {dashboardLinks.length === 1 ? (
          <li>
            <NavLink
              to={dashboardLinks[0].path}
              end
              onClick={closeMenu}
              className={({ isActive }) =>
                `navbar__link ${
                  isActive ? "navbar__link--active" : ""
                }`
              }
            >
              <span className="navbar__link-content">
                <NavGlyph name="dashboard" />
                <span>Dashboard</span>
              </span>
            </NavLink>
          </li>
        ) : (
          renderDropdown("Dashboards", dashboardLinks, "dashboard")
        )}

        {renderDropdown("Resources", resourceLinks, "bed")}
        {renderDropdown("Emergency", emergencyLinks, "clipboard")}
        {renderDropdown("Operations", operationLinks, "truck")}
      </>
    );
  }

  return (
    <header className={`navbar ${isScrolled ? "navbar--scrolled" : ""}`}>
      <div className="navbar__topline">
        <div className="navbar__topline-inner">
          <span className="navbar__topline-message">
            <span className="navbar__topline-dot" />
            Connecting emergency needs with available resources
          </span>
          <span className="navbar__topline-note">
            RESQNET · HEALTHCARE COORDINATION PLATFORM
          </span>
        </div>
      </div>

      <nav className="navbar__inner" aria-label="Primary navigation">
        <NavLink
          to="/"
          className="navbar__brand"
          aria-label="ResQNet home"
          onClick={closeMenu}
        >
          <span className="navbar__brand-mark">
            <IconHeart className="navbar__brand-icon" />
            <span className="navbar__brand-mark-dot" />
          </span>
          <span className="navbar__brand-copy">
            <span className="navbar__brand-text">
              ResQ<span>Net</span>
            </span>
            <span className="navbar__brand-caption">CARE. CONNECT. RESPOND.</span>
          </span>
        </NavLink>

        <ul className={`navbar__links ${isMenuOpen ? "navbar__links--open" : ""}`}>
          {navigation}

          {user && (
            <li className="navbar__mobile-logout">
              <button
                type="button"
                className="navbar__mobile-action"
                onClick={handleLogout}
              >
                <NavGlyph name="logout" />
                <span>Sign out</span>
              </button>
            </li>
          )}

          {!user && (
            <li className="navbar__mobile-login">
              <NavLink to="/login" onClick={closeMenu} className="navbar__mobile-action">
                <NavGlyph name="user" />
                <span>Sign in to your account</span>
              </NavLink>
            </li>
          )}
        </ul>

        <div className="navbar__actions">
          <button
            className="navbar__theme-toggle"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            type="button"
          >
            <span>{theme === "dark" ? "☀" : "☾"}</span>
          </button>

          {user ? (
            <>
              <div className="navbar__account">
                <span className="navbar__account-avatar">{accountInitial}</span>
                <span className="navbar__account-copy">
                  <span className="navbar__account-name">{accountName}</span>
                  <span className="navbar__account-role">{accountRole}</span>
                </span>
              </div>
              <button
                type="button"
                className="navbar__signout"
                onClick={handleLogout}
                aria-label="Sign out"
                title="Sign out"
              >
                <NavGlyph name="logout" />
              </button>
            </>
          ) : (
            <NavLink
              to="/login"
              className="navbar__login"
              onClick={closeMenu}
            >
              <NavGlyph name="user" />
              <span>Sign in</span>
            </NavLink>
          )}

          {(!user || user.role === "patient") && (
            <NavLink
              to="/emergency-access"
              className="navbar__sos-btn"
              onClick={closeMenu}
            >
              <span className="navbar__sos-icon-wrap">
                <IconSiren className="navbar__sos-icon" />
              </span>
              <span className="navbar__sos-copy">
                <strong>GET HELP</strong>
                <small>Emergency SOS</small>
              </span>
            </NavLink>
          )}

          <button
            className={`navbar__toggle ${isMenuOpen ? "navbar__toggle--open" : ""}`}
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((prev) => !prev)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </nav>
    </header>
  );
}
