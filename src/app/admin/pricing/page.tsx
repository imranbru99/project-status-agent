import { Flash } from "@/components/flash";
import { Submit } from "@/components/submit";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readParam } from "@/lib/query";
import { deletePlan, savePlan } from "@/server/content-actions";

export default async function AdminPricingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.manage");
  const query = await searchParams;
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="stack">
      <Flash notice={readParam(query.notice)} error={readParam(query.error)} />
      <h1>Pricing</h1>
      {plans.map((plan) => (
        <form className="sheet fields" action={savePlan} key={plan.id}>
          <input type="hidden" name="id" value={plan.id} />
          <div className="fields two">
            <label>
              Name
              <input name="name" defaultValue={plan.name} />
            </label>
            <label>
              Price (USD)
              <input name="price" type="number" min="0" step="1" defaultValue={plan.priceCents / 100} />
            </label>
            <label>
              Interval
              <input name="interval" defaultValue={plan.interval} />
            </label>
            <label>
              Order
              <input name="sortOrder" type="number" defaultValue={plan.sortOrder} />
            </label>
          </div>
          <label>
            Description
            <textarea name="description" defaultValue={plan.description} />
          </label>
          <label>
            Features, one per line
            <textarea name="features" defaultValue={plan.features} />
          </label>
          <label className="check">
            <input name="highlighted" type="checkbox" defaultChecked={plan.highlighted} />
            Highlighted
          </label>
          <Submit>Save plan</Submit>
        </form>
      ))}
      {plans.map((plan) => (
        <form action={deletePlan} key={`del-${plan.id}`}>
          <input type="hidden" name="id" value={plan.id} />
          <button className="texty" type="submit">
            Delete {plan.name}
          </button>
        </form>
      ))}
      <form className="sheet fields" action={savePlan}>
        <h3>New plan</h3>
        <div className="fields two">
          <label>
            Name
            <input name="name" />
          </label>
          <label>
            Price (USD)
            <input name="price" type="number" min="0" step="1" defaultValue={0} />
          </label>
          <label>
            Interval
            <input name="interval" defaultValue="month" />
          </label>
          <label>
            Order
            <input name="sortOrder" type="number" defaultValue={plans.length + 1} />
          </label>
        </div>
        <label>
          Description
          <textarea name="description" />
        </label>
        <label>
          Features
          <textarea name="features" />
        </label>
        <label className="check">
          <input name="highlighted" type="checkbox" />
          Highlighted
        </label>
        <Submit>Add plan</Submit>
      </form>
    </div>
  );
}
