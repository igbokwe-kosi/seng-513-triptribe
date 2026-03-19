import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import BottomBar from "@/components/BottomBar"

const inter = Inter({
    subsets: ["latin"],
    variable: "--font-inter",
    weight: ["400", "700"],
});


export const metadata: Metadata = {
    title: "TripTribe",
    description: "Plan Together. Explore Together",
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="en">
        <body className={`${inter.variable} antialiased`}>
        {children}
        <BottomBar />
        </body>
        </html>
    );
}
