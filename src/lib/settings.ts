import { prisma } from "@/lib/prisma";
import { site } from "@/lib/site";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function getFlag(key: string, fallback = true) {
  const value = await getSetting(key, fallback ? "true" : "false");
  return value === "true" || value === "1";
}

export async function saveSetting(key: string, value: string) {
  await prisma.setting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}

export async function foldSettings() {
  const [reportEnabled, productName, supportEmail] = await Promise.all([
    getFlag("reportEnabled", true),
    getSetting("productName", site.name),
    getSetting("supportEmail", site.email),
  ]);
  return {
    reportEnabled,
    productName: productName.trim() || site.name,
    supportEmail: supportEmail.trim() || site.email,
  };
}
