import { Submit } from "@/components/submit";
import { dateInputValue } from "@/lib/report";
import { saveMilestone } from "@/server/project-actions";

export function MilestoneEditor({
  milestone,
  projects,
  projectId,
}: {
  milestone?: { id: string; title: string; detail: string; status: string; dueOn: Date; projectId: string };
  projects: { id: string; name: string; code: string }[];
  projectId?: string;
}) {
  return (
    <form className="fields" action={saveMilestone}>
      {milestone ? <input type="hidden" name="id" value={milestone.id} /> : null}
      <label>
        Project
        <select name="projectId" defaultValue={milestone?.projectId ?? projectId ?? projects[0]?.id ?? ""}>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.code} · {project.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Title
        <input name="title" defaultValue={milestone?.title ?? ""} required />
      </label>
      <label>
        Detail
        <textarea name="detail" defaultValue={milestone?.detail ?? ""} />
      </label>
      <div className="fields two">
        <label>
          Due
          <input name="dueOn" type="date" defaultValue={milestone ? dateInputValue(milestone.dueOn) : ""} required />
        </label>
        <label>
          Status
          <select name="status" defaultValue={milestone?.status ?? "open"}>
            <option value="open">Open</option>
            <option value="done">Done</option>
          </select>
        </label>
      </div>
      <Submit>{milestone ? "Save milestone" : "Add milestone"}</Submit>
    </form>
  );
}
