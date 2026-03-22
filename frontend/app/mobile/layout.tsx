"use client";

import MobileNavBar from "@/components/mobile/mobileNavBar";
import { usePathname } from "next/navigation";
import "./mobile-globals.css";

export default function MobileLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    // hide the nav bar home and sign in pages
    const hideNavPages = ["/mobile/home", "/mobile/signin"];
    const showNavBar = !hideNavPages.includes(pathname);

    return (
        <>
            <main>{children}</main>
            {showNavBar && <MobileNavBar />}
        </>
    );
}