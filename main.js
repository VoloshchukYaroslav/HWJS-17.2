const API_KEY = "55010953-7899fac2530195d973c03a6fd";
const BASE_URL = "https://pixabay.com/api/";

const PER_PAGE = 12;
let currentPage = 1;
let totalPages = null;
let isLoading = false;
let hasMore = true;

const gallery = document.getElementById("gallery");
const loadBtn = document.getElementById("loadBtn");
const loadWrapper = document.getElementById("loadWrapper");
const messageDiv = document.getElementById("message");

function showMsg(text, isError = false) {
  messageDiv.textContent = text;
  messageDiv.className = isError ? "message error" : "message";
  if (!isError) {
    setTimeout(() => {
      if (messageDiv.textContent === text) messageDiv.textContent = "";
    }, 2500);
  }
}

function setLoading(loading) {
  isLoading = loading;
  if (loading) {
    loadBtn.disabled = true;
    loadBtn.innerHTML = '<span class="loader"></span> Завантаження...';
  } else {
    loadBtn.disabled = false;
    loadBtn.innerHTML = "Завантажити ще";
  }
}

async function fetchEditorsChoice(page) {
  const params = new URLSearchParams({
    key: API_KEY,
    editors_choice: "true",
    per_page: PER_PAGE,
    page: page,
    safesearch: "true",
    image_type: "photo",
  });
  const res = await fetch(`${BASE_URL}?${params}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}

function renderImages(images, append = true) {
  if (!images.length) return;
  const html = images
    .map(
      (img) => `
    <li>
      <img src="${img.webformatURL}" alt="${escapeHtml(img.tags || "image")}" loading="lazy">
    </li>
  `,
    )
    .join("");
  if (append) {
    gallery.insertAdjacentHTML("beforeend", html);
  } else {
    gallery.innerHTML = html;
  }
}

function escapeHtml(str) {
  return str.replace(/[&<>]/g, function (m) {
    if (m === "&") return "&amp;";
    if (m === "<") return "&lt;";
    if (m === ">") return "&gt;";
    return m;
  });
}

async function loadMore() {
  if (isLoading || !hasMore) return;
  setLoading(true);
  showMsg("");

  try {
    const data = await fetchEditorsChoice(currentPage);
    const hits = data.hits || [];
    const totalHits = data.totalHits || 0;
    totalPages = Math.ceil(totalHits / PER_PAGE);

    if (currentPage === 1 && hits.length === 0) {
      showMsg("Немає зображень у добірці Editor's Choice", true);
      hasMore = false;
      loadWrapper.style.display = "none";
      setLoading(false);
      return;
    }

    renderImages(hits, currentPage !== 1);

    if (currentPage >= totalPages || hits.length < PER_PAGE) {
      hasMore = false;
      loadWrapper.style.display = "none";
      showMsg("✨ Всі зображення завантажено ✨");
    } else {
      hasMore = true;
      loadWrapper.style.display = "flex";
    }
    currentPage++;
  } catch (err) {
    console.error(err);
    showMsg("Помилка завантаження. Перевірте ключ або з'єднання.", true);
    hasMore = false;
    loadWrapper.style.display = "none";
  } finally {
    setLoading(false);
  }
}

loadBtn.addEventListener("click", loadMore);
loadMore();
