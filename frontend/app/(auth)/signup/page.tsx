/* Sign up page */
import Link from "next/link";

export const metadata = {
    title: "Join Us | TripTribe",
};

export default function SignupPage() {
    return (
        <div className="signupContainer">
            <div className="signupForm">
                <h1>Join TripTribe</h1>
                <form>
                    <div>
                        <label htmlFor="username">Username</label>
                        <input id="username" type="text" required/>
                    </div>
                    <div>
                        <label htmlFor="email">Email</label>
                        <input id="email" type="text" required/>
                    </div>
                    <div>
                        <label htmlFor="password">Password</label>
                        <input id="password" type="password" required/>
                    </div>
                    <div>
                        <label htmlFor="passwordConfirm">Confirm Password</label>
                        <input id="passwordConfirm" type="password" required/>
                    </div>
                    <Link href="/home" className="loginButton">Sign Up</Link>
                </form>
                <h3>Already have an account?<Link href="/login">Log in here.</Link></h3>
            </div>
            <img src="FIX"/>
        </div>
    )
}
