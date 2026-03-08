import NavBar from "@/components/NavBar"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <NavBar />
      <main className="pageContent">
        {children}
      </main>
    </>
  );
}
