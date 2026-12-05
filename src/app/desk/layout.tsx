import { DeskFrame } from "@/components/desk-frame";

export const dynamic = "force-dynamic";
import { requireMember, toFrameUser } from "@/lib/auth";
import { foldSettings } from "@/lib/settings";

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const user = await requireMember();
  const settings = await foldSettings();
  return (
    <DeskFrame user={toFrameUser(user)} productName={settings.productName}>
      {children}
    </DeskFrame>
  );
}
