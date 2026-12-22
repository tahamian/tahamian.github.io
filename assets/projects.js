// Replaces the static project list in index.html with the live list of public
// repositories from GitHub, most recently updated first. If the request fails,
// times out, or JavaScript is off, the static list stays in place.

const GITHUB_USER = "tahamian";
const API_URL = `https://api.github.com/users/${GITHUB_USER}/repos?sort=pushed&direction=desc&per_page=100`;
const SITE_REPO = `${GITHUB_USER}.github.io`; // This site: left out of its own project list.
const TIMEOUT_MS = 8000;
const CACHE_KEY = "projects-v2";
const CACHE_TTL_MS = 60 * 60 * 1000; // GitHub allows 60 unauthenticated requests/hour per IP.
const SVG_NS = "http://www.w3.org/2000/svg";

const list = document.querySelector("#projects-list");
const status = document.querySelector("#projects-status");
const dateFormat = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

function readCache() {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY));
    if (cached && Date.now() - cached.savedAt < CACHE_TTL_MS) return cached.projects;
  } catch {
    // Storage unavailable or corrupt: fall through to the network.
  }
  return null;
}

function writeCache(projects) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), projects }));
  } catch {
    // Caching is best-effort.
  }
}

async function fetchProjects() {
  const response = await fetch(API_URL, {
    headers: { Accept: "application/vnd.github+json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`GitHub API responded with ${response.status}`);

  const repos = await response.json();
  return repos
    .filter((repo) => !repo.fork && !repo.archived && repo.name !== SITE_REPO)
    .map((repo) => ({
      name: repo.name,
      url: repo.html_url,
      language: repo.language,
      description: repo.description,
      updatedAt: repo.pushed_at ?? repo.updated_at,
    }))
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function icon(id) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(SVG_NS, "use");
  use.setAttribute("href", `#${id}`);
  svg.append(use);
  return svg;
}

function displayName(name) {
  const spaced = name.replace(/[-_]+/g, " ");
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

function projectCard(project) {
  const card = el("li", "project-card");

  const header = el("div", "project-header");
  const name = el("h3", "project-name");
  const link = el("a", null, displayName(project.name));
  link.href = project.url;
  link.append(icon("icon-external"));
  name.append(link);
  header.append(name);

  if (project.language) {
    const tags = el("ul", "project-tags");
    tags.append(el("li", null, project.language));
    header.append(tags);
  }
  card.append(header);

  if (project.description) card.append(el("p", "project-desc", project.description.trim()));

  const updated = el("p", "project-date", "Updated ");
  const time = el("time", null, dateFormat.format(new Date(project.updatedAt)));
  time.dateTime = project.updatedAt;
  updated.append(time);
  card.append(updated);

  return card;
}

async function loadProjects() {
  if (!list || !status) return;

  let projects = readCache();
  if (!projects) {
    list.setAttribute("aria-busy", "true");
    try {
      projects = await fetchProjects();
      writeCache(projects);
    } catch (error) {
      console.warn("Could not load projects from GitHub; keeping the static list.", error);
      status.textContent = "Couldn't reach GitHub just now, so this is a saved list of projects.";
      status.hidden = false;
      return;
    } finally {
      list.removeAttribute("aria-busy");
    }
  }

  // An empty result is unexpected; the static list is more useful than nothing.
  if (projects.length === 0) return;

  list.replaceChildren(...projects.map(projectCard));
  status.textContent = `Showing ${projects.length} public repositories, most recently updated first.`;
  status.classList.add("visually-hidden");
  status.hidden = false;
}

loadProjects();
