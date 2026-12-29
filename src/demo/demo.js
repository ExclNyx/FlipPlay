const API_URL = "http://127.0.0.1:8000/api";
const page = document.body.id;
const statusText = document.querySelector('[role="status"]');
const form = document.querySelector("form");
const catalog = document.querySelector("#catalog");
const total = document.querySelector("#total");
const logout = document.querySelector("#logout");
const token = () => localStorage.getItem("token");
const sessionEnded = "Sesi berakhir. Silakan masuk kembali.";

function goToLogin(message) {
  sessionStorage.setItem("notice", message);
  location.replace("login.html");
}

function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
}

async function apiFetch(path, method = "GET", body) {
  const route = path.split("?")[0];
  const publicRoute = ["/auth/login", "/auth/register"].includes(route)
    || (method === "GET" && (route === "/media" || route.startsWith("/media/")));
  const headers = { Accept: "application/json" };
  const jwt = token();
  if (!publicRoute && jwt) headers.Authorization = "Bearer " + jwt;

  let response;
  try {
    response = await fetch(API_URL + path, { method, headers, body });
  } catch {
    throw new Error("Tidak dapat menghubungi API FlipPlay. Periksa koneksi dan server.");
  }
  if (!publicRoute && response.status === 401) {
    clearSession();
    goToLogin(sessionEnded);
    throw new Error(sessionEnded);
  }
  if (response.status === 403) {
    if (path.startsWith("/creator/")) {
      document.querySelector("main").hidden = true;
      localStorage.removeItem("role");
      goToLogin("Akses ditolak. Creator Studio hanya untuk akun creator.");
    }
    throw new Error("Akun ini tidak memiliki izin untuk melakukan tindakan tersebut.");
  }
  const data = await response.json().catch(() => null);
  if (response.status === 422 && data?.errors) {
    const error = new Error("Periksa kembali isian yang ditandai.");
    error.fields = data.errors;
    throw error;
  }
  if (!response.ok || !data) {
    throw new Error(response.status < 500 && data?.message
      ? data.message : "Permintaan gagal (HTTP " + response.status + "). Coba lagi.");
  }
  return data;
}

async function runAction(button, loading, action) {
  const label = button.textContent;
  button.disabled = true;
  button.textContent = loading;
  statusText.textContent = "";
  try {
    await action();
  } catch (error) {
    statusText.textContent = error.message;
    for (const [key, messages] of Object.entries(error.fields || {})) {
      const field = form?.elements.namedItem(key);
      if (field) {
        field.setAttribute("aria-invalid", "true");
        document.getElementById(key + "-error").textContent = messages.join(" ");
      }
    }
    form?.querySelector('[aria-invalid]')?.focus();
    if (!error.fields) statusText.scrollIntoView({ block: "nearest" });
  } finally {
    button.disabled = false;
    button.textContent = label;
  }
}

logout.onclick = () => runAction(logout, "Keluar…", async () => {
  try {
    await apiFetch("/auth/logout", "POST");
    goToLogin("Kamu sudah keluar.");
  } catch (error) {
    if (token()) goToLogin("Sesi lokal dihapus. Logout di server gagal. " + error.message);
  } finally {
    clearSession();
  }
});

if (form) {
  for (const input of form.querySelectorAll("[name]")) {
    const message = document.getElementById(input.name + "-error");
    if (!input.hasAttribute("aria-describedby")) input.setAttribute("aria-describedby", message.id);
    input.addEventListener("input", () => {
      if (!input.hasAttribute("aria-invalid")) return;
      input.removeAttribute("aria-invalid");
      message.textContent = "";
      if (!form.querySelector("[aria-invalid]")) statusText.textContent = "";
    });
  }
  form.onsubmit = (event) => {
    event.preventDefault();
    form.querySelectorAll("small").forEach(el => el.textContent = "");
    form.querySelectorAll("[aria-invalid]").forEach(el => el.removeAttribute("aria-invalid"));
    const pending = { login: "Masuk…", register: "Mendaftarkan akun…", studio: "Menambahkan…" };
    runAction(form.querySelector("button"), pending[page], async () => {
      const body = new FormData(form);
      if (page === "studio") {
        const { data } = await apiFetch("/creator/media", "POST", body);
        sessionStorage.setItem("added", data.id);
        location.assign("./");
      } else if (page === "register") {
        await apiFetch("/auth/register", "POST", body);
        goToLogin("Pendaftaran berhasil. Silakan masuk.");
      } else {
        const data = await apiFetch("/auth/login", "POST", body);
        localStorage.setItem("role", data.user.role);
        localStorage.setItem("token", data.token);
        location.replace("./");
      }
    });
  };
}

function mediaCard(media) {
  const card = document.createElement("article");
  const thumbnail = document.createElement("span");
  thumbnail.className = "cover";
  thumbnail.dataset.type = media.type;
  const initials = media.title.trim().split(/\s+/).slice(0, 2)
    .map(word => Array.from(word)[0]).join("").toUpperCase();
  thumbnail.setAttribute("aria-hidden", "true");
  thumbnail.textContent = initials;
  const cover = media.cover_file_url || media.cover_url;
  if (cover) {
    const image = document.createElement("img");
    image.alt = "Sampul " + media.title;
    image.width = 84;
    image.height = 112;
    image.onerror = () => {
      if (media.cover_url && image.getAttribute("src") !== media.cover_url) {
        image.src = media.cover_url;
      } else {
        thumbnail.textContent = initials;
      }
    };
    image.src = cover;
    thumbnail.replaceChildren(image);
  }
  card.append(thumbnail);
  const details = document.createElement("div");
  const type = document.createElement("small");
  type.textContent = media.type.replace("_", " ");
  const title = document.createElement(page === "home" ? "h2" : "h3");
  title.textContent = media.title;
  const info = document.createElement("p");
  info.textContent = [media.genre, media.release_year].filter(Boolean).join(" · ");
  details.append(type, title, info);
  card.append(details);

  if (page === "studio") {
    const remove = document.createElement("button");
    remove.textContent = "Hapus";
    remove.setAttribute("aria-label", "Hapus " + media.title);
    remove.onclick = () => {
      if (!confirm("Hapus “" + media.title + "” dari katalog? Tindakan ini tidak dapat dibatalkan.")) return;
      runAction(remove, "Menghapus…", async () => {
        await apiFetch("/creator/media/" + media.id, "DELETE");
        const next = card.nextElementSibling || card.previousElementSibling;
        card.remove();
        total.textContent = catalog.childElementCount + " judul";
        if (next) next.querySelector("button").focus({ preventScroll: true });
        else catalog.textContent = "Belum ada konten.";
      });
    };
    card.append(remove);
  }
  return card;
}

async function loadCatalog() {
  const path = page === "studio" ? "/creator/media" : "/media";
  total.textContent = "Memuat konten…";
  catalog.setAttribute("aria-busy", "true");
  const submit = form?.querySelector("button");
  if (submit) submit.disabled = true;
  try {
    const items = [];
    let current = 1;
    let last;
    do {
      const result = await apiFetch(path + "?page=" + current);
      if (page === "studio" && current === 1) {
        document.querySelector("#access-status").hidden = true;
        document.querySelector("main").hidden = false;
      }
      items.push(...result.data);
      last = result.meta.last_page;
      if (current < last) total.textContent = "Memuat " + items.length + " dari " + result.meta.total + " judul…";
      current++;
    } while (current <= last);
    catalog.replaceChildren(...items.reverse().map(mediaCard));
    total.textContent = items.length + " judul";
    if (!items.length) catalog.textContent = "Belum ada konten.";
    if (page === "home") {
      const addedId = sessionStorage.getItem("added");
      const added = items.find(item => String(item.id) === addedId);
      if (added) statusText.textContent = "“" + added.title + "” berhasil ditambahkan ke katalog.";
      sessionStorage.removeItem("added");
    }
  } catch (error) {
    total.textContent = "";
    const accessStatus = document.querySelector("#access-status");
    if (accessStatus && !accessStatus.hidden) accessStatus.textContent = error.message;
    else catalog.textContent = error.message;
  } finally {
    catalog.removeAttribute("aria-busy");
    if (submit) submit.disabled = false;
  }
}

async function checkRole() {
  const link = document.querySelector("#studio-link");
  link.parentElement.setAttribute("aria-busy", "true");
  try {
    const { user } = await apiFetch("/auth/me");
    localStorage.setItem("role", user.role);
    link.hidden = user.role !== "creator";
  } catch (error) {
    statusText.textContent = error.message;
  } finally {
    link.parentElement.removeAttribute("aria-busy");
  }
}

function init() {
  if (page === "studio" && !token()) {
    clearSession();
    return goToLogin(sessionEnded);
  }
  if (page === "studio" && localStorage.getItem("role") !== "creator") {
    return goToLogin("Creator Studio hanya untuk akun creator.");
  }
  if (page === "home") {
    document.querySelector("#login-link").hidden = !!token();
    if (token()) checkRole();
  }
  logout.hidden = !token();
  if (page === "login") {
    statusText.textContent = sessionStorage.getItem("notice") || "";
    sessionStorage.removeItem("notice");
  }
  if (catalog) loadCatalog();
}

window.addEventListener("pageshow", event => {
  if (event.persisted) location.reload();
});
init();
