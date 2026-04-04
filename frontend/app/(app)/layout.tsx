"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import NavBar from '@/components/NavBar';
import BottomBar from '@/components/BottomBar';

export default function AppLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const token = localStorage.getItem("access_token");
        if (!token) {
            router.push("/login");
        }
    }, [pathname]);

    return (
        <div className='flex flex-col min-h-screen'>
            <NavBar />
            <main className='flex-1 bg-linear-to-br from-[#eff7fe] to-[#effcf5] p-10'>
                {children}
            </main>
            <BottomBar />
        </div>
    );
}