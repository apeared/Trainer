import "./login.css"
import { useState } from "react";
import openEye from "./eye-svgrepo-com.svg"
import closedEye from "./eye-close-svgrepo-com.svg"

export default function Login() {
    
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(1);
    
    return (
        <main dir="rtl">

            <div id="sign-in-container">
                <h4 id="enter-coach">ورود مربی</h4>
                <h2 >خوش اومدی!</h2>
                <p>وارد حساب مربی‌گری ات بشو</p>
                <form method="GET" className="form">
                    <label htmlFor="username">نام کاربری</label>
                    <input type="text" id="username"
                    placeholder="Ali7596"/>
                    
                    <div id="password-container">
                        <label htmlFor="password">رمز عبور</label>
                        <input type={showPassword ? "password" : "text"}
                        placeholder="password123456@" 
                        id="password"
                        onChange={
                            (e) => {e.preventDefault() 
                            setPassword(password + e.target.value)
                        }}/>
                        <svg id="eye-icon" onClick={() => {
                            if (showPassword) {
                                setShowPassword(0)
                            }else {
                                setShowPassword(1)
                            }
                        }}>
                            <image href={showPassword ? openEye : closedEye} width="35px" />
                        </svg>
                    </div>

                    <div id="a-container">
                        <div dir="ltr" id="remember-me-container">
                            <p>مرا به خاطر بسپار</p>
                            <input type="checkbox" id="remember-me"/>
                        </div>
                        <a href="" id="forgot-password">رمز عبور خود را فراموش کردین؟</a>
                    </div>

                    <button id="sign-in">ورود</button>
                </form>
            </div>

        </main>
    )
}

