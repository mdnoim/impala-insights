import { Shell } from "@/components/shell";
import { Toaster } from "@/components/toast";
import { DataProvider } from "@/lib/app-context";
import { getAreas, getSampleListings } from "@/lib/data-source";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [areas, samples] = await Promise.all([getAreas(), getSampleListings()]);
  return (
    <DataProvider areas={areas} samples={samples}>
      <Shell>{children}</Shell>
      <Toaster />
    </DataProvider>
  );
}
