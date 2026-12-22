"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  services,
  booking,
  linkedIn,
  fractionalProfile,
  resume,
} from "@/lib/site-content";
import { Container, Calendar } from "./ui";

const navigation = [
  ["/work/", "Portfolio"],
  ["/ventures/", "Ventures"],
  ["/speaking/", "Speaking"],
  ["/blog/", "Insights"],
  ["/about/", "About"],
];
const fractionalCtoPath = /^\/fractional-cto(?:\/|$)/;
const contactPath = /^\/contact\/?$/;

function Wordmark() {
  return (
    <Link href="/" className="wordmark" aria-label="JEDI. Jedidiah Weller home">
      JEDI<span>.</span>
    </Link>
  );
}

export function SiteHeader() {
  const [menu, setMenu] = useState(false);
  const [work, setWork] = useState(false);
  const path = usePathname();
  const fractionalCto = fractionalCtoPath.test(path);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const workToggle = useRef<HTMLButtonElement>(null);
  function close() {
    setWork(false);
    setMenu(false);
  }
  useEffect(() => {
    function dismiss(e: Event) {
      if (!header.current?.contains(e.target as Node)) close();
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    window.addEventListener("popstate", close);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      window.removeEventListener("popstate", close);
    };
  }, []);
  const navLink = (href: string, label: string) => (
    <Link
      key={href}
      href={href}
      aria-current={path.startsWith(href) ? "page" : undefined}
    >
      {label}
    </Link>
  );
  return (
    <header
      className="mast"
      ref={header}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a")) close();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if (work) {
            setWork(false);
            workToggle.current?.focus();
          } else if (menu) {
            close();
            toggle.current?.focus();
          }
        }
      }}
    >
      <Container className="mast-inner">
        <Wordmark />
        <button
          className="menu-toggle"
          type="button"
          ref={toggle}
          aria-expanded={menu}
          aria-controls="navigation"
          aria-label={menu ? "Close menu" : "Open menu"}
          onClick={() => {
            setWork(false);
            setMenu(!menu);
          }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path
              d={menu ? "M5 5L19 19M5 19L19 5" : "M2 6H22M2 12H22M2 18H22"}
            />
          </svg>
        </button>
        <nav
          id="navigation"
          className={menu ? "expanded" : ""}
          aria-label="Main"
        >
          <div
            className="work-menu"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setWork(false);
            }}
          >
            <button
              ref={workToggle}
              aria-expanded={work}
              aria-controls="services"
              onClick={() => setWork(!work)}
            >
              Services{" "}
              <svg
                width="15"
                height="15"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="m3 6 5 5 5-5" />
              </svg>
            </button>
            <div id="services" hidden={!work}>
              {services.map((s) => navLink(s.href, s.name))}
            </div>
          </div>
          {navigation.map(([href, label]) => navLink(href, label))}
          {fractionalCto ? (
            <a className="nav-contact" href="#cto-inquiry">
              Contact
            </a>
          ) : (
            <Link className="nav-contact" href="/contact/">
              Contact
            </Link>
          )}
        </nav>
        <div className="nav-actions">
          <a
            className="social"
            href={linkedIn}
            aria-label="Jedidiah Weller on LinkedIn"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="currentColor"
            >
              <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V8.99h3.41v1.57h.05c.47-.9 1.64-1.85 3.37-1.85 3.6 0 4.28 2.37 4.28 5.46v6.28ZM5.33 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.11 20.45H3.55V8.99h3.56v11.46ZM22.22 0H1.77C.8 0 0 .77 0 1.73v20.54C0 23.23.8 24 1.77 24h20.45C23.2 24 24 23.23 24 22.27V1.73C24 .77 23.2 0 22.22 0Z" />
            </svg>
          </a>
          {fractionalCto ? (
            <a className="button schedule" href="#cto-inquiry">
              Request a CTO Call
            </a>
          ) : path === "/" ? (
            <Link className="button schedule" href="/contact/">
              Work With Me
            </Link>
          ) : contactPath.test(path) ? (
            <a className="button schedule" href="#contact-form">
              Contact form
            </a>
          ) : (
            <a className="button schedule" href={booking}>
              <Calendar /> Schedule a Call
            </a>
          )}
        </div>
      </Container>
    </header>
  );
}

export function SiteFooter() {
  const path = usePathname();
  const fractionalCto = fractionalCtoPath.test(path);
  return (
    <footer className="site-foot">
      <Container>
        <div className="foot-grid">
          <div>
            <Wordmark />
            <p>
              Jedidiah Weller
              <br />
              Founder and fractional CTO
              <br />
              Philadelphia, PA
            </p>
          </div>
          <div>
            <strong>Work with me</strong>
            {services.map((s) => (
              <Link key={s.href} href={s.href}>
                {s.name}
              </Link>
            ))}
          </div>
          <div>
            <strong>Explore</strong>
            {navigation.map(([href, label]) => (
              <Link key={href} href={href}>
                {label}
              </Link>
            ))}
          </div>
          <div>
            <strong>Connect</strong>
            {fractionalCto ? (
              <a href="#cto-inquiry">Request a CTO Call</a>
            ) : (
              <Link href="/contact/">Contact form</Link>
            )}
            <a href={linkedIn}>LinkedIn</a>
            <a href={fractionalProfile}>Go Fractional</a>
            <a href={resume} download>
              Download résumé
            </a>
            {!fractionalCto && path !== "/" && !contactPath.test(path) && (
              <a href={booking}>Schedule a call</a>
            )}
          </div>
        </div>
        <div className="fine">
          <span>© {new Date().getFullYear()} Jedidiah Weller</span>
          <Link href="/privacy/">Privacy</Link>
          <Link href="/measurement/">Privacy preferences</Link>
          <a href="https://x.com/jedihacks">X</a>
        </div>
      </Container>
    </footer>
  );
}
