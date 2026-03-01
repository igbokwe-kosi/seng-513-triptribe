/* Login page */
import TopBar from "../components/TopBar";
import BottomBar from "../components/BottomBar";

export const metadata = {
    title: "Login | TripTribe",
};

export default function LoginPage() {
    return (
        <main style={{ padding: 24, fontFamily: "sans-serif"}}>
            <TopBar />
            <div className="loginContainer">
                <h1>Login to TripTribe</h1>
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
                    <br />
                    <a href="/home">Login</a>
                    <br />
                </form>
            </div>
            <BottomBar />
        </main>
    )
}
