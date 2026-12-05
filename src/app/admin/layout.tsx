import { AdminFrame } from "@/components/admin-frame";

export const dynamic = "force-dynamic";
import { requireDesk, toFrameUser } from "@/lib/auth";
import { foldSettings } from "@/lib/settings";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireDesk();
  const settings = await foldSettings();
  return (
    <AdminFrame user={toFrameUser(user)} productName={settings.productName}>
      {children}
    </AdminFrame>
  );
}
