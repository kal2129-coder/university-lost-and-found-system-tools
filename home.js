const recentItemsContainer = document.getElementById("recentItems");

function escapeHomeText(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[character],
  );
}

function displayRecentItems() {
  const reports = JSON.parse(localStorage.getItem("unifind_reports") || "[]");

  if (!reports.length) {
    recentItemsContainer.innerHTML =
      '<p class="empty-message">No reported items to display yet.</p>';
    return;
  }

  recentItemsContainer.innerHTML = reports
    .slice(-3)
    .reverse()
    .map(
      (item) => `
        <div class="recent-card">
            <span class="item-type">${escapeHomeText(item.itemType)}</span>
            <h3>${escapeHomeText(item.itemName)}</h3>
            <p><strong>Location:</strong> ${escapeHomeText(item.location)}</p>
            <p><strong>Status:</strong> ${escapeHomeText(item.status)}</p>
        </div>
    `,
    )
    .join("");
}

function searchItems() {
  const search = document.getElementById("homeSearch").value.trim();

  window.location.href =
    "lost-found.html" + (search ? "?search=" + encodeURIComponent(search) : "");
}

displayRecentItems();
