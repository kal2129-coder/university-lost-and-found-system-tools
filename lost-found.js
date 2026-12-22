
const form = document.getElementById("itemForm");
const itemsList = document.getElementById("itemsList");

const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const locationFilter = document.getElementById("locationFilter");
const statusFilter = document.getElementById("statusFilter");
const clearFilters = document.getElementById("clearFilters");
const resultCount = document.getElementById("resultCount");

const STORAGE_KEY = "unifind_reports";

let reports = [];

function loadReports() {
    try {
        const savedReports = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        reports = Array.isArray(savedReports) ? savedReports : [];
    } catch (error) {
        console.error("Could not load reports:", error);
        reports = [];
    }
}

function saveReports() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
}

function displayReports() {
    itemsList.innerHTML = "";

    const searchText = searchInput.value.trim().toLowerCase();
    const selectedType = typeFilter.value;
    const selectedLocation = locationFilter.value.trim().toLowerCase();
    const selectedStatus = statusFilter.value;

    const filteredReports = reports.filter(report => {
        const matchesSearch =
            String(report.itemName || "").toLowerCase().includes(searchText) ||
            String(report.description || "").toLowerCase().includes(searchText);

        const matchesType =
            selectedType === "All" || report.itemType === selectedType;

        const matchesLocation =
            String(report.location || "").toLowerCase().includes(selectedLocation);

        const matchesStatus =
            selectedStatus === "All" || report.status === selectedStatus;

        return matchesSearch &&
            matchesType &&
            matchesLocation &&
            matchesStatus;
    });

    resultCount.textContent =
        `Showing ${filteredReports.length} of ${reports.length} items`;

    if (filteredReports.length === 0) {
        itemsList.innerHTML = "<p>No matching reports found.</p>";
        return;
    }

    filteredReports.forEach(report => {
        const card = document.createElement("div");
        card.className = "item-card";

        const heading = document.createElement("h3");
        heading.textContent = report.itemName;

        const type = document.createElement("p");
        type.textContent = "Type: " + report.itemType;

        const location = document.createElement("p");
        location.textContent = "Location: " + report.location;

        const description = document.createElement("p");
        description.textContent = "Description: " + report.description;

        const status = document.createElement("p");
        status.textContent = "Status: " + (report.status || "Pending");

        card.append(heading, type, location, description, status);
        itemsList.appendChild(card);
    });
}

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const report = {
        id: Date.now(),
        itemName: document.getElementById("itemName").value.trim(),
        itemType: document.getElementById("itemType").value,
        location: document.getElementById("location").value.trim(),
        description: document.getElementById("description").value.trim(),
        status: "Pending"
    };

    if (
        !report.itemName ||
        !report.itemType ||
        !report.location ||
        !report.description
    ) {
        alert("Please complete all fields.");
        return;
    }

    reports.push(report);

    saveReports();
    displayReports();

    form.reset();

    alert("Your report was submitted successfully!");
});

searchInput.addEventListener("input", displayReports);
typeFilter.addEventListener("change", displayReports);
locationFilter.addEventListener("input", displayReports);
statusFilter.addEventListener("change", displayReports);

clearFilters.addEventListener("click", function() {
    searchInput.value = "";
    typeFilter.value = "All";
    locationFilter.value = "";
    statusFilter.value = "All";

    displayReports();
});

loadReports();
displayReports();
