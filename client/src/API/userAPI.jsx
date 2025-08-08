
export async function login(email, password) {
    try {
        const res = await fetch("/api/users/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });
        return await res.json();
    } catch (err) {
        console.error("Login failed:", err);
        return { error: "Network error or invalid server response" };
    }
}

export async function signup(username, email, password) {
    try {
        const res = await fetch("/api/users/signup", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ username, email, password })
        });
        return await res.json();
    } catch (err) {
        console.error("Signup failed:", err);
        return { error: "Network error or invalid server response" };
    }
}

export async function logout() {
    try {
        const res = await fetch("/api/users/logout", {
            method: "POST"
        });
        return await res.json();
    } catch (err) {
        console.error("Logout failed:", err);
        return { error: "Network error or invalid server response" };
    }
}
