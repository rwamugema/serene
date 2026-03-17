import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getTrackingCase, type TrackingCase } from "@/lib/api";
import TrackingClient from "./TrackingClient";

export default async function TrackPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  let caseData: TrackingCase | null = null;
  let error: string | null = null;

  try {
    caseData = await getTrackingCase(token);
  } catch (err) {
    error = err instanceof Error ? err.message : "Failed to load case";
  }

  if (error || !caseData) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center py-24 text-center px-4">
          <span className="text-5xl mb-6 opacity-20">🔍</span>
          <h1 className="font-serif text-2xl text-deep-gray mb-3">Case Not Found</h1>
          <p className="text-deep-gray/50 text-sm mb-8 max-w-sm">
            {error === "Tracking link not found"
              ? "This tracking link is invalid or has expired."
              : "Unable to load your case. Please try again."}
          </p>
          <a href="/" className="btn-gold inline-flex">Return Home</a>
        </main>
        <Footer />
      </div>
    );
  }

  return <TrackingClient caseData={caseData} token={token} />;
}
