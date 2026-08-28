const API_URL = window.API_URL || "http://127.0.0.1:8000";

function getToken() {
    return (
        localStorage.getItem("access_token") ||
        sessionStorage.getItem("access_token")
    );
}

async function apiFetch(endpoint, options = {}) {
    const token = getToken();

    const headers = {
        ...(options.headers || {})
    };

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(
            `${API_URL}${endpoint}`,
            {
                ...options,
                headers: headers
            }
        );

        if (response && response.status === 401) {
            localStorage.removeItem("access_token");
            sessionStorage.removeItem("access_token");
            var path = window.location.pathname;
            if (!path.endsWith("login.html") && !path.endsWith("register.html")) {
                window.location.href = "login.html";
            }
            return response;
        }

        return response;
    } catch (err) {
        console.error("API fetch network error:", err);
        return null;
    }
}

window.API_URL = API_URL;
window.getToken = getToken;
window.apiFetch = apiFetch;