const grid = document.getElementById("internship-grid");
const searchInput = document.getElementById("search-input");
const domainFilter = document.getElementById("domain-filter");
const resetBtn = document.getElementById("reset-btn");
const statusBar = document.getElementById("results-status");
const emptyState = document.getElementById("empty-state");
const errorState = document.getElementById("error-state");
const errorMessage = document.getElementById("error-message");
const retryBtn = document.getElementById("retry-btn");
const clearEmptyBtn = document.getElementById("clear-empty-btn");

const modal = document.getElementById("detail-modal");
const modalId = document.getElementById("modal-id");
const modalTitle = document.getElementById("modal-title");
const modalMeta = document.getElementById("modal-meta");
const modalSkills = document.getElementById("modal-skills");
const closeModalBtn = document.getElementById("close-modal-btn");
const modalDoneBtn = document.getElementById("modal-done-btn");

let allInternships = [];

async function loadInternships() {
  errorState.hidden = true;
  emptyState.hidden = true;
  statusBar.textContent = "Loading internships...";

  try {
    const response = await fetch("./internships.json");
    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}`);
    }

    const data = await response.json();
    if (!data || !Array.isArray(data.internships)) {
      throw new Error("Invalid internship data format.");
    }

    allInternships = data.internships;
    populateDomainFilter(allInternships);
    applyFilters();
  } catch (err) {
    allInternships = [];
    grid.innerHTML = "";
    statusBar.textContent = "Failed to load internships.";
    errorMessage.textContent = `Could not load internship records (${err.message}).`;
    errorState.hidden = false;
  }
}

function populateDomainFilter(items) {
  const domains = [...new Set(items.map((item) => item.domain))].sort();
  domainFilter.innerHTML = '<option value="all">All Domains</option>';

  domains.forEach((domain) => {
    const option = document.createElement("option");
    option.value = domain;
    option.textContent = domain;
    domainFilter.appendChild(option);
  });
}

function createInternshipCard(item) {
  const article = document.createElement("article");
  article.className = "card";

  const openingLabel = item.openings === 1 ? "1 opening" : `${item.openings} openings`;

  article.innerHTML = `
    <div class="card-top">
      <span class="badge">${item.domain}</span>
      <span class="mode-badge">${item.mode}</span>
    </div>
    <h2>${item.title}</h2>
    <p class="card-meta">${item.location} &bull; ID: ${item.id}</p>
    <ul class="skill-list" aria-label="Skills required">
      ${item.skills.map((skill) => `<li>${skill}</li>`).join("")}
    </ul>
    <div class="card-footer">
      <span class="openings">${openingLabel}</span>
      <button type="button" class="btn-primary view-btn">View Details</button>
    </div>
  `;

  article.querySelector(".view-btn").addEventListener("click", () => openModal(item));
  return article;
}

function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedDomain = domainFilter.value;

  const filtered = allInternships.filter((item) => {
    const matchesDomain = selectedDomain === "all" || item.domain === selectedDomain;
    const searchableText = [
      item.id,
      item.title,
      item.domain,
      item.mode,
      item.location,
      ...item.skills
    ]
      .join(" ")
      .toLowerCase();

    const matchesQuery = query === "" || searchableText.includes(query);
    return matchesDomain && matchesQuery;
  });

  renderInternships(filtered);
}

function renderInternships(items) {
  grid.innerHTML = "";
  errorState.hidden = true;

  if (items.length === 0) {
    emptyState.hidden = false;
    statusBar.textContent = `Showing 0 of ${allInternships.length} internships.`;
    return;
  }

  emptyState.hidden = true;
  const fragment = document.createDocumentFragment();
  items.forEach((item) => fragment.appendChild(createInternshipCard(item)));
  grid.appendChild(fragment);

  statusBar.textContent = `Showing ${items.length} of ${allInternships.length} internships.`;
}

function resetFilters() {
  searchInput.value = "";
  domainFilter.value = "all";
  applyFilters();
  searchInput.focus();
}

function openModal(item) {
  modalId.textContent = `${item.id} • ${item.domain}`;
  modalTitle.textContent = item.title;
  modalMeta.textContent = `${item.mode} • ${item.location} • ${item.openings} ${
    item.openings === 1 ? "opening" : "openings"
  }`;
  modalSkills.innerHTML = item.skills.map((skill) => `<li>${skill}</li>`).join("");
  modal.showModal();
}

function closeModal() {
  modal.close();
}

searchInput.addEventListener("input", applyFilters);
domainFilter.addEventListener("change", applyFilters);
resetBtn.addEventListener("click", resetFilters);
clearEmptyBtn.addEventListener("click", resetFilters);
retryBtn.addEventListener("click", loadInternships);
closeModalBtn.addEventListener("click", closeModal);
modalDoneBtn.addEventListener("click", closeModal);

modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});

loadInternships();
