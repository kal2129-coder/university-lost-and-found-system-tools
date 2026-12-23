const STORAGE_KEY = "unifind_admin_items";
const REPORTS_KEY = "unifind_reports";

// Default dashboard records
let items = [
  {
    id: 1,
    name: "Student ID Card",
    type: "Lost",
    location: "Library",
    status: "Pending",
  },
  {
    id: 2,
    name: "Black Backpack",
    type: "Found",
    location: "Cafeteria",
    status: "Pending",
  },
  {
    id: 3,
    name: "Mobile Phone",
    type: "Lost",
    location: "Classroom",
    status: "Approved",
  },
  {
    id: 4,
    name: "Notebook",
    type: "Found",
    location: "Main Building",
    status: "Resolved",
  },
];

// Load dashboard records and student reports
function loadItems() {
    try {
        const savedItems = localStorage.getItem(STORAGE_KEY);
        if (savedItems) {
            items = JSON.parse(savedItems);
        }
    } catch (error) {
        console.error("Could not load saved items:", error);
    }
}

// Save dashboard records
function saveItems() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function updateDashboard() {
    document.getElementById("totalItems").textContent = items.length;
    document.getElementById("lostItems").textContent =
        items.filter(item => item.type === "Lost").length;
    document.getElementById("foundItems").textContent =
        items.filter(item => item.type === "Found").length;
    document.getElementById("pendingItems").textContent =
        items.filter(item => item.status === "Pending").length;
}

// Display items in dashboard
function displayItems() {
    const table = document.getElementById("itemsTable");
    if (!table) return;

    table.innerHTML = "";

    const search = document.getElementById("searchInput").value.toLowerCase();
    const type = document.getElementById("typeFilter").value;
    const status = document.getElementById("statusFilter").value;

    const filteredItems = items.filter(item =>
        item.name.toLowerCase().includes(search) &&
        (type === "All" || item.type === type) &&
        (status === "All" || item.status === status)
    );

  filteredItems.forEach((item) => {
    const row = document.createElement("tr");

        const values = [
            item.id,
            item.name,
            item.type,
            item.location,
            item.status
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actions = document.createElement("td");

        if (item.status === "Pending") {
            actions.appendChild(createButton("Approve", () =>
                changeStatus(item.id, "Approved")
            ));

            actions.appendChild(createButton("Reject", () =>
                changeStatus(item.id, "Rejected")
            ));
        } else if (item.status === "Approved") {
            actions.appendChild(createButton("Resolve", () =>
                changeStatus(item.id, "Resolved")
            ));
        }

        actions.appendChild(createButton("Delete", () =>
            deleteItem(item.id)
        ));

    row.appendChild(actions);
    table.appendChild(row);
  });

  document.getElementById("itemCount").textContent = filteredItems.length;

  document.getElementById("reportCount").textContent = items.length;

  updateDashboard();
}

// Create buttons
function createButton(label, action) {
    const button = document.createElement("button");
    button.textContent = label;
    button.addEventListener("click", action);
    return button;
}

// Change item status
function changeStatus(id, newStatus) {
    items = items.map(item =>
        item.id === id ? { ...item, status: newStatus } : item
    );

    saveItems();
    displayItems();
}

// Delete item
function deleteItem(id) {
  if (!confirm("Are you sure you want to delete this item?")) {
    return;
  }

    items = items.filter(item => item.id !== id);
    saveItems();
    displayItems();
}

// Start dashboard
document.addEventListener("DOMContentLoaded", function () {
  loadItems();

    document.getElementById("searchInput").addEventListener("input", displayItems);
    document.getElementById("typeFilter").addEventListener("change", displayItems);
    document.getElementById("statusFilter").addEventListener("change", displayItems);

  displayItems();
});
