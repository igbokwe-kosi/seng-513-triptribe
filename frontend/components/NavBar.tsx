import Link from "next/link";

export default function NavBar() {
    return (
        <nav className="navBar">
            <div className="navLogo">
                <img src="/triptribelogo.png" alt="TripTribe Logo" />
                <h3>TripTribe</h3>
            </div>

            <ul className="navLinks">
                <li><Link href="/home">Home</Link></li>
                <li><Link href="/trips">All Trips</Link></li>
                <li><Link href="/friends">Friends</Link></li>
                <li><Link href="/emergencies">Emergencies</Link></li>
                <li><Link href="/search">Search</Link></li>
                <li><Link href="/settings">Settings</Link></li>
            </ul>
        </nav>
    );
}