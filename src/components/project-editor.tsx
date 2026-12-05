import { Submit } from "@/components/submit";
import { saveProject } from "@/server/project-actions";

export function ProjectEditor({
  project,
  owners,
}: {
  project?: {
    id: string;
    name: string;
    code: string;
    clientName: string;
    summary: string;
    weeklyNote: string;
    ownerId: string;
    archived: boolean;
  };
  owners: { id: string; name: string; email: string }[];
}) {
  return (
    <form className="fields" action={saveProject}>
      {project ? <input type="hidden" name="id" value={project.id} /> : null}
      <div className="fields two">
        <label>
          Name
          <input name="name" defaultValue={project?.name ?? ""} required />
        </label>
        <label>
          Code
          <input name="code" defaultValue={project?.code ?? ""} required />
        </label>
        <label>
          Client
          <input name="clientName" defaultValue={project?.clientName ?? ""} />
        </label>
        <label>
          Owner
          <select name="ownerId" defaultValue={project?.ownerId ?? owners[0]?.id ?? ""}>
            {owners.map((owner) => (
              <option key={owner.id} value={owner.id}>
                {owner.name} · {owner.email}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Summary
        <textarea name="summary" defaultValue={project?.summary ?? ""} required />
      </label>
      <label>
        Weekly note
        <textarea name="weeklyNote" defaultValue={project?.weeklyNote ?? ""} />
      </label>
      <label className="check">
        <input name="archived" type="checkbox" defaultChecked={project?.archived ?? false} />
        Archived (skipped by the weekly job)
      </label>
      <Submit>{project ? "Save project" : "Create project"}</Submit>
    </form>
  );
}
