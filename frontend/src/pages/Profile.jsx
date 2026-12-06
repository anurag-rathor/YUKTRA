import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { userService } from "../services/userService";
import { useAuth } from "../hooks/useAuth";
import { validateUrl, nameError } from "../utils/validators";
import Loader from "../components/common/Loader";
import Toast from "../components/common/Toast";

export default function Profile() {
  const { loadCurrentUser } = useAuth();
  const [form, setForm] = useState({ name: "", bio: "", location: "", avatarUrl: "", githubUrl: "", linkedinUrl: "", portfolioUrl: "", availability: "OPEN_TO_COLLABORATION", skills: "" });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [toast, setToast] = useState(null);
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const payload = await userService.getMe();
        const data = payload.data || payload;
        if (active) setForm({
          name: data.name || "", bio: data.bio || "", location: data.location || "", avatarUrl: data.avatarUrl || "",
          githubUrl: data.githubUrl || "", linkedinUrl: data.linkedinUrl || "", portfolioUrl: data.portfolioUrl || "",
          availability: data.availability || "OPEN_TO_COLLABORATION",
          skills: (Array.isArray(data.skills) ? data.skills : []).map((skill) => skill.name).filter(Boolean).join(", "),
        });
      } catch (error) { if (active) setApiError(error.message); } finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    const nameIssue = nameError(form.name);
    if (nameIssue) next.name = nameIssue;
    if (form.bio.length > 1000) next.bio = "Bio cannot exceed 1000 characters";
    if (form.location.length > 120) next.location = "Location cannot exceed 120 characters";
    const skillNames = form.skills.split(",").map((skill) => skill.trim()).filter(Boolean);
    if (skillNames.some((skill) => skill.length > 50)) {
      next.skills = "Each skill name must be 50 characters or fewer.";
    }
    ["avatarUrl", "githubUrl", "linkedinUrl", "portfolioUrl"].forEach((key) => {
      const issue = validateUrl(form[key]);
      if (issue) next[key] = issue;
    });
    setErrors(next); setApiError("");
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      await userService.updateMe({
        name: form.name.trim(), bio: form.bio.trim(), location: form.location.trim(), avatarUrl: form.avatarUrl.trim(),
        githubUrl: form.githubUrl.trim(), linkedinUrl: form.linkedinUrl.trim(), portfolioUrl: form.portfolioUrl.trim(),
        availability: form.availability,
        skillNames,
      });
      await loadCurrentUser();
      setToast({ type: "success", message: "Profile updated successfully." });
    } catch (error) { setApiError(error.message); } finally { setBusy(false); }
  };

  if (loading) return <Loader text="Loading profile…" />;
  return (
    <div className="form-page">
      <Toast toast={toast} onClose={() => setToast(null)} />
      <div className="page-heading"><div><span className="eyebrow">PERSONAL INFORMATION</span><h1>My profile</h1><p>Keep your developer profile accurate and discoverable.</p></div></div>
      <form className="form-card" onSubmit={submit}>
        {apiError && <div className="form-error" role="alert">{apiError}</div>}
        <div className="form-grid">
          <div className="field"><label htmlFor="name">Name</label><input className="text-input" id="name" value={form.name} onChange={(e) => set("name", e.target.value)} />{errors.name && <small className="field-error">{errors.name}</small>}</div>
          <div className="field"><label htmlFor="location">Location</label><input className="text-input" id="location" value={form.location} onChange={(e) => set("location", e.target.value)} />{errors.location && <small className="field-error">{errors.location}</small>}</div>
        </div>
        <div className="field"><label htmlFor="bio">Bio</label><textarea className="text-input" id="bio" rows="4" maxLength="1000" value={form.bio} onChange={(e) => set("bio", e.target.value)} /><span className="character-count">{form.bio.length}/1000</span>{errors.bio && <small className="field-error">{errors.bio}</small>}</div>
        <div className="form-grid">
          <div className="field"><label htmlFor="availability">Availability</label><select className="text-input" id="availability" value={form.availability} onChange={(e) => set("availability", e.target.value)}><option value="OPEN_TO_COLLABORATION">Open to collaboration</option><option value="BUSY">Busy</option><option value="NOT_AVAILABLE">Not available</option></select></div>
          <div className="field"><label htmlFor="avatarUrl">Avatar URL</label><input className="text-input" id="avatarUrl" value={form.avatarUrl} onChange={(e) => set("avatarUrl", e.target.value)} />{errors.avatarUrl && <small className="field-error">{errors.avatarUrl}</small>}</div>
        </div>
        <div className="form-grid">
          <div className="field"><label htmlFor="githubUrl">GitHub URL</label><input className="text-input" id="githubUrl" value={form.githubUrl} onChange={(e) => set("githubUrl", e.target.value)} />{errors.githubUrl && <small className="field-error">{errors.githubUrl}</small>}</div>
          <div className="field"><label htmlFor="linkedinUrl">LinkedIn URL</label><input className="text-input" id="linkedinUrl" value={form.linkedinUrl} onChange={(e) => set("linkedinUrl", e.target.value)} />{errors.linkedinUrl && <small className="field-error">{errors.linkedinUrl}</small>}</div>
        </div>
        <div className="field"><label htmlFor="portfolioUrl">Portfolio URL</label><input className="text-input" id="portfolioUrl" value={form.portfolioUrl} onChange={(e) => set("portfolioUrl", e.target.value)} />{errors.portfolioUrl && <small className="field-error">{errors.portfolioUrl}</small>}</div>
        <div className="field"><label htmlFor="skills">Skills <span className="label-hint">(comma-separated names)</span></label><input className="text-input" id="skills" value={form.skills} onChange={(e) => set("skills", e.target.value)} placeholder="React, Node.js, PostgreSQL" aria-invalid={Boolean(errors.skills)} aria-describedby={errors.skills ? "skills-error" : undefined} />{errors.skills && <small className="field-error" id="skills-error">{errors.skills}</small>}</div>
        <button type="submit" className="primary-btn compact" disabled={busy}><Save size={17} /> {busy ? "Saving…" : "Save profile"}</button>
      </form>
    </div>
  );
}
