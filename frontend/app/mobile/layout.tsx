"use client";

import MobileNavBar from "@/components/mobile/mobileNavBar";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import styles from "./MobileLayout.module.css";

export default function MobileLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const hideNavPages = ["/mobile/home", "/mobile/signin", "/mobile/signup"];
    const showNavBar = !hideNavPages.includes(pathname);

    //Pages that don't require login
    const publicPages = ["/mobile/home", "/mobile/signin", "/mobile/signup"];

    useEffect(() => {
        const token = localStorage.getItem("access_token");
        console.log("Auth check — token:", token, "pathname:", pathname);
        if (!token && !publicPages.includes(pathname)) {
            router.push("/mobile/signin");
        }
    }, [pathname]);

    return (
        <div className={`${styles.mobileLayout} flex flex-col justify-center`}>
            <main className={`flex-1 flex flex-col items-center justify-center w-full h-full ${styles.pageContent}`}>
                {children}
            </main>

            {showNavBar && <MobileNavBar />}
        </div>
    );
}