import { Flash } from "@/components/flash";
import { Submit } from "@/components/submit";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readParam } from "@/lib/query";
import { deleteTestimonial, saveTestimonial } from "@/server/content-actions";

export default async function TestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.manage");
  const query = await searchParams;
  const rows = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="stack">
      <Flash notice={readParam(query.notice)} error={readParam(query.error)} />
      <h1>Testimonials</h1>
      {rows.map((row) => (
        <form className="sheet fields" action={saveTestimonial} key={row.id}>
          <input type="hidden" name="id" value={row.id} />
          <div className="fields two">
            <label>
              Name
              <input name="name" defaultValue={row.name} />
            </label>
            <label>
              Role
              <input name="role" defaultValue={row.role} />
            </label>
            <label>
              Studio
              <input name="company" defaultValue={row.company} />
            </label>
            <label>
              Order
              <input name="sortOrder" type="number" defaultValue={row.sortOrder} />
            </label>
          </div>
          <label>
            Quote
            <textarea name="quote" defaultValue={row.quote} />
          </label>
          <label className="check">
            <input name="published" type="checkbox" defaultChecked={row.published} />
            Published
          </label>
          <div className="row">
            <Submit>Save</Submit>
          </div>
        </form>
      ))}
      {rows.map((row) => (
        <form action={deleteTestimonial} key={`del-${row.id}`}>
          <input type="hidden" name="id" value={row.id} />
          <button className="texty" type="submit">
            Delete {row.name}
          </button>
        </form>
      ))}
      <form className="sheet fields" action={saveTestimonial}>
        <h3>New quote</h3>
        <div className="fields two">
          <label>
            Name
            <input name="name" />
          </label>
          <label>
            Role
            <input name="role" />
          </label>
          <label>
            Studio
            <input name="company" />
          </label>
          <label>
            Order
            <input name="sortOrder" type="number" defaultValue={rows.length + 1} />
          </label>
        </div>
        <label>
          Quote
          <textarea name="quote" />
        </label>
        <label className="check">
          <input name="published" type="checkbox" defaultChecked />
          Published
        </label>
        <Submit>Add quote</Submit>
      </form>
    </div>
  );
}
