import React, { useEffect, useLayoutEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, useLocation, useNavigate } from "react-router-dom";
import Footer from "./Footer";
import { ArrowRight, ArrowDown, Mail, ChevronDown, X } from "lucide-react";

import "@fontsource-variable/inter-tight/index.css";
import "@fontsource-variable/space-grotesk/index.css";
import "@fontsource/ibm-plex-mono/400.css";
import { jump, magnet, lenis } from "./motion";
import { words, refresh } from "./data";
import "./style.css";
import "./one.css";
history.scrollRestoration = "manual";

const ready = Promise.all([
  fetch("/projects.json")
    .then((r) => r.json())
    .catch(() => []),
  import("./Sections"),
]);
const copy = {
  en: [
    "Hi, I’m",
    "Bilol.",
    "I build clean, responsive websites with thoughtful details and subtle motion.",
    "View portfolio",
    "Contact me",
    "Let’s talk",
  ],
  ru: [
    "Привет, я",
    "Билол.",
    "Создаю удобные адаптивные сайты с плавной анимацией и вниманием к деталям.",
    "Мои работы",
    "Связаться",
    "Написать",
  ],
  uz: [
    "Salom, men",
    "Bilol.",
    "Har bir detalga e’tibor berib, ravon animatsiyali va qulay saytlar yarataman.",
    "Ishlarim",
    "Bog‘lanish",
    "Yozish",
  ],
};

const links = ["home", "about", "work", "archive", "contacts"];
function go(id, instant = false) {
  const target = document.getElementById(id);
  if (!target) return;
  const gap =
    id === "work" || id === "home"
      ? 0
      : parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
  lenis?.resize();
  jump(
    Math.max(0, scrollY + target.getBoundingClientRect().top - gap),
    instant,
  );
}
function anchor(e, id) {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  requestAnimationFrame(() => go(id));
}

function Nav({ t, lang, setLang }) {
  const [menu, toggle] = useState(false),
    [langs, show] = useState(false);
  useEffect(() => {
    const esc = (e) => {
      if (e.key === "Escape") {
        if (menu) document.querySelector(".menu").focus();
        toggle(false);
        show(false);
      }
      if (menu && e.key === "Tab") {
        const items = document.querySelectorAll("header a,header button");
        const first = items[0],
          last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", esc);
    if (menu) {
      lenis?.stop();
      document.querySelector("aside a")?.focus({ preventScroll: true });
    }
    document.body.style.overflow = menu ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", esc);
      lenis?.start();
    };
  }, [menu]);
  const [active, select] = useState("home");
  const [fixed, stick] = useState(false);
  useEffect(() => {
    const areas = links.map((id) => document.getElementById(id));
    function sync() {
      stick(scrollY > 36);
      select(
        scrollY + innerHeight >= document.documentElement.scrollHeight - 3
          ? "contacts"
          : areas
              .filter(
                (el) => el.getBoundingClientRect().top <= innerHeight * 0.37,
              )
              .at(-1)?.id || "home",
      );
    }
    sync();
    window.addEventListener("scroll", sync);
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);
  const items = links.map((id, i) => (
    <a
      key={id}
      href={"#" + id}
      aria-current={id === active ? "page" : undefined}
      onClick={(e) => {
        toggle(false);
        anchor(e, id);
      }}
    >
      {i === 0 ? t[28] : t[i - 1]}
    </a>
  ));
  return (
    <header
      className={"nav " + (fixed ? "fixed " : "") + (menu ? "opened" : "")}
    >
      <a
        href="#home"
        onClick={(e) => {
          toggle(false);
          anchor(e, "home");
        }}
        aria-label="Bilol Abidov"
      >
        <img width="36" alt="" src="/mark.svg" />
        Bilol Abidov
      </a>
      {!menu && <nav>{items}</nav>}
      <div className="actions">
        <div
          className="language"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) show(false);
          }}
        >
          <button aria-expanded={langs} onClick={() => show(!langs)}>
            {lang.toUpperCase()} <ChevronDown size={14} />
          </button>
          {langs && (
            <div>
              {Object.keys(words).map((l) => (
                <button
                  key={l}
                  onClick={() => {
                    setLang(l);
                    show(false);
                  }}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          )}
        </div>
        <a
          href="#contacts"
          className="talk"
          onClick={(e) => {
            toggle(false);
            anchor(e, "contacts");
          }}
        >
          {copy[lang][5]}
        </a>
        <button
          className="menu"
          aria-label={menu ? t[8] : t[7]}
          aria-expanded={menu}
          {...magnet}
          onClick={() => toggle(!menu)}
        >
          {menu ? <X /> : <i />}
        </button>
      </div>
      {menu && <aside>{items}</aside>}
    </header>
  );
}
function Home(props) {
  const { lang, t } = props;
  const [hello, name, description, work, contact] = copy[lang];
  return (
    <section id="home">
      <div className="portrait">
        <img src="/portrait.png" alt="" fetchPriority="high" />
      </div>
      <div className="intro">
        <span className="location">{t[6]}</span>
        <h1>
          {hello} <em>{name}</em>
        </h1>
        <div className="profession">{t[4]}</div>
        <p>{description}</p>
        <div className="buttons">
          <a href="#work" onClick={(e) => anchor(e, "work")}>
            {work}
            <ArrowRight size={18} />
          </a>
          <a
            href="#contacts"
            onClick={(e) => {
              e.preventDefault();
              document
                .getElementById("contacts")
                .focus({ preventScroll: true });
              go("contacts");
            }}
          >
            <Mail size={17} />
            {contact}
          </a>
        </div>
      </div>
      <button className="more" onClick={() => go("about")} aria-label={t[5]}>
        <ArrowDown size={20} />
      </button>
    </section>
  );
}
function App({ local, pages: { About, Gallery, Archive, Details } }) {
  const [lang, setLang] = useState(
      localStorage.lang in words ? localStorage.lang : "en",
    ),
    [projects, set] = useState(
      local.map((p) => ({ ...p, live: p.preview ? p.live : null })),
    ),
    [offline, fail] = useState(false);
  const loc = useLocation();
  useEffect(() => {
    localStorage.lang = lang;
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    const update = () =>
      refresh(local)
        .then((rows) => {
          set(rows);
          fail(false);
        })
        .catch(() => fail(true));
    update();
    const id = setInterval(update, 3600000);
    return () => clearInterval(id);
  }, []);

  const props = { projects, t: words[lang], lang, setLang, offline };
  const [tech, filter] = useState(sessionStorage.tech || ""),
    [q, search] = useState(sessionStorage.search || "");
  const navigate = useNavigate();
  const modal =
    loc.pathname !== "/" &&
    !["/contact", ...links.map((x) => "/" + x)].includes(loc.pathname);
  const dialog = React.useRef();
  useLayoutEffect(() => {
    if (modal) {
      const node = dialog.current;
      node.showModal();
      lenis?.stop();
      document.body.style.overflow = "hidden";
      return () => {
        node.close();
        document.body.style.overflow = "";
        lenis?.start();
      };
    }
    if (loc.pathname !== "/") {
      const slug = loc.pathname.slice(1);
      navigate("/#" + (slug === "contact" ? "contacts" : slug), {
        replace: true,
      });
      return;
    }
    if (!loc.hash) return;
    const id = loc.hash.slice(1);
    const frame = requestAnimationFrame(() => go(id, true));
    return () => cancelAnimationFrame(frame);
  }, [loc.pathname, loc.hash]);
  function close() {
    if (loc.state?.from) navigate(-1);
    else navigate("/#archive", { replace: true });
  }
  return (
    <>
      <Nav {...props} />
      <main className="page portfolio">
        <Home {...props} />
        <About
          {...props}
          choose={(name) => {
            filter(name);
            search("");
            requestAnimationFrame(() => go("archive"));
          }}
        />
        <Gallery {...props} />
        <Archive {...props} {...{ tech, filter, q, search }} />
      </main>
      <Footer {...props} />
      {modal && (
        <dialog
          className="projectDialog"
          ref={dialog}
          data-lenis-prevent
          aria-label={props.t[34]}
          onCancel={(e) => {
            e.preventDefault();
            close();
          }}
        >
          <Details {...props} close={close} />
        </dialog>
      )}
    </>
  );
}
ready.then(([local, pages]) => {
  createRoot(document.querySelector("#root")).render(
    <BrowserRouter useTransitions={false}>
      <App {...{ local, pages }} />
    </BrowserRouter>,
  );
});
