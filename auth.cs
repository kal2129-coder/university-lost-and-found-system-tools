// UNIFIND AUTHENTICATION

const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");

// Get registered students
function getStudents() {
    return JSON.parse(localStorage.getItem("unifind_students"))  [];
}

// Save students
function saveStudents(students) {
    localStorage.setItem("unifind_students", JSON.stringify(students));
}

// REGISTRATION
if (registerForm) {
    registerForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const fullname = document.getElementById("fullname").value.trim();
        const studentId = document.getElementById("studentId").value.trim();
        const email = document.getElementById("email").value.trim().toLowerCase();
        const phone = document.getElementById("phone").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const message = document.getElementById("message");

        if (password.length < 6) {
            message.style.color = "red";
            message.textContent = "Password must contain at least 6 characters!";
            return;
        }

        if (password !== confirmPassword) {
            message.style.color = "red";
            message.textContent = "Passwords do not match!";
            return;
        }

        const students = getStudents();

        const existingStudent = students.find(student =>
            student.email === email  student.studentId === studentId
        );

        if (existingStudent) {
            message.style.color = "red";
            message.textContent = "Email or Student ID already registered!";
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

        message.style.color = "green";
        message.textContent = "Registration successful! Redirecting to login...";

        registerForm.reset();

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1500);
    });
}

// LOGIN
if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;
        const message = document.getElementById("message");

        const students = getStudents();

        const student = students.find(student =>
            student.email === email && student.password === password
        );

        if (!student) {
            message.style.color = "red";
            message.textContent = "Invalid email or password!";
            return;
        }

        sessionStorage.setItem("unifind_logged_in", JSON.stringify({
            fullname: student.fullname,
            studentId: student.studentId,
            email: student.email
        }));

        message.style.color = "green";
        message.textContent = "Login successful!";

        setTimeout(() => {
            window.location.href = "lost-found.html";
        }, 1000);
    });
}