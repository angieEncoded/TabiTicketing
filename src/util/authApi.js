import urls from "./apiPaths.json";

// Calls to /api/auth. Always resolves to { ok, message, data } so callers can toast the message.
const authRequest = async (path, { method = 'GET', body } = {}) => {
    try {
        const response = await fetch(`${urls.authAPI}${path}`, {
            method,
            headers: body ? { "Content-Type": "application/json" } : undefined,
            body: body ? JSON.stringify(body) : undefined,
        });

        let data = {};
        try {
            data = await response.json();
        } catch {
            // not JSON, e.g. the backend is down and the dev proxy answered
        }

        if (!response.ok || String(data.status) !== "200") {
            return { ok: false, status: response.status, message: data.message || `${response.status}: ${response.statusText}` };
        }

        return { ok: true, message: data.message, data };

    } catch (error) {
        return { ok: false, message: `${error.message} - is the server down?` };
    }
};

export const fetchCurrentUser = () => authRequest('/me');
export const login = (email, password) => authRequest('/login', { method: 'POST', body: { email, password } });
export const logout = () => authRequest('/logout', { method: 'POST' });
export const savePreferences = (changes) => authRequest('/preferences', { method: 'PUT', body: changes });
export const changePassword = (current_password, new_password) =>
    authRequest('/password', { method: 'PUT', body: { current_password, new_password } });

export const MIN_PASSWORD_LENGTH = 12;
