"use client";

import MobileNavBar from "@/components/mobile/mobileNavBar";
import { usePathname } from "next/navigation";
import "./MobileLayout.module.css";

export default function MobileLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const hideNavPages = ["/mobile/home", "/mobile/signin", "/mobile/signup"];
    const showNavBar = !hideNavPages.includes(pathname);

    return (
        <div className="min-h-screen flex flex-col justify-center">
            <main className="flex-1 flex flex-col items-center justify-center w-full h-full">
                {children}
            </main>

            {showNavBar && <MobileNavBar />}
        </div>
    );
}