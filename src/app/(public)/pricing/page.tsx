import type { Metadata } from "next";
import { money, parseFeatures } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Pricing" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <section className="wrap section stack">
      <p className="kicker">Plans</p>
      <h1>Pay for the desk, not for a model call.</h1>
      <p className="lede">
        The brief is arithmetic and a stored note. Plans differ by how many projects you fold and whether staff can run
        the job and the CSV.
      </p>
      <div className="plans">
        {plans.map((plan) => (
          <article className={plan.highlighted ? "plan hot" : "plan"} key={plan.id}>
            <p className="kicker">{plan.highlighted ? "Usual desk" : "Plan"}</p>
            <h2>{plan.name}</h2>
            <p className="statline">
              <strong>{money(plan.priceCents)}</strong> / {plan.interval}
            </p>
            <p>{plan.description}</p>
            <ul>
              {parseFeatures(plan.features).map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
