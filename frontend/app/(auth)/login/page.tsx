/* Login page */
import Link from "next/link";

export const metadata = {
    title: "Login | TripTribe",
};

export default function LoginPage() {
    return (
        <div className="loginContainer">
            <div className="loginForm">
                <h1>Welcome Back!</h1>
                <p>Enter your credentials to access your account</p>
                <form>
                    <div className="loginEmailForm">
                        <label htmlFor="email">Email Address</label>
                        <input id="email" type="text"/>
                    </div>
                    <div className="loginPasswordForm">
                        <label htmlFor="password">Password</label>
                        <input id="password" type="password" />
                    </div>
                    <Link href="/home" className="loginButton">Login</Link>
                </form>
                <p>Need an account? <Link href="/signup">Sign up here.</Link></p>
            </div>
            <img className="loginLogo" src="FIX"/>
        </div>
    )
}
