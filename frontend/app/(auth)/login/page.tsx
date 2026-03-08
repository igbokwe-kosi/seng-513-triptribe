/* Login page */
import Link from "next/link";

export const metadata = {
    title: "Login | TripTribe",
};

export default function LoginPage() {
    return (
        <div className="loginContainer">
            <h1>Login to TripTribe</h1>
            <form>
                <div>
                    <label htmlFor="username">Username</label>
                    <input id="username" type="text"/>
                </div>
                <div>
                    <label htmlFor="password">Password</label>
                    <input id="password" type="password" />
                </div>
                <Link href="/home" className="loginButton">Login</Link>
            </form>
            <h3>Need an account?<Link href="/signup">Sign up here.</Link></h3>
        </div>
    )
}
