 
document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("loginForm");

    if (!loginForm) {
        return;
    }

    const passwordInput = document.getElementById("password");
    const togglePassword = document.getElementById("togglePassword");

    if (togglePassword) {
        togglePassword.addEventListener("click", function () {

            const isPassword = passwordInput.type === "password";

            passwordInput.type = isPassword ? "text" : "password";

            togglePassword.innerHTML = isPassword
                ? '<i class="fa-solid fa-eye-slash"></i>'
                : '<i class="fa-solid fa-eye"></i>';

        });
    }


    loginForm.addEventListener("submit", async function (e) {

        e.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const rememberMe = document.getElementById("rememberMe").checked;

        const loginBtn = document.getElementById("loginBtn");
        const loginError = document.getElementById("loginError");

        loginError.style.display = "none";
        loginError.textContent = "";

        loginBtn.disabled = true;

        loginBtn.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i> Logging in...';

        try {

            const baseUrl = window.API_URL || "http://127.0.0.1:8000";
            const response = await fetch(
                `${baseUrl}/auth/login`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/x-www-form-urlencoded"
                    },

                    body: new URLSearchParams({
                        username: email,
                        password: password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.detail || "Invalid email or password."
                );
            }

            const token = data.access_token;

            if (!token) {
                throw new Error(
                    "Login succeeded but no access token was returned."
                );
            }

            // Save token
            if (rememberMe) {

                localStorage.setItem(
                    "access_token",
                    token
                );

            } else {

                sessionStorage.setItem(
                    "access_token",
                    token
                );
            }

            loginBtn.innerHTML =
                '<i class="fa-solid fa-circle-check"></i> Success!';

            // Go to dashboard
            setTimeout(function () {

                window.location.href = "dashboard.html";

            }, 500);

        } catch (error) {

            console.error("Login error:", error);

            let msg = error.message;
            if (msg === "Failed to fetch" || error.name === "TypeError") {
                msg = "Backend server is offline or unreachable. Please start the server at http://127.0.0.1:8000";
            }

            loginError.textContent =
                msg ||
                "Something went wrong. Please try again.";

            loginError.style.display = "block";

            loginBtn.disabled = false;

            loginBtn.innerHTML =
                '<i class="fa-solid fa-right-to-bracket"></i> Log in';
        }

    });

});