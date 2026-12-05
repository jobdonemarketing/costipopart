let artworks = [];
let filtered = [];
let currentIndex = 0;
const grid = document.getElementById("gallery-grid");
const lightbox = document.getElementById("lightbox");
const imageEl = document.getElementById("lightbox-image");
const titleEl = document.getElementById("lightbox-title");
const metaEl = document.getElementById("lightbox-meta");

async function initGallery() {
  try {
    const response = await fetch("data/artworks.json");
    artworks = await response.json();
    filtered = artworks.slice();
    document.getElementById("all-count").textContent = artworks.length;
    document.getElementById("visible-count").textContent = artworks.length;
    document.getElementById("year").textContent = new Date().getFullYear();
    renderGallery();
  } catch (error) {
    grid.innerHTML = '<p class="empty-state">The gallery could not be loaded. Please check that the data/artworks.json file is present.</p>';
  }
}

function renderGallery() {
  grid.innerHTML = "";
  document.getElementById("visible-count").textContent = filtered.length;
  if (!filtered.length) {
    grid.innerHTML = '<p class="empty-state">No works match that search.</p>';
    return;
  }
  const fragment = document.createDocumentFragment();
  filtered.forEach((work, index) => {
    const card = document.createElement("button");
    card.className = "art-card";
    card.type = "button";
    card.setAttribute("aria-label", `View ${work.title}`);
    card.innerHTML = `<div class="art-image"><img src="${work.image}" alt="${work.title}" loading="lazy" decoding="async"></div><div class="art-caption"><strong>${work.title}</strong><span>${work.category}</span></div>`;
    card.addEventListener("click", () => openArtwork(index));
    fragment.appendChild(card);
  });
  grid.appendChild(fragment);
}

function applyFilters() {
  const active = document.querySelector(".filter.active")?.dataset.filter || "All";
  const query = document.getElementById("gallery-search").value.trim().toLowerCase();
  filtered = artworks.filter(work => {
    const categoryMatch = active === "All" || work.category === active;
    const searchMatch = `${work.title} ${work.category} ${work.medium} ${work.year}`.toLowerCase().includes(query);
    return categoryMatch && searchMatch;
  });
  renderGallery();
}

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    applyFilters();
  });
});
document.getElementById("gallery-search").addEventListener("input", applyFilters);

function openArtwork(index) {
  currentIndex = index;
  updateLightbox();
  lightbox.showModal();
}
function updateLightbox() {
  const work = filtered[currentIndex];
  if (!work) return;
  imageEl.src = work.image;
  imageEl.alt = work.title;
  titleEl.textContent = work.title;
  const details = [work.year, work.medium, work.dimensions].filter(Boolean);
  metaEl.textContent = details.length ? details.join(" · ") : work.category;
  document.getElementById("lightbox-counter").textContent = `${String(currentIndex + 1).padStart(3,"0")} / ${String(filtered.length).padStart(3,"0")}`;
}
function moveLightbox(direction) {
  if (!filtered.length) return;
  currentIndex = (currentIndex + direction + filtered.length) % filtered.length;
  updateLightbox();
}
document.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
document.querySelector(".lightbox-prev").addEventListener("click", () => moveLightbox(-1));
document.querySelector(".lightbox-next").addEventListener("click", () => moveLightbox(1));
lightbox.addEventListener("click", event => { if (event.target === lightbox) lightbox.close(); });
document.addEventListener("keydown", event => {
  if (!lightbox.open) return;
  if (event.key === "ArrowLeft") moveLightbox(-1);
  if (event.key === "ArrowRight") moveLightbox(1);
});
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
menuToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));
initGallery();
