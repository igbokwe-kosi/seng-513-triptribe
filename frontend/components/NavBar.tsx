import Link from "next/link";

export default function NavBar() {
    return (
      <nav className="navBar">
        <div className="navLogo">
          <img src="/triptribelogo.png" alt="TripTribe Logo" />
          <h3>TripTribe</h3>
        </div>
  
        <ul className="navLinks">
          <p>
            <Link href="/home">Home</Link>
          </p>
          <p>
            <Link href="/trips">All Trips</Link>
          </p>
          <p>
            <Link href="/friends">Friends</Link>
          </p>
          <p>
            <Link href="/emergencies">Emergencies</Link>
          </p>
          <p>
            <Link href="/search">Search</Link>
          </p>
          <p>
            <Link href="/settings">Settings</Link>
          </p>
        </ul>
      </nav>
    );
  }