
// ==========================================
// UNIFIND AUTHENTICATION SYSTEM
// STUDENT + ADMIN
// ==========================================

const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");

// ==========================================
// ADMIN ACCOUNTS
// ==========================================

function getAdmins() {
    try {
        let admins = JSON.parse(
            localStorage.getItem("unifind_admins")
        );

        if (!Array.isArray(admins)) {
            admins = [];
        }

        if (admins.length === 0) {
            admins = [{
                name: "Main Administrator",
                email: "admin@unifind.com",
                password: "admin123"
            }];

            saveAdmins(admins);
        }

        return admins;

    } catch (error) {
        console.error("Admin storage error:", error);
        return [];
    }
}

function saveAdmins(admins) {
    localStorage.setItem(
        "unifind_admins",
        JSON.stringify(admins)
    );
}

// Initialize administrator accounts
getAdmins();

// ==========================================
// STUDENT ACCOUNTS
// ==========================================

function getStudents() {
    try {
        const students = JSON.parse(
            localStorage.getItem("unifind_students")
        );

        return Array.isArray(students) ? students : [];

    } catch (error) {
        return [];
    }
}

function saveStudents(students) {
    localStorage.setItem(
        "unifind_students",
        JSON.stringify(students)
    );
}

// ==========================================
// STUDENT REGISTRATION
// ==========================================

if (registerForm) {

    registerForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const fullname =
            document.getElementById("fullname").value.trim();

        const studentId =
            document.getElementById("studentId").value.trim();

        const email =
            document.getElementById("email").value.trim().toLowerCase();

        const phone =
            document.getElementById("phone").value.trim();

        const password =
            document.getElementById("password").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;

        const message =
            document.getElementById("message");

        const students = getStudents();
        const admins = getAdmins();

        if (
            !fullname ||
            !studentId ||
            !email ||
            !phone ||
            !password ||
            !confirmPassword
        ) {
            showMessage(message, "Please fill in all fields.", "red");
            return;
        }

        if (password.length < 6) {
            showMessage(
                message,
                "Password must contain at least 6 characters!",
                "red"
            );
            return;
        }

        if (password !== confirmPassword) {
            showMessage(
                message,
                "Passwords do not match!",
                "red"
            );
            return;
        }

        const emailExists =
            students.some(student =>
                student.email.toLowerCase() === email
            ) ||
            admins.some(admin =>
                admin.email.toLowerCase() === email
            );

        const studentIdExists = students.some(
            student => student.studentId === studentId
        );

        if (emailExists || studentIdExists) {
            showMessage(
                message,
                "Email or Student ID already registered!",
                "red"
            );
            return;
        }

        students.push({
            fullname,
            studentId,
            email,
            phone,
            password
        });

        saveStudents(students);

        showMessage(
            message,
            "Registration successful! Redirecting to login...",
            "green"
        );

        registerForm.reset();

        setTimeout(function() {
            window.location.href = "login.html";
        }, 1500);

    });
}

// ==========================================
// LOGIN SYSTEM
// ADMIN + STUDENT
// ==========================================

if (loginForm) {

    loginForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const email =
            document.getElementById("email").value.trim().toLowerCase();

        const password =
            document.getElementById("password").value;

        const message =
            document.getElementById("message");

        // Clear previous sessions
        sessionStorage.removeItem("unifind_admin");
        sessionStorage.removeItem("unifind_logged_in");
        sessionStorage.removeItem("unifind_role");

        // ==================================
        // ADMIN LOGIN
        // ==================================

        const admins = getAdmins();

        const admin = admins.find(account =>
            account.email.trim().toLowerCase() === email &&
            account.password === password
        );

        if (admin) {

            sessionStorage.setItem(
                "unifind_role",
                "admin"
            );

            sessionStorage.setItem(
                "unifind_admin",
                JSON.stringify({
                    name: admin.name,
                    email: admin.email
                })
            );

            showMessage(
                message,
                "Admin login successful! Opening dashboard...",
                "green"
            );

            setTimeout(function() {
                window.location.href = "admin.html";
            }, 700);

            return;
        }

        // ==================================
        // STUDENT LOGIN
        // ==================================

        const students = getStudents();

        const student = students.find(account =>
            account.email.trim().toLowerCase() === email &&
            account.password === password
        );

        if (student) {

            sessionStorage.setItem(
                "unifind_role",
                "student"
            );

            sessionStorage.setItem(
                "unifind_logged_in",
                JSON.stringify({
                    fullname: student.fullname,
                    studentId: student.studentId,
                    email: student.email
                })
            );

            showMessage(
                message,
                "Login successful! Opening student page...",
                "green"
            );

            setTimeout(function() {
                window.location.href = "lost-found.html";
            }, 700);

            return;
        }

        showMessage(
            message,
            "Invalid email or password!",
            "red"
        );

    });
}

// ==========================================
// MESSAGE HELPER
// ==========================================

function showMessage(element, message, color) {

    if (!element) return;

    element.textContent = message;
    element.style.color = color;

}