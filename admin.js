
// ==========================================
// UNIFIND ADMIN DASHBOARD
// ==========================================


// ==========================================
// 1. ADMIN AUTHENTICATION
// ==========================================

let currentAdmin = null;

try {
    currentAdmin = JSON.parse(
        sessionStorage.getItem("unifind_admin")
    );
} catch (error) {
    currentAdmin = null;
}

if (
    sessionStorage.getItem("unifind_role") !== "admin" ||
    !currentAdmin ||
    !currentAdmin.email ||
    !currentAdmin.name
) {
    sessionStorage.removeItem("unifind_admin");
    sessionStorage.removeItem("unifind_role");

    window.location.replace("login.html");

    throw new Error("Admin authentication required.");
}


// ==========================================
// 2. ADMIN PROFILE
// ==========================================

const adminName = document.getElementById("adminName");
const welcomeName = document.getElementById("welcomeName");
const adminAvatar = document.querySelector(".admin-avatar");

if (adminName) {
    adminName.textContent = currentAdmin.name;
}

if (welcomeName) {
    welcomeName.textContent = currentAdmin.name;
}

if (adminAvatar) {
    adminAvatar.textContent =
        currentAdmin.name.charAt(0).toUpperCase();
}


// ==========================================
// 3. LOGOUT
// ==========================================

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {

        sessionStorage.removeItem("unifind_admin");
        sessionStorage.removeItem("unifind_role");

        window.location.replace("login.html");

    });
}


// ==========================================
// 4. STORAGE FUNCTIONS
// ==========================================

function getAdmins() {
    try {
        return JSON.parse(
            localStorage.getItem("unifind_admins")
        ) || [];
    } catch (error) {
        return [];
    }
}

function saveAdmins(admins) {
    localStorage.setItem(
        "unifind_admins",
        JSON.stringify(admins)
    );
}

function getReports() {
    try {
        return JSON.parse(
            localStorage.getItem("unifind_reports")
        ) || [];
    } catch (error) {
        return [];
    }
}

function saveReports(reports) {
    localStorage.setItem(
        "unifind_reports",
        JSON.stringify(reports)
    );
}


// ==========================================
// 5. MANAGE ADMINISTRATORS
// ==========================================

const adminForm = document.getElementById("adminForm");
const adminsTable = document.getElementById("adminsTable");


// DISPLAY ADMINISTRATORS

function displayAdmins() {

    if (!adminsTable) return;

    const admins = getAdmins();

    const adminCount = document.getElementById("adminCount");

    adminsTable.innerHTML = "";

    if (adminCount) {
        adminCount.textContent =
            admins.length + " Administrators";
    }

    if (admins.length === 0) {

        adminsTable.innerHTML = `
            <tr>
                <td colspan="3">
                    No administrators found.
                </td>
            </tr>
        `;

        return;
    }

    admins.forEach((admin, index) => {

        const isCurrentAdmin =
            admin.email &&
            admin.email.toLowerCase() ===
            currentAdmin.email.toLowerCase();

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(admin.name || "Unnamed")}</td>

            <td>${escapeHTML(admin.email || "No email")}</td>

            <td>
                ${
                    isCurrentAdmin
                        ? `<span class="current-admin-label">You</span>`
                        : `
                            <button
                                type="button"
                                class="delete-btn"
                                data-admin-index="${index}">
                                Delete
                            </button>
                        `
                }
            </td>
        `;

        adminsTable.appendChild(row);

    });
}


// CREATE ADMINISTRATOR

if (adminForm) {

    adminForm.addEventListener("submit", function (e) {

        e.preventDefault();

        const name = document
            .getElementById("newAdminName")
            .value.trim();

        const email = document
            .getElementById("newAdminEmail")
            .value.trim()
            .toLowerCase();

        const password = document
            .getElementById("newAdminPassword")
            .value;

        const confirmPassword = document
            .getElementById("confirmAdminPassword")
            .value;

        const message =
            document.getElementById("adminMessage");

        const admins = getAdmins();

        let students = [];

        try {
            students = JSON.parse(
                localStorage.getItem("unifind_students")
            ) || [];
        } catch (error) {
            students = [];
        }

        if (!name || !email || !password || !confirmPassword) {

            showMessage(
                message,
                "Please fill in all fields.",
                "red"
            );

            return;
        }

        if (password.length < 6) {

            showMessage(
                message,
                "Password must contain at least 6 characters.",
                "red"
            );

            return;
        }

        if (password !== confirmPassword) {

            showMessage(
                message,
                "Passwords do not match.",
                "red"
            );

            return;
        }

        const adminExists = admins.some(admin =>
            admin.email &&
            admin.email.toLowerCase() === email
        );

        const studentExists = students.some(student =>
            student.email &&
            student.email.toLowerCase() === email
        );

        if (adminExists || studentExists) {

            showMessage(
                message,
                "This email is already registered.",
                "red"
            );

            return;
        }

        const newAdmin = {
            name: name,
            email: email,
            password: password
        };

        admins.push(newAdmin);

        saveAdmins(admins);

        showMessage(
            message,
            "Administrator created successfully!",
            "green"
        );

        adminForm.reset();

        displayAdmins();

    });

}


// DELETE ADMINISTRATOR

if (adminsTable) {

    adminsTable.addEventListener("click", function (e) {

        const button = e.target.closest(
            "button[data-admin-index]"
        );

        if (!button) return;

        const index = Number(button.dataset.adminIndex);

        const admins = getAdmins();

        if (!admins[index]) return;

        if (
            admins[index].email.toLowerCase() ===
            currentAdmin.email.toLowerCase()
        ) {

            alert("You cannot delete your own account.");

            return;
        }

        const confirmed = confirm(
            "Are you sure you want to delete this administrator?"
        );

        if (!confirmed) return;

        admins.splice(index, 1);

        saveAdmins(admins);

        displayAdmins();

    });

}


// ==========================================
// 6. MANAGE STUDENT REPORTS
// ==========================================

const itemsTable = document.getElementById("itemsTable");


// DISPLAY REPORTS

function displayReports() {

    if (!itemsTable) return;

    const reports = getReports();

    const searchInput =
        document.getElementById("searchInput");

    const typeFilter =
        document.getElementById("typeFilter");

    const statusFilter =
        document.getElementById("statusFilter");

    const search = searchInput
        ? searchInput.value.toLowerCase().trim()
        : "";

    // IMPORTANT:
    // Your HTML uses empty values for All Types and All Statuses.

    const type = typeFilter
        ? typeFilter.value || "all"
        : "all";

    const status = statusFilter
        ? statusFilter.value || "all"
        : "all";


    // FILTER REPORTS

    const filteredReports = reports
        .map((report, index) => ({
            ...report,
            originalIndex: index
        }))
        .filter(report => {

            const itemName = String(
                report.itemName || report.item || ""
            ).toLowerCase();

            const location = String(
                report.location || ""
            ).toLowerCase();

            const matchesSearch =
                itemName.includes(search) ||
                location.includes(search);

            const matchesType =
                type === "all" ||
                report.type === type;

            const matchesStatus =
                status === "all" ||
                (report.status || "Pending") === status;

            return (
                matchesSearch &&
                matchesType &&
                matchesStatus
            );

        });


    // CLEAR TABLE

    itemsTable.innerHTML = "";


    // NO REPORTS

    if (filteredReports.length === 0) {

        itemsTable.innerHTML = `
            <tr>
                <td colspan="5">
                    No reports found.
                </td>
            </tr>
        `;

    }


    // DISPLAY EACH REPORT

    filteredReports.forEach(report => {

        const index = report.originalIndex;

        const itemName =
            report.itemName ||
            report.item ||
            "Unnamed item";

        const currentStatus =
            report.status || "Pending";

        const row = document.createElement("tr");

        row.innerHTML = `

            <td>
                ${escapeHTML(itemName)}
            </td>

            <td>
                ${escapeHTML(report.type || "N/A")}
            </td>

            <td>
                ${escapeHTML(report.location || "N/A")}
            </td>

            <td>
                <span class="status-badge status-${escapeHTML(
                    currentStatus.toLowerCase()
                )}">
                    ${escapeHTML(currentStatus)}
                </span>
            </td>

            <td class="action-buttons">

                <button
                    type="button"
                    class="approve-btn"
                    data-action="approve"
                    data-index="${index}">
                    Approve
                </button>

                <button
                    type="button"
                    class="reject-btn"
                    data-action="reject"
                    data-index="${index}">
                    Reject
                </button>

                <button
                    type="button"
                    class="resolve-btn"
                    data-action="resolve"
                    data-index="${index}">
                    Resolve
                </button>

                <button
                    type="button"
                    class="delete-btn"
                    data-action="delete"
                    data-index="${index}">
                    Delete
                </button>

            </td>

        `;

        itemsTable.appendChild(row);

    });


    // UPDATE STATISTICS

    updateDashboardCounts(reports, filteredReports);

}


// ==========================================
// 7. DASHBOARD STATISTICS
// ==========================================

function updateDashboardCounts(reports, filteredReports) {

    const totalItems =
        document.getElementById("totalItems");

    const lostItems =
        document.getElementById("lostItems");

    const foundItems =
        document.getElementById("foundItems");

    const pendingItems =
        document.getElementById("pendingItems");

    const reportCount =
        document.getElementById("reportCount");

    const itemCount =
        document.getElementById("itemCount");


    const total = reports.length;

    const lost = reports.filter(
        report => report.type === "Lost"
    ).length;

    const found = reports.filter(
        report => report.type === "Found"
    ).length;

    const pending = reports.filter(
        report => (report.status || "Pending") === "Pending"
    ).length;


    if (totalItems) {
        totalItems.textContent = total;
    }

    if (lostItems) {
        lostItems.textContent = lost;
    }

    if (foundItems) {
        foundItems.textContent = found;
    }

    if (pendingItems) {
        pendingItems.textContent = pending;
    }

    if (reportCount) {
        reportCount.textContent = total + " Reports";
    }

    if (itemCount) {
        itemCount.textContent =
            "Showing " + filteredReports.length + " reports";
    }

}


// ==========================================
// 8. REPORT ACTION BUTTONS
// ==========================================

if (itemsTable) {

    itemsTable.addEventListener("click", function (e) {

        const button = e.target.closest(
            "button[data-action]"
        );

        if (!button) return;

        const action = button.dataset.action;

        const index = Number(button.dataset.index);

        const reports = getReports();

        if (!reports[index]) return;


        // DELETE REPORT

        if (action === "delete") {

            const confirmed = confirm(
                "Are you sure you want to delete this report?"
            );

            if (!confirmed) return;

            reports.splice(index, 1);

        }

        // APPROVE, REJECT OR RESOLVE

        else {

            const statuses = {
                approve: "Approved",
                reject: "Rejected",
                resolve: "Resolved"
            };

            if (!statuses[action]) return;

            reports[index].status = statuses[action];

        }


        // SAVE CHANGES

        saveReports(reports);

        // REFRESH DASHBOARD

        displayReports();

    });

}


// ==========================================
// 9. SEARCH AND FILTER EVENTS
// ==========================================

const filterElements = [
    "searchInput",
    "typeFilter",
    "statusFilter"
];

filterElements.forEach(id => {

    const element = document.getElementById(id);

    if (element) {

        element.addEventListener(
            "input",
            displayReports
        );

        element.addEventListener(
            "change",
            displayReports
        );

    }

});


// ==========================================
// 10. HELPER FUNCTIONS
// ==========================================

function showMessage(element, message, color) {

    if (!element) return;

    element.textContent = message;

    element.style.color = color;

}


function escapeHTML(value) {

    return String(value).replace(
        /[&<>"']/g,
        function (character) {

            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            };

            return entities[character];

        }
    );

}


// ==========================================
// 11. SIDEBAR NAVIGATION
// ==========================================

const sidebarLinks = document.querySelectorAll(
    ".sidebar-nav a"
);

sidebarLinks.forEach(link => {

    link.addEventListener("click", function () {

        sidebarLinks.forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");

    });

});


// ==========================================
// 12. LOAD ADMIN DASHBOARD
// ==========================================

displayAdmins();

displayReports();

