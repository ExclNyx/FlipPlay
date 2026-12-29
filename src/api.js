// URL Tenrai REST API untuk mengambil katalog manga
const API_URL = "https://api.tenrai.org/v1/manga";

// Mengambil elemen HTML yang sudah ada di api.html
const mangaList = document.querySelector("#manga-list");
const statusMessage = document.querySelector("#status-message");
const errorMessage = document.querySelector("#error-message");
const searchInput = document.querySelector("#manga-search");
const reloadButton = document.querySelector("#reload-button");

const countryButtons = document.querySelectorAll(".country-button");
const auraButtons = document.querySelectorAll(".aura-button");

// Menyimpan data API dan pilihan pengguna
let allManga = [];
let selectedType = "";
let selectedAura = "all";

// Jenis media yang bisa dipilih dari tombol di HTML
const typeOptions = {
  JP: "manga",
  KR: "manhwa",
  CN: "manhua",
};

// Mengamankan teks sebelum dimasukkan ke HTML
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, function (character) {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

// Menampilkan pesan error
function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.remove("hidden");
}

// Menghilangkan pesan error
function hideError() {
  errorMessage.textContent = "";
  errorMessage.classList.add("hidden");
}

// Menyusun URL berdasarkan jenis media yang dipilih
function getRequestURL() {
  const params = new URLSearchParams({
    limit: "24",
    order_by: "members",
    sort: "desc",
    type: selectedType || "manga,manhwa,manhua",
  });

  return `${API_URL}?${params.toString()}&sfw&sfw-strict`;
}

// Mengambil data dari API menggunakan Fetch GET
async function loadManga() {
  statusMessage.textContent = "Sedang mengambil data manga...";
  hideError();

  mangaList.innerHTML = "";
  reloadButton.disabled = true;

  try {
    const response = await fetch(getRequestURL(), {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    });

    // Memeriksa apakah request berhasil
    if (!response.ok) {
      if (response.status === 429) {
        throw new Error(
          "Batas permintaan API tercapai. Tunggu sebentar lalu coba lagi.",
        );
      }

      throw new Error(`Request gagal dengan status ${response.status}`);
    }

    // Mengubah respons menjadi data JavaScript
    const result = await response.json();

    // Memastikan struktur respons sesuai
    if (!Array.isArray(result.data)) {
      throw new Error("Format data dari API tidak sesuai.");
    }

    allManga = result.data;

    // Menampilkan data ke halaman
    renderManga();

    statusMessage.textContent = `Berhasil mengambil ${allManga.length} data dari Tenrai API.`;
  } catch (error) {
    statusMessage.textContent = "";

    showError(
      `Data gagal dimuat: ${error.message}. ` +
        "Periksa koneksi atau coba lagi beberapa saat.",
    );
  } finally {
    // Tombol dapat digunakan lagi setelah proses selesai
    reloadButton.disabled = false;
  }
}

// Menggabungkan beberapa variasi judul untuk pencarian
function getTitleText(manga) {
  const alternativeTitles = (manga.titles || []).map(function (item) {
    return item.title;
  });

  return [
    manga.title_english,
    manga.title,
    manga.title_japanese,
    ...alternativeTitles,
  ]
    .filter(Boolean)
    .join(" ");
}

// Mengambil nama genre, tema, dan demografi
function getGenreNames(manga) {
  return [
    ...(manga.genres || []),
    ...(manga.themes || []),
    ...(manga.demographics || []),
  ]
    .map(function (item) {
      return item.name;
    })
    .filter(Boolean);
}

// Memfilter data berdasarkan pencarian dan tombol Aura
function getFilteredManga() {
  const keyword = searchInput.value.toLowerCase().trim();

  let filtered = allManga.filter(function (manga) {
    return getTitleText(manga).toLowerCase().includes(keyword);
  });

  if (selectedAura === "energy") {
    filtered = filtered.filter(function (manga) {
      const genres = getGenreNames(manga);

      return genres.includes("Action") || genres.includes("Adventure");
    });
  }

  if (selectedAura === "melancholy") {
    filtered = filtered.filter(function (manga) {
      const genres = getGenreNames(manga);

      return (
        genres.includes("Drama") ||
        genres.includes("Psychological") ||
        genres.includes("Tragedy")
      );
    });
  }

  if (selectedAura === "fantasy") {
    filtered = filtered.filter(function (manga) {
      return getGenreNames(manga).includes("Fantasy");
    });
  }

  if (selectedAura === "binge") {
    filtered = [...filtered]
      .sort(function (a, b) {
        return (b.members || 0) - (a.members || 0);
      })
      .slice(0, 8);
  }

  return filtered;
}

// Menentukan label jenis media
function getDisplayType(manga) {
  const types = {
    manga: "Manga",
    manhwa: "Manhwa",
    manhua: "Manhua",
  };

  return types[manga.type] || manga.type || "Manga";
}

// Membuat card berdasarkan data yang sudah diambil
function renderManga() {
  const filteredManga = getFilteredManga();

  if (filteredManga.length === 0) {
    mangaList.innerHTML = `
            <p class="rounded-xl bg-white-soft p-5">
                Tidak ada hasil. Coba kata kunci atau filter lain.
            </p>
        `;
    return;
  }

  const cards = filteredManga
    .map(function (manga) {
      const title = escapeHTML(
        manga.title_english ||
          manga.title ||
          manga.title_japanese ||
          "Judul tidak tersedia",
      );

      const description = escapeHTML(
        (manga.synopsis || "Sinopsis belum tersedia.").slice(0, 180),
      );

      const cover =
        manga.images?.webp?.large_image_url ||
        manga.images?.jpg?.large_image_url ||
        manga.images?.webp?.image_url ||
        manga.images?.jpg?.image_url;

      const score =
        typeof manga.score === "number" ? manga.score.toFixed(1) : "Belum ada";

      const genres = escapeHTML(getGenreNames(manga).slice(0, 3).join(" • "));

      const displayType = escapeHTML(getDisplayType(manga));
      const chapters = manga.chapters ?? "Belum diketahui";

      const pageUrl = escapeHTML(manga.url || "https://myanimelist.net/manga");

      let coverHTML;

      if (cover) {
        coverHTML = `
                <img
                    src="${escapeHTML(cover)}"
                    alt="Cover ${title}"
                    class="h-72 w-full object-cover"
                    loading="lazy">
            `;
      } else {
        coverHTML = `
                <div class="flex h-72 items-center justify-center
                    bg-sky p-4 text-center">
                    Cover tidak tersedia
                </div>
            `;
      }

      return `
            <article class="overflow-hidden rounded-2xl border bg-white-soft">
                ${coverHTML}

                <div class="p-5">
                    <p class="text-xs font-bold uppercase text-teal">
                        ${displayType}
                    </p>

                    <h2 class="mt-2 text-xl font-bold">
                        ${title}
                    </h2>

                    <p class="mt-2 text-sm font-semibold">
                        Skor: ${score}/10
                    </p>

                    <p class="mt-2 text-xs">
                        ${genres}
                    </p>

                    <p class="mt-3 text-sm leading-6">
                        ${description}
                    </p>

                    <p class="mt-3 text-xs">
                        Chapter: ${chapters}
                    </p>

                    <a
                        href="${pageUrl}"
                        target="_blank"
                        rel="noreferrer"
                        class="mt-4 inline-block font-bold text-teal underline">
                        Lihat detail di MyAnimeList →
                    </a>
                </div>
            </article>
        `;
    })
    .join("");

  mangaList.innerHTML = cards;
}

// EVENT 1: mencari judul secara real-time
searchInput.addEventListener("input", function () {
  renderManga();
});

// EVENT 2: mengambil ulang data dari API
reloadButton.addEventListener("click", function () {
  loadManga();
});

// EVENT 3: memilih jenis media
countryButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    selectedType = typeOptions[button.dataset.country] || "";

    countryButtons.forEach(function (item) {
      const active = item === button;

      item.setAttribute("aria-pressed", String(active));
      item.classList.toggle("bg-navy", active);
      item.classList.toggle("text-white-soft", active);
      item.classList.toggle("bg-white-soft", !active);
      item.classList.toggle("text-navy", !active);
    });

    loadManga();
  });
});

// EVENT 4: memilih filter Aura
auraButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    selectedAura = button.dataset.aura;

    auraButtons.forEach(function (item) {
      const active = item === button;

      item.setAttribute("aria-pressed", String(active));
      item.classList.toggle("bg-teal", active);
      item.classList.toggle("text-white-soft", active);
      item.classList.toggle("bg-white-soft", !active);
      item.classList.toggle("text-navy", !active);
    });

    // Filter menggunakan data yang sudah ada, tanpa Fetch baru
    renderManga();
  });
});

// Mengambil data pertama kali ketika halaman dibuka
loadManga();
