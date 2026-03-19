import Link from "next/link";
export default function BottomBar() {
    return (
      <div className="bottomBar">
          <img src="/triptribelogo.png" alt="TripTribe Logo" />
          <h3><b>TripTribe</b></h3>
          <Link href="/aboutus">About Us</Link>
          <Link href="/contactus">Contact Us</Link>
      </div>
    );
}