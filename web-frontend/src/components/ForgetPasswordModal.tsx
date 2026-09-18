import "./ForgetPasswordModal.css";
import { useState } from "react";
import { ENDPOINTS } from "../APIendpoints";
import { useToast } from "./ToastContext";
import { ToastStatus } from "./Toast";

interface ForgetPasswordModalProps {
    onClose: () => void;
}

export default function ForgotPasswordModal({ onClose }: ForgetPasswordModalProps) {
    const [isEmail, setIsEmail] = useState(false);
    const [inputValue, setInputValue] = useState("");
    const { showToast } = useToast();

    async function handleSubmit() {
        try {
            const response = await fetch(ENDPOINTS.forgot_password, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    type: isEmail ? "email" : "username",
                    value: inputValue,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                showToast(data.message || "بازیابی رمز عبور ناموفق بود.", ToastStatus.failed);
                return;
            }

            showToast(data.message || "لینک بازیابی رمز عبور ارسال شد.", ToastStatus.success);

        } catch (error) {
            console.error(error);
            showToast("خطا در برقراری ارتباط با سرور.", ToastStatus.failed);
        }
    }

    return (
        <div
            className="overlay"
            dir="rtl"
            onClick={onClose}
        >

            <div className="modal-container">

                <div
                    className={`modal-card ${
                        isEmail ? "flipped" : ""
                    }`}
                    onClick={(event) =>
                        event.stopPropagation()
                    }
                >

                    {/* FRONT — USERNAME */}

                    <div className="modal-face modal-front">

                        <h2 id="forget-password-title">
                            فراموشی رمز عبور
                        </h2>

                        <label
                            htmlFor="username"
                            className="label-forget"
                        >
                            نام کاربری
                        </label>

                        <input
                            type="text"
                            id="username"
                            className="input-forget"
                            value={inputValue}
                            onChange={(e) =>
                                setInputValue(e.target.value)
                            }
                        />

                        <button
                            type="button"
                            onClick={() => {
                                setInputValue("");
                                setIsEmail(true);
                            }}
                            className="switch-btn"
                        >
                            استفاده از ایمیل
                        </button>

                        <button
                            type="button"
                            className="submit-btn"
                            onClick={handleSubmit}
                        >
                            بازیابی رمز عبور
                        </button>

                    </div>


                    {/* BACK — EMAIL */}

                    <div className="modal-face modal-back">

                        <h2 id="forget-password-title">
                            فراموشی رمز عبور
                        </h2>

                        <label
                            htmlFor="email"
                            className="label-forget"
                        >
                            ایمیل
                        </label>

                        <input
                            type="email"
                            id="email"
                            className="input-forget"
                            value={inputValue}
                            onChange={(e) =>
                                setInputValue(e.target.value)
                            }
                        />

                        <button
                            type="button"
                            onClick={() => {
                                setInputValue("");
                                setIsEmail(false);
                            }}
                            className="switch-btn"
                        >
                            استفاده از نام کاربری
                        </button>

                        <button
                            type="button"
                            className="submit-btn"
                            onClick={handleSubmit}
                        >
                            بازیابی رمز عبور
                        </button>

                    </div>

                </div>

            </div>

        </div>
    );
}