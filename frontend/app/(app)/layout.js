"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const liens = [["/dashboard", "Tableau de bord"], ["/classes", "Classes"], ["/eleves", "Élèves"], ["/matieres", "Matières"], ["/notes", "Notes"]];

// Toutes les pages de ce groupe sont protégées : sans jeton, retour à la page de connexion.
export default function AppLayout({ children }) {
  const router = useRouter();
  const chemin = usePathname();
  const [pret, setPret] = useState(false);
  useEffect(() => {
    if (!localStorage.getItem("token")) router.replace("/login");
    else setPret(true);
  }, [router]);
  if (!pret) return null;

  function deconnexion() { localStorage.removeItem("token"); router.replace("/login"); }

  return (
    <>
      <header className="bg-blue-900 text-white">
        <nav aria-label="Navigation principale" className="mx-auto flex max-w-6xl flex-wrap items-center gap-1 p-3">
          <span className="mr-4 text-lg font-bold">Collège Horizon</span>
          {liens.map(([href, nom]) => (
            <Link key={href} href={href} aria-current={chemin.startsWith(href) ? "page" : undefined}
              className={`rounded px-3 py-1.5 hover:bg-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${chemin.startsWith(href) ? "bg-blue-700 font-semibold" : ""}`}>
              {nom}
            </Link>
          ))}
          <button onClick={deconnexion} className="ml-auto rounded border border-white px-3 py-1.5 hover:bg-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">Se déconnecter</button>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl p-4">{children}</main>
    </>
  );
}
