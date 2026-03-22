import MobileNavBar from "@/components/mobile/mobileNavBar";
import "./mobile-globals.css";

export default function MobileLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <main>{children}</main>
            <MobileNavBar />  {/* mobile nav bar */}
        </>
    )
}