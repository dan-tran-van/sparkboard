import { ApiKeyProvider } from "@/components/app/api-key-provider";
import { AppShell } from "@/components/app/app-shell";

export default function Home() {
  return (
    <ApiKeyProvider>
      <AppShell />
    </ApiKeyProvider>
  );
}
