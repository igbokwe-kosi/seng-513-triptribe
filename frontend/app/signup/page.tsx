/* Sign up page */
import TopBar from "../components/TopBar";
import BottomBar from "../components/BottomBar";

export const metadata = {
    title: "Join Us | TripTribe",
};

export default function SignupPage() {
    return (
        <main style={{ padding: 24, fontFamily: "sans-serif"}}>
            <TopBar />
            <div className="signupContainer">
                <h1>Join TripTribe</h1>
                <form>
                    <div>
                        <label htmlFor="username">Username</label>
                        <br />
                        <input id="username" type="text"/>
                    </div>
                    <div>
                        <label htmlFor="password">Password</label>
                        <br />
                        <input id="password" type="password" />
                    </div>
                    <div>
                        <label htmlFor="password">Confirm Password</label>
                        <br />
                        <input id="passwordConfirm" type="password" />
                    </div>
                    <br />
                    <a href="/home">Login</a>
                    <br />
                </form>
            </div>
            <BottomBar />
        </main>
    )
}
