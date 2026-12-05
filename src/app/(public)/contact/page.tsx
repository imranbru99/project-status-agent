import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { site } from "@/lib/site";
import { foldSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage() {
  const settings = await foldSettings();
  return (
    <section className="wrap section stack">
      <p className="kicker">Write the studio</p>
      <h1>Ask about a weekly brief.</h1>
      <p className="lede">
        {site.author} reads messages sent here. Email {settings.supportEmail} or use the form. The GitHub profile is{" "}
        <a href={site.github}>{site.github}</a>.
      </p>
      <ContactForm />
    </section>
  );
}
