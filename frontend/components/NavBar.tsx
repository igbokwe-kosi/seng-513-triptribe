export default function NavBar() {
    return (
      <nav className="navBar">
        <div className="navLogo">
          <img src="/logo.png" alt="TripTribe Logo" />
          <h1>TripTribe</h1>
        </div>
  
        <ul className="navLinks">
          <li>
            <a href="/home">Home</a>
          </li>
          <li>
            <a href="/trips">All Trips</a>
          </li>
          <li>
            <a href="/friends">Friends</a>
          </li>
          <li>
            <a href="/emergencies">Emergencies</a>
          </li>
          <li>
            <a href="/search">Search</a>
          </li>
          <li>
            <a href="/settings">Settings</a>
          </li>
        </ul>
      </nav>
    );
  }