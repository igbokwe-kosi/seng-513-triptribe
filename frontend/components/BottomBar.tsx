import Link from "next/link";

export default function BottomBar() {
    return (
        <div className="bottomBar">
            <div className="leftGroup">
                <img src="/triptribelogofooter.png" alt="TripTribe Logo" />
                <h3><b>TripTribe</b></h3>
            </div>

            <div className="rightLinks">
                <Link href="/aboutus">About Us</Link>
                <Link href="/contactus">Contact Us</Link>
            </div>
        </div>
    );
}