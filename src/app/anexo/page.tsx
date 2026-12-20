import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Annex } from "@/features/anexo/components/annex";
import { getTourUser } from "@/features/recorrido/lib/tour-user";

// No title of its own: a 404 must not say what lives here.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/**
 * The visual annex of the presentation. It opens for whoever gets the guided tour, the sales
 * demo's owner; for anyone else it is a 404.
 */
export default async function AnexoPage() {
  const access = await getTourUser();
  if (!access) notFound();

  return <Annex />;
}
