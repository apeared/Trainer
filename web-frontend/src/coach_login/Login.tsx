import "./login.css";

import { useState } from "react";
import { ENDPOINTS } from "../APIendpoints.tsx"


import openEye from "./eye-svgrepo-com.svg";
import closedEye from "./eye-close-svgrepo-com.svg";
import ForgotPasswordModal from "../components/ForgetPasswordModal";

interface LoginResponse {
    message: string;
    user?: {
        id: number;
        username: string;
        email: string;
    };
}

export default function Login() {
    const [username, setUsername] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [error, setError] = useState<string>("");
    const [showModal, setShowModal] = useState(false)
    const [rememberMe, setRememberMe] = useState(false);

    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        setError("");

        try {
            const response = await fetch(ENDPOINTS.login, {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                },

                credentials: "include",

                body: JSON.stringify({
                    username,
                    password,
                    remember_me: rememberMe
                }),
            });

            const data: LoginResponse = await response.json();

            if (!response.ok) {
                setError(
                    data.message || "ورود ناموفق بود."
                );
                return;
            }

            console.log("Login successful:", data);

        } catch (error) {
            console.error("Login request failed:", error);
            setError("ارتباط با سرور برقرار نشد.");
        }
    };

    return (
        <>
        {showModal && (
            <ForgotPasswordModal
                onClose={() => setShowModal(false)}
            />
        )}
        <main dir="rtl">
            <div id="sign-in-container">

                <h4 id="enter-coach">
                    ورود مربی
                </h4>

                <h2>
                    خوش اومدی!
                </h2>

                <p>
                    وارد حساب مربی‌گری ات بشو
                </p>

                <form
                    onSubmit={handleSubmit}
                    className="form"
                >

                    {/* Username */}

                    <label htmlFor="username">
                        نام کاربری
                    </label>

                    <input
                        type="text"
                        id="username"
                        placeholder="Ali7596"
                        value={username}
                        onChange={(e) =>
                            setUsername(e.target.value)
                        }
                    />


                    {/* Password */}

                    <div id="password-container">

                        <label htmlFor="password">
                            رمز عبور
                        </label>

                        <input
                            type={
                                showPassword
                                    ? "text"
                                    : "password"
                            }
                            placeholder="********"
                            id="password"
                            value={password}
                            onChange={(e) =>
                                setPassword(e.target.value)
                            }
                        />

                        {!showModal && <svg
                            id="eye-icon"
                            onClick={() =>
                                setShowPassword(
                                    !showPassword
                                )
                            }
                        >
                            <image
                                href={
                                    showPassword
                                        ? openEye
                                        : closedEye
                                }
                                width="35px"
                            />
                        </svg>}

                    </div>


                    {/* Remember me / Forgot password */}

                    <div id="a-container">

                        <div
                            dir="ltr"
                            id="remember-me-container"
                        >
                            <p>
                                مرا به خاطر بسپار
                            </p>

                            <input
                                type="checkbox"
                                id="remember-me"
                                checked={rememberMe}
                                onChange={(e)=> setRememberMe(e.target.checked)} 
                            />
                        </div>

                        <button
                            onClick={() => setShowModal(true)}
                            id="forgot-password"
                            type="button"
                        >
                            رمز عبور خود را فراموش کردین؟
                        </button>

                    </div>


                    {/* Error */}

                    {error && (
                        <p id="login-error">
                            {error}
                        </p>
                    )}


                    {/* Submit */}

                    <button
                        type="submit"
                        id="sign-in"
                    >
                        ورود
                    </button>

                </form>

            </div>
        </main>
        </>
    );
}
