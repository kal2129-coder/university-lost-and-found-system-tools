
const form = document.getElementById("itemForm");
const itemsList = document.getElementById("itemsList");

let reports = JSON.parse(localStorage.getItem("unifind_reports")) || [];

function saveReports() {
    localStorage.setItem("unifind_reports", JSON.stringify(reports));
}

function displayReports() {
    itemsList.innerHTML = "";

    if (reports.length === 0) {
        itemsList.innerHTML = "<p>No reports available yet.</p>";
        return;
    }

    reports.forEach(report => {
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
        status.textContent = "Status: " + report.status;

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

    if (!report.itemName || !report.itemType ||
        !report.location || !report.description) {
        alert("Please complete all fields.");
        return;
    }

    reports.push(report);
    saveReports();
    displayReports();

    form.reset();
    alert("Your report was submitted successfully!");
});

displayReports();
