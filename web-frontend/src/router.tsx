import { BrowserRouter, Routes, Route } from "react-router";
import { StrictMode } from "react";
import { ToastProvider } from "./components/ToastContext.tsx";
import { AuthProvider } from "./components/AuthContext.tsx";
import ProtectedRoute from "./components/ProtectedRoute.tsx";

import "./index.css";

import App from "./App.tsx";
import Login from "./coach_login/Login.tsx";

export default function ROUTER() {
    return (
        <StrictMode>
            <ToastProvider>
                <AuthProvider>
                    <BrowserRouter>
                        <Routes>
                            <Route path="/login" element={<Login />} />

                            <Route element={<ProtectedRoute />}>
                                <Route path="/" element={<App />} />
                                {/* any other pages that require login go here too */}
                            </Route>
                        </Routes>
                    </BrowserRouter>
                </AuthProvider>
            </ToastProvider>
        </StrictMode>
    );
}