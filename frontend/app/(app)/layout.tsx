import NavBar from "@/components/NavBar";
import BottomBar from "@/components/BottomBar"; // only desktop pages

export default function DesktopLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <NavBar />
            <main className="pageContent">{children}</main>
            <BottomBar /> {/* desktop pages footer */}
        </>
    )
}