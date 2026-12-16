import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Tour } from "@/features/recorrido/components/tour";
import { readFigures } from "@/features/recorrido/lib/read-figures";
import { getTourUser } from "@/features/recorrido/lib/tour-user";

// No title of its own: a 404 must not say what lives here.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/** The guided presentation. Only the demo club's owner gets it; for anyone else it is a 404. */
export default async function RecorridoPage() {
  const access = await getTourUser();
  if (!access) notFound();

  return <Tour figures={await readFigures(access.token)} />;
}
