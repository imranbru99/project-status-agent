import { SiteFrame } from "@/components/site-frame";

export const dynamic = "force-dynamic";
import { getCurrentUser } from "@/lib/auth";
import { site } from "@/lib/site";
import { foldSettings } from "@/lib/settings";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser().catch(() => null);
  const settings = await foldSettings().catch(() => ({
    productName: site.name,
    supportEmail: site.email,
    reportEnabled: true,
  }));
  return (
    <SiteFrame productName={settings.productName} user={user ? { name: user.name, role: user.role.name } : null}>
      {children}
    </SiteFrame>
  );
}
