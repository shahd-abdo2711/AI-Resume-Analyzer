document.addEventListener("DOMContentLoaded", function () {
    const registerForm = document.getElementById("registerForm");

    if (!registerForm) {
        return;
    }

    // =========================
    // Register
    // =========================

    registerForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const fullName = document.getElementById("name").value.trim();
        const email = document.getElementById("remail").value.trim();
        const password = document.getElementById("rpass").value;
        const confirmPassword = document.getElementById("rpass2").value;

        const registerBtn = document.getElementById("registerBtn");
        const registerError = document.getElementById("registerError");

        // Clear previous error
        if (registerError) {
            registerError.style.display = "none";
            registerError.textContent = "";
        }

        // =========================
        // Validate passwords
        // =========================

        if (password !== confirmPassword) {
            if (registerError) {
                registerError.textContent = "Passwords do not match.";
                registerError.style.display = "block";
            } else {
                alert("Passwords do not match.");
            }

            return;
        }

        if (password.length < 8) {
            if (registerError) {
                registerError.textContent =
                    "Password must be at least 8 characters.";
                registerError.style.display = "block";
            } else {
                alert("Password must be at least 8 characters.");
            }

            return;
        }

        // =========================
        // Loading state
        // =========================

        registerBtn.disabled = true;

        registerBtn.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i> Creating account...';

        try {
            // =========================
            // Call FastAPI
            // =========================

            const baseUrl = window.API_URL || "http://127.0.0.1:8000";
            const response = await fetch(
                `${baseUrl}/auth/register`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        full_name: fullName,
                        email: email,
                        password: password
                    })
                }
            );

            const data = await response.json();

            // =========================
            // Handle Error
            // =========================

            if (!response.ok) {
                let errorMessage = "Registration failed.";

                if (data.detail) {
                    if (Array.isArray(data.detail)) {
                        errorMessage = data.detail
                            .map(error => error.msg)
                            .join(", ");
                    } else {
                        errorMessage = data.detail;
                    }
                }

                throw new Error(errorMessage);
            }

            // =========================
            // Success
            // =========================

            registerBtn.innerHTML =
                '<i class="fa-solid fa-circle-check"></i> Account created!';

            // Optional toast
            if (window.App && window.App.toast) {
                window.App.toast(
                    "Account created successfully!",
                    "success"
                );
            }

            // Go to login page
            setTimeout(function () {
                window.location.href = "login.html";
            }, 800);

        } catch (error) {
            console.error("Registration error:", error);

            let msg = error.message;
            if (msg === "Failed to fetch" || error.name === "TypeError") {
                msg = "Backend server is offline or unreachable. Please start the server at http://127.0.0.1:8000";
            }

            if (registerError) {
                registerError.textContent =
                    msg ||
                    "Something went wrong. Please try again.";

                registerError.style.display = "block";
            } else {
                alert(
                    msg ||
                    "Something went wrong. Please try again."
                );
            }

            // Reset button
            registerBtn.disabled = false;

            registerBtn.innerHTML =
                '<i class="fa-solid fa-user-plus"></i> Create account';
        }
    });
});