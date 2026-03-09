import Link from "next/link";
export default function BottomBar() {
    return (
      <div className="bottomBar">
        <img src="FIX"/>
        <h3><b>TripTribe</b></h3>
        <Link href="/aboutus">About Us</Link>
        <Link href="/contactus">Contact Us</Link>
        <h3>Plan trips democratically with your crew</h3>
      </div>
    );
  }