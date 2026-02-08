import axios from "axios";

export const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

// Interceptor for handling errors globally (optional)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Handle 401 globally if needed, e.g., redirect to login
        // But Next.js middleware or Auth Client might handle session checks better.
        if (error.response?.status === 401) {
            // Maybe dispatch an event or just let the query fail
            console.debug("Unauthorized access, redirecting potentially...");
        }
        return Promise.reject(error);
    }
);
