
const STORAGE_KEY = "unifind_admin_items";
const REPORTS_KEY = "unifind_reports";

// Default dashboard records
let items = [
    {
        id: 1,
        name: "Student ID Card",
        type: "Lost",
        location: "Library",
        status: "Pending"
    },
    {
        id: 2,
        name: "Black Backpack",
        type: "Found",
        location: "Cafeteria",
        status: "Pending"
    },
    {
        id: 3,
        name: "Mobile Phone",
        type: "Lost",
        location: "Classroom",
        status: "Approved"
    },
    {
        id: 4,
        name: "Notebook",
        type: "Found",
        location: "Main Building",
        status: "Resolved"
    }
];

// Load dashboard records and student reports
function loadItems() {
    try {
        const savedItems = localStorage.getItem(STORAGE_KEY);

        if (savedItems) {
            const parsedItems = JSON.parse(savedItems);

            if (Array.isArray(parsedItems)) {
                items = parsedItems;
            }
        }

        const reports = JSON.parse(
            localStorage.getItem(REPORTS_KEY) || "[]"
        );

        if (!Array.isArray(reports)) {
            throw new Error("Invalid student reports data");
        }

        reports.forEach(report => {
            const existingItem = items.find(
                item => String(item.id) === String(report.id)
            );

            if (existingItem) {
                existingItem.name = report.itemName;
                existingItem.type = report.itemType;
                existingItem.location = report.location;
                existingItem.description = report.description;
                existingItem.status = report.status || "Pending";
            } else {
                items.push({
                    id: report.id,
                    name: report.itemName,
                    type: report.itemType,
                    location: report.location,
                    description: report.description,
                    status: report.status || "Pending"
                });
            }
        });

        saveItems();

    } catch (error) {
        console.error("Could not load items:", error);
    }
}

// Save dashboard records
function saveItems() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

// Synchronize status changes with student reports
function syncStudentReports() {
    const reports = JSON.parse(
        localStorage.getItem(REPORTS_KEY) || "[]"
    );

    const updatedReports = reports.map(report => {
        const matchingItem = items.find(
            item => String(item.id) === String(report.id)
        );

        if (!matchingItem) {
            return report;
        }

        return {
            ...report,
            status: matchingItem.status
        };
    });

    localStorage.setItem(
        REPORTS_KEY,
        JSON.stringify(updatedReports)
    );
}

// Update dashboard statistics
function updateDashboard() {
    document.getElementById("totalItems").textContent =
        items.length;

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

    const reports = getReports();

    const search = document.getElementById("searchInput")
        .value.toLowerCase();

    const type = document.getElementById("typeFilter").value;
    const status = document.getElementById("statusFilter").value;

    const filteredItems = items.filter(item =>
        String(item.name).toLowerCase().includes(search) &&
        (type === "All" || item.type === type) &&
        (status === "All" || item.status === status)
    );

    filteredItems.forEach(item => {
        const row = document.createElement("tr");

        // Four data columns matching the HTML table
        const values = [
            item.name,
            item.type,
            item.location,
            item.status
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value ?? "";
            row.appendChild(cell);
        });

        // Action buttons
        const actions = document.createElement("td");

        if (item.status === "Pending") {
            actions.appendChild(
                createButton("Approve", () =>
                    changeStatus(item.id, "Approved")
                )
            );

            actions.appendChild(
                createButton("Reject", () =>
                    changeStatus(item.id, "Rejected")
                )
            );

        } else if (item.status === "Approved") {
            actions.appendChild(
                createButton("Resolve", () =>
                    changeStatus(item.id, "Resolved")
                )
            );
        }

        actions.appendChild(
            createButton("Delete", () => deleteItem(item.id))
        );

        row.appendChild(actions);
        table.appendChild(row);
    });

    document.getElementById("itemCount").textContent =
        filteredItems.length;

    document.getElementById("reportCount").textContent =
        items.length;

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
        String(item.id) === String(id)
            ? { ...item, status: newStatus }
            : item
    );

    saveItems();
    syncStudentReports();
    displayItems();
}

// Delete item
function deleteItem(id) {
    if (!confirm("Are you sure you want to delete this item?")) {
        return;
    }

    items = items.filter(
        item => String(item.id) !== String(id)
    );

    saveItems();
    syncStudentReports();
    displayItems();
}

// Start dashboard
document.addEventListener("DOMContentLoaded", function () {
    loadItems();

    document.getElementById("searchInput")
        .addEventListener("input", displayItems);

    document.getElementById("typeFilter")
        .addEventListener("change", displayItems);

    document.getElementById("statusFilter")
        .addEventListener("change", displayItems);

    displayItems();
});
