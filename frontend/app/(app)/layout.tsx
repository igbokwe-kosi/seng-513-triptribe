import NavBar from "@/components/NavBar";
import BottomBar from "@/components/BottomBar";

export default function DesktopLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <NavBar />
            <main className="pageContent bg-linear-to-br from-[#eff7fe] to-[#effcf5] p-10">
                {children}
            </main>
            <BottomBar /> {/* desktop pages footer */}
        </>
    )
}