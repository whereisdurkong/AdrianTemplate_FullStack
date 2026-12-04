import { useEffect, useId, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { CaretDown } from "@phosphor-icons/react";
import styles from "../../styles/layout/Sidebar.module.css";
import avNeon from "../../assets/img/av-neon.png";
import avPurple from "../../assets/img/av-purple.png";
import navItems from "../../navItems";

function isInside(pathname, to) {
  return pathname === to || pathname.startsWith(to + "/");
}

// Mirrors the Palette page's approach: watch data-theme directly so the
// sidebar updates instantly when the navbar toggle flips it, regardless
// of how/when useTheme's own consumers re-render.
function useIsDarkTheme() {
  const [isDark, setIsDark] = useState(
    () => document.documentElement.getAttribute("data-theme") === "dark",
  );

  useEffect(() => {
    const el = document.documentElement;
    const observer = new MutationObserver(() => {
      setIsDark(el.getAttribute("data-theme") === "dark");
    });
    observer.observe(el, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  return isDark;
}

function NavGroup({ item }) {
  const { pathname } = useLocation();
  const panelId = useId();
  const Icon = item.icon;

  const hasActiveChild = item.children.some((c) => isInside(pathname, c.to));
  const [open, setOpen] = useState(hasActiveChild);

  // Open the group when the user lands on one of its pages
  useEffect(() => {
    if (hasActiveChild) setOpen(true);
  }, [hasActiveChild]);

  return (
    <div className={styles.group}>
      <button
        type="button"
        className={[
          styles.link,
          styles.groupBtn,
          hasActiveChild ? styles.groupActive : "",
        ].join(" ")}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
      >
        <span className={styles.linkIcon}>
          <Icon size={20} weight={hasActiveChild ? "fill" : "regular"} />
        </span>
        <span>{item.label}</span>
        {item.badge && <span className={styles.badge}>{item.badge}</span>}
        <CaretDown
          size={14}
          weight="bold"
          className={[styles.caret, open ? styles.caretOpen : ""].join(" ")}
        />
      </button>

      {/* `inert` keeps hidden links out of the tab order */}
      <div
        id={panelId}
        className={[styles.sub, open ? styles.subOpen : ""].join(" ")}
        inert={!open}
      >
        <div className={styles.subInner}>
          {item.children.map((child) => (
            <NavLink
              key={child.to}
              to={child.to}
              className={({ isActive }) =>
                [styles.subLink, isActive ? styles.subActive : ""].join(" ")
              }
            >
              <span>{child.label}</span>
              {child.badge && (
                <span className={styles.badge}>{child.badge}</span>
              )}
            </NavLink>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Sidebar({ open }) {
  const isDark = useIsDarkTheme();
  const logoSrc = isDark ? avNeon : avPurple;

  return (
    <aside className={[styles.sidebar, open ? styles.open : ""].join(" ")}>
      <div className={styles.logo}>
        <span className={styles.logoIcon}>
          <img src={logoSrc} alt="" className={styles.logoImg} />
        </span>
        <span className={styles.logoText}>Adrian Templates</span>
      </div>

      <nav className={styles.nav}>
        {navItems.map((item) => {
          if (item.children) {
            return <NavGroup key={item.label} item={item} />;
          }

          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                [styles.link, isActive ? styles.active : ""].join(" ")
              }
            >
              {({ isActive }) => (
                <>
                  <span className={styles.linkIcon}>
                    <Icon size={20} weight={isActive ? "fill" : "regular"} />
                  </span>
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className={styles.badge}>{item.badge}</span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
