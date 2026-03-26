"use client";

import MobileNavBar from "@/components/mobile/mobileNavBar";
import { usePathname } from "next/navigation";
import "./mobile-globals.css";

export default function MobileLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    const hideNavPages = ["/mobile/home", "/mobile/signin", "/mobile/signup"];
    const showNavBar = !hideNavPages.includes(pathname);

    return (
        <div className="bg-gray-100 min-h-screen">
            <main className="mx-auto w-full max-w-md min-h-screen bg-white px-4 pb-20">
                {children}
            </main>

            {showNavBar && <MobileNavBar />}
        </div>
    );
}