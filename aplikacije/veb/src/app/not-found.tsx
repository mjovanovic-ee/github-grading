import Link from "next/link";

export default function NePostoji() {
  return (
    <main className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">404</p>
      <h1 className="mt-2 text-2xl font-semibold">Stranica ne postoji</h1>
      <Link href="/" className="mt-6 inline-block text-indigo-600 hover:underline dark:text-indigo-400">
        Nazad na pocetnu
      </Link>
    </main>
  );
}
