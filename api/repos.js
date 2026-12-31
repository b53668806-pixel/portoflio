import { readFileSync } from "node:fs";
let seed = [];
try {
  seed = JSON.parse(readFileSync("public/projects.json", "utf8"));
} catch {
  console.warn("Local repository snapshot unavailable, loading from GitHub.");
}
const user = "b53668806-pixel";
let cached,
  expiry = 0,
  retry = 0,
  pending;
async function github(path) {
  if (Date.now() < retry) throw Error("GitHub rate limit");
  const token = process.env.GITHUB_TOKEN;
  const r = await fetch("https://api.github.com/" + path, {
    headers: token ? { Authorization: "Bearer " + token } : {},
    signal: AbortSignal.timeout(10000),
  });
  if (
    r.headers.get("x-ratelimit-remaining") === "0" ||
    [429, 403].includes(r.status)
  )
    retry = Math.max(
      Date.now() + 60000,
      Number(r.headers.get("x-ratelimit-reset")) * 1000,
    );
  if (!r.ok) throw Error("GitHub " + r.status);
  return r.json();
}
async function raw(repo, file) {
  try {
    const r = await fetch(
      "https://raw.githubusercontent.com/" +
        user +
        "/" +
        repo.name +
        "/" +
        repo.default_branch +
        "/" +
        file,
      { signal: AbortSignal.timeout(5500) },
    );
    return r.ok ? (await r.text()).slice(0, 40000) : "";
  } catch {
    return "";
  }
}
function website(url) {
  try {
    const u = new URL(url);
    if (u.protocol === "https:" && !u.username && !u.password) return u.href;
  } catch {}
}
export async function collect(old = []) {
  const all = [];
  for (let page = 1; ; page++) {
    const rows = await github(
      "users/" + user + "/repos?per_page=100&page=" + page,
    );
    all.push(...rows.filter((x) => !x.private));
    if (rows.length < 100) break;
  }
  const out = [];
  async function processRow(r) {
    const prior = old.find((p) => p.name === r.name);
    let languages = prior?.languages || [],
      tech = prior?.tech || [],
      readme = prior?.readme || "";
    if (
      r.size &&
      (!prior || prior.updated !== r.pushed_at || !languages.length)
    ) {
      const [langs, pkg, md] = await Promise.all([
        github("repos/" + user + "/" + r.name + "/languages").catch(() => null),
        raw(r, "package.json"),
        raw(r, "README.md"),
      ]);
      languages = langs ? Object.keys(langs) : languages;
      readme = md || (await raw(r, "readme.md")) || readme;
      try {
        const p = JSON.parse(pkg);
        tech = Object.keys({ ...p.dependencies, ...p.devDependencies }).filter(
          (x) => !x.startsWith("@types/") && !x.includes("eslint"),
        );
      } catch {}
    }
    if (r.language && !languages.includes(r.language))
      languages.unshift(r.language);
    const live =
      website(r.homepage) ||
      website(
        readme.match(
          /https:\/\/[\w.-]+\.(?:vercel\.app|netlify\.app|github\.io|pages\.dev)[\w./-]*/i,
        )?.[0],
      ) ||
      (r.has_pages ? "https://" + user + ".github.io/" + r.name + "/" : null);
    out.push({
      name: r.name,
      description: r.description,
      url: r.html_url,
      live,
      updated: r.pushed_at,
      year: r.created_at.slice(0, 4),
      stars: r.stargazers_count,
      forks: r.forks_count,
      languages,
      tech,
      readme,
    });
  }
  for (let i = 0; i < all.length; i += 4)
    await Promise.all(all.slice(i, i + 4).map(processRow));
  return out.sort((a, b) => b.updated.localeCompare(a.updated));
}
export default async function handler(req, res) {
  try {
    if (cached === seed && expiry > Date.now()) res.setHeader("X-Offline", "1");
    if (!cached || Date.now() > expiry) {
      pending ??= collect(cached || seed).finally(() => (pending = null));
      cached = await pending;
      expiry = Date.now() + 3600000;
    }
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=3600, stale-while-revalidate=86400",
    );
    res.json(cached);
  } catch {
    expiry = Date.now() + 300000;
    cached ??= seed;
    res.setHeader("X-Offline", "1");
    res.json(cached);
  }
}
