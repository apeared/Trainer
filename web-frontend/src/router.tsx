import { BrowserRouter, Routes, Route } from "react-router";
import { StrictMode } from "react";

import "./index.css";

import App from "./App.tsx";
import Login from "./coach_login/Login.tsx";

export default function ROUTER() {
    return (
        <StrictMode>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<App />} />
                    <Route path="/login" element={<Login />} />
                </Routes>
            </BrowserRouter>
        </StrictMode>
    );
}