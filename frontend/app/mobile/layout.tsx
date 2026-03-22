"use client";

import MobileNavBar from "@/components/mobile/mobileNavBar";
import { usePathname } from "next/navigation";
import "./mobile-globals.css";

export default function MobileLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    // Hide nav bar on the splash/home page
    const showNavBar = pathname !== "/mobile/home";

    return (
        <>
            <main>{children}</main>
            {showNavBar && <MobileNavBar />}
        </>
    );
}