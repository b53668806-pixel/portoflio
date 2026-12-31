import React, { useEffect, useState, useRef, useLayoutEffect } from "react";
import {
  ArrowUpRight,
  ArrowLeft,
  Atom,
  Box,
  Braces,
  Layers,
  Wind,
  Search,
  LayoutGrid,
  List,
  ArrowRight,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";
import { caption } from "./captions";

import { github, tags, title } from "./data";
import { jump, reduce } from "./motion";

import "./sections.css";
const num = (i) => String(i + 1).padStart(2, "0");
const skills = [
  ["JavaScript", Braces],
  ["react", Atom],
  ["three", Box],
  ["gsap", Wind],
  ["vite", Layers],
];
function Tape({ text }) {
  return (
    <div className="tape" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <span key={i}>
          {text} <b>✳</b>{" "}
        </span>
      ))}
    </div>
  );
}
function About({ t, projects, offline, choose }) {
  useLayoutEffect(() => {
    if (reduce) return;
    const ctx = gsap.context(() => {
      gsap.from(".words span", {
        opacity: 0.12,
        stagger: 0.07,
        duration: 0.45,
        scrollTrigger: {
          trigger: ".words",
          start: "top 90%",
          end: "top 30%",
          scrub: true,
        },
      });
      gsap.from(".bio", {
        y: 45,
        scrollTrigger: {
          trigger: ".bio",
          start: "top bottom",
          end: "center center",
          scrub: true,
        },
      });
    });
    return () => ctx.revert();
  }, [t]);
  const stats = [
    projects.length,
    new Set(projects.flatMap((p) => p.languages)).size,
    projects.reduce((s, p) => s + p.stars, 0),
  ];
  return (
    <section id="about">
      <div className="pad">
        <small className="label">{t[0]}</small>
        <h2 className="words">
          {t[9].split(" ").map((word, i) => (
            <React.Fragment key={i}>
              <span>{word}</span>{" "}
            </React.Fragment>
          ))}
        </h2>
        <div className="bio">
          <div>
            <small>{t[11]}</small>
            <div className="skills">
              {skills.map(([name, Icon]) => (
                <button
                  key={name}
                  onClick={() => {
                    choose(name);
                  }}
                >
                  <Icon />
                  {{
                    react: "React",
                    three: "Three.js",
                    gsap: "GSAP",
                    vite: "Vite",
                  }[name] || name}
                </button>
              ))}
            </div>
          </div>
          <p>{t[10]}</p>
        </div>
        <div className="stats">
          <a href={github}>
            GitHub <ArrowUpRight />
          </a>
          {stats.map((n, i) => (
            <div key={i}>
              {n}
              <small>{t[i + 12]}</small>
            </div>
          ))}
        </div>
        {offline && <small>{t[36]}</small>}
      </div>
      <Tape text="Frontend × Motion × WebGL" />
    </section>
  );
}
function Cover({ p }) {
  const n = [...p.name].reduce((a, c) => a + c.charCodeAt(0), 0);
  return p.preview ? (
    <img src={p.preview} loading="lazy" alt={title(p)} />
  ) : (
    <div className={"cover c" + (n % 4)}>
      <strong style={{ transform: "rotate(" + ((n % 5) - 2) * 14 + "deg)" }}>
        {p.name.slice(0, 2).toUpperCase()}
      </strong>
      <small>
        {p.name} / {p.year}
      </small>
    </div>
  );
}
const colors = ["#29170f", "#593f39", "#24272a", "#1b2635"];
function Gallery({ projects, t }) {
  const rows = ["ride-bike", "kosmetika", "moshina", "bogcha--"]
    .map((name) => projects.find((p) => p.name === name))
    .filter(Boolean);
  for (const p of projects)
    if (rows.length < 4 && p.preview && !rows.includes(p)) rows.push(p);
  const ref = useRef(),
    cursor = useRef(),
    [current, set] = useState(0);
  useLayoutEffect(() => {
    if (reduce || !rows.length) return;
    const root = ref.current,
      track = root.querySelector(".track"),
      slides = [...track.children];
    const update = (self) => {
      const pos = self.progress * (rows.length - 1);
      set(Math.round(pos));
      gsap.set(track, { x: -slides[0].getBoundingClientRect().width * pos });
      slides.forEach((s, i) => {
        const d = Math.max(-1, Math.min(1, i - pos));
        gsap.set(s.querySelector("h3"), { xPercent: d * 17 });
        gsap.set(s.querySelector(".picture"), {
          scale: 1 - Math.abs(d) * 0.1,
          skewX:
            Math.max(-3, Math.min(3, self.getVelocity() / 1400)) * Math.abs(d),
        });
      });
    };
    const trigger = ScrollTrigger.create({
      trigger: root,
      start: "top top",
      end: "bottom bottom",
      onUpdate: update,
      onRefresh: update,
    });
    return () => trigger.kill();
  }, [rows.length]);
  function move(e) {
    gsap.to(cursor.current, {
      x: e.clientX,
      y: e.clientY,
      duration: 0.22,
      ease: "power3.out",
      overwrite: true,
    });
  }
  function go(i) {
    if (!reduce) {
      const r = ref.current.getBoundingClientRect();
      jump(
        scrollY +
          r.top +
          ((r.height - innerHeight) * i) / (rows.length - 1 || 1),
      );
    }
  }
  return (
    <section
      id="work"
      ref={ref}
      style={{ "--count": rows.length, "--tone": colors[current] }}
    >
      <div className="theater">
        <div className="galleryHead">
          <h2>{t[15]}</h2>
          <small>
            {num(current)} / {num(rows.length - 1)}
          </small>
        </div>
        <div className="track">
          {rows.map((p, i) => (
            <article key={p.name}>
              <ProjectLink
                p={p}
                onFocus={(e) => {
                  if (e.target.matches(":focus-visible")) go(i);
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse" && !reduce) {
                    move(e);
                    cursor.current.style.opacity = 1;
                    const link = e.currentTarget;
                    import("./distort").then(({ distort }) => {
                      if (link.isConnected && link.matches(":hover"))
                        distort(link);
                    });
                  }
                }}
                onPointerMove={move}
                onPointerLeave={() => (cursor.current.style.opacity = 0)}
              >
                <div className="picture">
                  <Cover p={p} />
                </div>
                <div className="caption">
                  <b>{num(i)}</b>
                  <h3>{title(p)}</h3>
                  <small>{tags(p).slice(0, 3).join(" / ")}</small>
                  <ArrowUpRight />
                </div>
              </ProjectLink>
            </article>
          ))}
        </div>
        <div className="steps">
          {rows.map((p, i) => (
            <button
              aria-label={title(p)}
              className={i === current ? "active" : ""}
              key={p.name}
              onClick={() => go(i)}
            />
          ))}
        </div>
        <div className="view" ref={cursor}>
          {t[21]}
        </div>
      </div>
    </section>
  );
}
function ProjectLink({ p, children, ...props }) {
  const navigate = useNavigate();
  return (
    <Link
      {...props}
      to={"/project/" + p.name}
      state={{ from: true }}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;

        if (!reduce && document.startViewTransition) {
          const link = e.currentTarget;
          const picture = link.querySelector(".picture");
          if (picture) {
            e.preventDefault();
            picture.style.viewTransitionName = "project";
            document
              .startViewTransition(() => {
                picture.style.removeProperty("view-transition-name");
                navigate("/project/" + p.name, {
                  state: { from: true },
                  flushSync: true,
                });
              })
              .ready.catch(() => {});
          }
        }
      }}
    >
      {children}
    </Link>
  );
}
function Archive({ t, lang, projects, tech, filter, q, search }) {
  const [sort, order] = useState(sessionStorage.order || "19"),
    [grid, toggle] = useState(sessionStorage.grid === "true"),
    [hover, show] = useState(null);
  const float = useRef();
  const [expanded, expand] = useState(false);

  useEffect(() => {
    Object.assign(sessionStorage, { search: q, order: sort, grid, tech });
  }, [q, sort, grid, tech]);
  const list = projects
    .filter(
      (p) =>
        (!tech || tags(p).includes(tech)) &&
        (p.name + " " + title(p))
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    )
    .sort((a, b) =>
      sort === "20"
        ? a.name.localeCompare(b.name)
        : a.updated.localeCompare(b.updated) * (sort === "37" ? 1 : -1),
    );
  const options = [...new Set(projects.flatMap(tags))].sort();
  function move(e) {
    if (grid || reduce || e.pointerType !== "mouse") return;
    gsap.to(float.current, {
      x: Math.min(innerWidth * 0.68, e.clientX + 30),
      y: Math.min(innerHeight - innerWidth * 0.19, e.clientY + 18),
      duration: 0.38,
      overwrite: true,
      ease: "power3.out",
    });
  }
  return (
    <section className="pad" id="archive">
      <h2 className="reveal">
        {t[16]}
        <sup>({projects.length})</sup>
      </h2>
      <div className="tools">
        <label>
          <Search size={18} />
          <input
            value={q}
            onChange={(e) => search(e.target.value)}
            placeholder={t[17]}
            aria-label={t[17]}
          />
        </label>
        <select
          aria-label={t[18]}
          value={tech}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">{t[18]}</option>
          {options.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select
          aria-label={t[19] + " / " + t[20]}
          value={sort}
          onChange={(e) => order(e.target.value)}
        >
          {[19, 37, 20].map((x) => (
            <option key={x} value={x}>
              {t[x]}
            </option>
          ))}
        </select>
        <div>
          {[List, LayoutGrid].map((Icon, i) => (
            <button
              aria-pressed={grid === !!i}
              key={i}
              aria-label={t[39 - i]}
              onClick={() => {
                show(null);
                toggle(!!i);
              }}
            >
              <Icon size={21} />
            </button>
          ))}
        </div>
      </div>
      <div className={grid ? "grid" : "rows"}>
        {!list.length && <p>{t[29]}</p>}
        {(expanded || tech || q ? list : list.slice(0, 6)).map((p) => (
          <motion.article
            layout={!reduce}
            transition={{ duration: 0.36 }}
            key={p.name}
            onPointerEnter={(e) => {
              if (!grid && !reduce && e.pointerType === "mouse") show(p);
            }}
            onPointerLeave={() => show(null)}
            onPointerMove={move}
          >
            <ProjectLink p={p}>
              {grid && (
                <div className="picture">
                  <Cover p={p} />
                </div>
              )}
              <small>{num(projects.indexOf(p))}</small>
              <h3>{p.name}</h3>
              <small>{tags(p).slice(0, 3).join(" / ")}</small>
              <small>{p.year}</small>
            </ProjectLink>
            <div className="ext">
              <a href={p.url}>
                GitHub <ArrowUpRight />
              </a>
              {p.live && (
                <a href={p.live}>
                  {t[22]} <ArrowUpRight />
                </a>
              )}
            </div>
          </motion.article>
        ))}
      </div>
      {!q && !tech && list.length > 6 && (
        <button
          className="expand"
          aria-expanded={expanded}
          onClick={() => {
            expand(!expanded);
            if (expanded) requestAnimationFrame(() => jump("#archive"));
          }}
        >
          {
            {
              en: ["Show all projects", "Show less"],
              ru: ["Все проекты", "Свернуть"],
              uz: ["Barcha loyihalar", "Yig‘ish"],
            }[lang][expanded ? 1 : 0]
          }
          {!expanded && " (" + list.length + ")"}
          <ArrowRight size={18} />
        </button>
      )}
      <div className="float" style={{ opacity: hover ? 1 : 0 }} ref={float}>
        {hover && <Cover p={hover} />}
      </div>
    </section>
  );
}
function Details({ projects, t, lang, close }) {
  const loc = useLocation(),
    p = projects.find((p) => "/project/" + p.name === loc.pathname);
  useLayoutEffect(() => {
    document.title = (p ? title(p) : "404") + " — Bilol Abidov";

    return () => {
      document.title = "Bilol Abidov — Frontend Developer in Tashkent";
    };
  }, [p?.name]);
  if (!p)
    return (
      <main className="missing" tabIndex={-1}>
        <h1>
          4<span>0</span>4
        </h1>
        <p>{t[27]}</p>
        <Link to="/">
          <ArrowLeft />
          {t[28]}
        </Link>
      </main>
    );
  const intro =
    caption(p, lang) ||
    p.description ||
    (!p.readme?.includes("This template") &&
      p.readme
        ?.split("\n")
        .find(
          (line) =>
            line.length > 40 && !line.startsWith("#") && !line.includes("http"),
        ));
  return (
    <main className="detail" tabIndex={-1}>
      <div className="picture">
        <Cover p={p} />
      </div>
      <button className="back" onClick={close}>
        <ArrowLeft />
        {t[32]}
      </button>
      <div className="pad">
        <small>
          {p.name} / {p.year}
        </small>
        <h2>{title(p)}</h2>
        {intro && <p>{intro}</p>}
        <div>{tags(p).join(" / ")}</div>
        <a href={p.url}>
          GitHub <ArrowUpRight />
        </a>
        {p.live && (
          <a href={p.live}>
            {t[22]} <ArrowUpRight />
          </a>
        )}
      </div>
    </main>
  );
}
export { About, Gallery, Archive, Details };
