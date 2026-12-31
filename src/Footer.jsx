import { useState, useEffect, useRef } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  Send,
  Mail,
  Copy,
  Check,
  Globe,
} from "lucide-react";
import { email, telegram, github } from "./data";
import { jump, magnet } from "./motion";
const labels = {
  en: [
    "Have a project in mind?",
    "Let’s work",
    "together.",
    "Copy email",
    "Copied",
    "Select and copy the email",
  ],
  ru: [
    "Есть идея для проекта?",
    "Давайте работать",
    "вместе.",
    "Скопировать почту",
    "Скопировано",
    "Выделите и скопируйте адрес",
  ],
  uz: [
    "Loyiha g‘oyangiz bormi?",
    "Birga",
    "ishlaylik.",
    "Pochtani nusxalash",
    "Nusxalandi",
    "Manzilni tanlab, nusxalang",
  ],
};
function Clock({ t }) {
  const [date, set] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => set(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="clock">
      <Globe size={18} />
      {t[6]}
      <time>
        {date.toLocaleTimeString("en-GB", { timeZone: "Asia/Tashkent" })}
      </time>
    </div>
  );
}
export default function Footer({ lang, t }) {
  const [prompt, start, end, copy, success, error] = labels[lang];
  const [result, set] = useState("");
  const timer = useRef(),
    address = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      set("success");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address.current);
      const selected = window.getSelection();
      selected.removeAllRanges();
      selected.addRange(range);
      set("manual");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => set(""), 2400);
  }
  return (
    <footer id="contacts" tabIndex={-1} className="contacts">
      <div className="contactBody">
        <svg
          className="waves"
          aria-hidden="true"
          viewBox="0 0 1440 520"
          preserveAspectRatio="none"
        >
          {Array.from({ length: 28 }, (_, i) => (
            <path
              key={i}
              d={
                "M -50 " +
                (182 + i * 12) +
                " C 270 " +
                (280 + i * 15) +
                " 270 " +
                (580 - i * 3) +
                " 715 " +
                (512 - i * 1.8) +
                " S 1210 " +
                (186 + i * 14) +
                " 1490 " +
                (110 + i * 13)
              }
            />
          ))}
        </svg>
        <div className="prompt">{prompt}</div>
        <h2>
          {start} <em>{end}</em>
        </h2>
        <div className="channels">
          <a
            className="tg"
            href={telegram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={"Telegram @" + telegram.split("/").pop()}
          >
            <Send size={19} />@{telegram.split("/").pop()}
            <ArrowUpRight size={18} />
          </a>
          <div className="email">
            <a href={"mailto:" + email}>
              <Mail size={19} />
              <span ref={address}>{email}</span>
            </a>
            <button onClick={copyEmail} aria-label={copy} title={copy}>
              {result === "success" ? <Check size={18} /> : <Copy size={17} />}
            </button>
            <span className="copied" role="status">
              {result === "success" ? success : result ? error : ""}
            </span>
          </div>
        </div>
      </div>
      <div className="contactBase">
        <span>© {new Date().getFullYear()} Bilol Abidov</span>
        <Clock t={t} />
        <a href={github} target="_blank" rel="noopener noreferrer">
          GitHub <ArrowUpRight size={16} />
        </a>
        <button
          {...magnet}
          onClick={() => {
            jump(0);
            document.querySelector("header a").focus({ preventScroll: true });
          }}
        >
          {t[25]} <ArrowUp size={17} />
        </button>
      </div>
    </footer>
  );
}
