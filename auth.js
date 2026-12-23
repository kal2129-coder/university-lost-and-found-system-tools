
// UNIFIND AUTHENTICATION

// GET ADMIN ACCOUNTS
function getAdmins() {
    let admins = JSON.parse(localStorage.getItem("unifind_admins"));

    if (!admins) {
        admins = [
            {
                name: "Main Administrator",
                email: "admin@unifind.com",
                password: "admin123"
            }
        ];

        localStorage.setItem("unifind_admins", JSON.stringify(admins));
    }

    return admins;
}

// GET STUDENT ACCOUNTS
function getStudents() {
    return JSON.parse(localStorage.getItem("unifind_students")) || [];
}

// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;
        const message = document.getElementById("message");

        // CHECK ADMIN
        const admins = getAdmins();

        const admin = admins.find(a =>
            a.email.toLowerCase() === email &&
            a.password === password
        );

        if (admin) {
            sessionStorage.setItem("unifind_role", "admin");
            sessionStorage.setItem("unifind_admin", JSON.stringify(admin));

            window.location.href = "admin.html";
            return;
        }

        // CHECK STUDENT
        const students = getStudents();

        const student = students.find(s =>
            s.email.toLowerCase() === email &&
            s.password === password
        );

        if (student) {
            sessionStorage.setItem("unifind_role", "student");
            sessionStorage.setItem("unifind_student", JSON.stringify(student));

            window.location.href = "lost-found.html";
            return;
        }

        message.textContent = "Invalid email or password.";
        message.style.color = "red";
    });
}

// REGISTRATION
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const name = document.getElementById("fullname").value.trim();
        const studentId = document.getElementById("studentId").value.trim();
        const email = document.getElementById("email").value.trim().toLowerCase();
        const phone = document.getElementById("phone").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        const message = document.getElementById("message");

        if (password.length < 6) {
            message.textContent = "Password must contain at least 6 characters!";
            message.style.color = "red";
            return;
        }

        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match!";
            message.style.color = "red";
            return;
        }

        const students = getStudents();
        const admins = getAdmins();

        const emailExists =
            students.some(s => s.email.toLowerCase() === email) ||
            admins.some(a => a.email.toLowerCase() === email);

        const idExists = students.some(s => s.studentId === studentId);

        if (emailExists) {
            message.textContent = "This email is already registered!";
            message.style.color = "red";
            return;
        }

        if (idExists) {
            message.textContent = "This student ID is already registered!";
            message.style.color = "red";
            return;
        }

        students.push({
            name,
            studentId,
            email,
            phone,
            password
        });

        localStorage.setItem("unifind_students", JSON.stringify(students));

        message.textContent = "Registration successful! You can now login.";
        message.style.color = "green";

        registerForm.reset();
    });
}
