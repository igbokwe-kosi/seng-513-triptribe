"use client";

import MobileNavBar from "@/components/mobile/mobileNavBar";
import { usePathname } from "next/navigation";
import styles from "./MobileLayout.module.css";

export default function MobileLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const hideNavPages = ["/mobile/home", "/mobile/signin", "/mobile/signup"];
    const showNavBar = !hideNavPages.includes(pathname);

    return (
        <div className={`${styles.mobileLayout} flex flex-col justify-center`}>
            <main className={`flex-1 flex flex-col items-center justify-center w-full h-full ${styles.pageContent}`}>
                {children}
            </main>

            {showNavBar && <MobileNavBar />}
        </div>
    );
}