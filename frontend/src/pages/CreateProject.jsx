import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { projectService } from "../services/projectService";

export default function CreateProject() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: "", description: "", visibility: "PUBLIC", status: "IDEA", maxMembers: 5, skillIds: "" });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    if (form.title.trim().length < 3 || form.title.trim().length > 100) next.title = "Title must be 3–100 characters";
    if (form.description.trim().length < 10 || form.description.trim().length > 4000) next.description = "Description must be 10–4000 characters";
    if (!Number.isInteger(Number(form.maxMembers)) || Number(form.maxMembers) < 1) next.maxMembers = "Enter a valid team size";
    setErrors(next); setApiError("");
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      const payload = await projectService.create({
        title: form.title.trim(), description: form.description.trim(), visibility: form.visibility, status: form.status,
        maxMembers: Number(form.maxMembers),
        skillIds: form.skillIds ? form.skillIds.split(",").map((id) => id.trim()).filter(Boolean) : [],
      });
      const data = payload.data || payload;
      if (data?.id) navigate(`/app/projects/${data.id}`);
      else setApiError("Project was created, but the API did not return a project ID.");
    } catch (error) { setApiError(error.message); } finally { setBusy(false); }
  };
  return (
    <div className="form-page">
      <div className="page-heading"><div><span className="eyebrow">START SOMETHING NEW</span><h1>Create a project</h1><p>Describe the idea and the skills your team will need.</p></div></div>
      <form className="form-card" onSubmit={submit}>
        {apiError && <div className="form-error" role="alert">{apiError}</div>}
        <div className="field"><label htmlFor="title">Project title</label><input className="text-input" id="title" value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. YUKTRA" />{errors.title && <small className="field-error">{errors.title}</small>}</div>
        <div className="field"><label htmlFor="description">Description</label><textarea className="text-input" id="description" rows="5" value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="What are you building and who should join?" /><span className="character-count">{form.description.length}/4000</span>{errors.description && <small className="field-error">{errors.description}</small>}</div>
        <div className="form-grid">
          <div className="field"><label htmlFor="visibility">Visibility</label><select className="text-input" id="visibility" value={form.visibility} onChange={(e) => set("visibility", e.target.value)}><option value="PUBLIC">Public</option><option value="PRIVATE">Private</option></select></div>
          <div className="field"><label htmlFor="status">Status</label><select className="text-input" id="status" value={form.status} onChange={(e) => set("status", e.target.value)}><option value="IDEA">Idea</option><option value="IN_PROGRESS">In progress</option><option value="COMPLETED">Completed</option><option value="ARCHIVED">Archived</option></select></div>
          <div className="field"><label htmlFor="maxMembers">Maximum members</label><input className="text-input" id="maxMembers" type="number" min="1" value={form.maxMembers} onChange={(e) => set("maxMembers", e.target.value)} />{errors.maxMembers && <small className="field-error">{errors.maxMembers}</small>}</div>
        </div>
        <div className="field"><label htmlFor="skillIds">Skill IDs <span className="label-hint">(comma-separated; backend skill endpoint is not currently defined)</span></label><input className="text-input" id="skillIds" value={form.skillIds} onChange={(e) => set("skillIds", e.target.value)} placeholder="uuid-1, uuid-2" /></div>
        <button type="submit" className="primary-btn compact" disabled={busy}>{busy ? "Creating…" : "Create project"} <ArrowRight size={17} /></button>
      </form>
    </div>
  );
}
