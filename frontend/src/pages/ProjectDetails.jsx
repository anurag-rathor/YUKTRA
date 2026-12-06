import { useEffect, useState } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import { ArrowLeft, Users, Eye, Check, X } from "lucide-react";
import { projectService } from "../services/projectService";
import { applicationService } from "../services/applicationService";
import { useAuth } from "../hooks/useAuth";
import Loader from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";
import ConfirmDialog from "../components/common/ConfirmDialog";
import Toast from "../components/common/Toast";

export default function ProjectDetails() {
  const { projectId } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [applyError, setApplyError] = useState("");
  const [applying, setApplying] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [reviewBusy, setReviewBusy] = useState(false);

  const load = async () => {
    setLoading(true); setError("");
    try {
      const payload = await projectService.getById(projectId);
      const data = payload.data || payload;
      setProject(data);
      const ownerId = data.ownerId || data.owner?.id;
      if (ownerId && ownerId === user?.id) {
        try { const appPayload = await applicationService.listForProject(projectId); setApplications(appPayload.data?.items || appPayload.data || []); } catch (appError) { setApplyError(appError.message); }
      }
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [projectId, user?.id]);

  const apply = async (event) => {
    event.preventDefault(); setApplyError("");
    if (!message.trim()) { setApplyError("Write a short application message."); return; }
    if (message.length > 1000) { setApplyError("Application message cannot exceed 1000 characters."); return; }
    setApplying(true);
    try { await applicationService.apply(projectId, message.trim()); setToast({ type: "success", message: "Application submitted." }); setMessage(""); }
    catch (err) { setApplyError(err.message); } finally { setApplying(false); }
  };

  const review = async (status) => {
    if (!confirm) return;
    setReviewBusy(true);
    try { await applicationService.review(confirm.id, status); setApplications((current) => current.map((item) => item.id === confirm.id ? { ...item, status } : item)); setToast({ type: "success", message: `Application ${status.toLowerCase()}.` }); setConfirm(null); }
    catch (err) { setToast({ type: "error", message: err.message }); setConfirm(null); } finally { setReviewBusy(false); }
  };

  if (loading) return <Loader text="Loading project…" />;
  if (error) return <ErrorMessage message={error} onRetry={load} />;
  if (!project) return <ErrorMessage title="Project unavailable" />;
  const ownerId = project.ownerId || project.owner?.id;
  const isOwner = Boolean(ownerId && ownerId === user?.id);
  const isPublicRoute = !location.pathname.startsWith("/app/");
  const skills = Array.isArray(project.skills) ? project.skills : [];
  return (
    <div className="detail-page">
      <Toast toast={toast} onClose={() => setToast(null)} />
      <Link className="back-link" to={isPublicRoute ? "/overview" : "/app/projects"}><ArrowLeft size={16} /> Back to projects</Link>
      <div className="project-hero"><div><span className="eyebrow">{project.status?.replaceAll("_", " ") || "IDEA"} · {project.visibility || "PUBLIC"}</span><h1>{project.title}</h1><p>{project.description}</p></div></div>
      <div className="detail-grid">
        <section className="content-card"><h2>Project details</h2><div className="detail-rows"><div><span>Status</span><strong>{project.status || "IDEA"}</strong></div><div><span>Visibility</span><strong><Eye size={15} /> {project.visibility || "PUBLIC"}</strong></div>{project.maxMembers != null && <div><span>Team capacity</span><strong><Users size={15} /> {project.maxMembers}</strong></div>}{project.currentMembers != null && <div><span>Current members</span><strong>{project.currentMembers}</strong></div>}{project.owner && <div><span>Owner</span><strong>{project.owner.name}</strong></div>}</div><h3>Skills</h3><div className="tech-list">{skills.length ? skills.map((skill) => <span key={skill.id || skill.name || skill}>{skill.name || skill}</span>) : <p className="muted">No skills listed.</p>}</div></section>
        {!isOwner && <section className="content-card"><h2>Apply to join</h2>{!user ? <Link className="primary-btn compact" to="/login">Sign in to apply</Link> : project.status === "ARCHIVED" || project.status === "COMPLETED" ? <p className="muted">This project is not currently accepting applications.</p> : <form onSubmit={apply}>{applyError && <div className="form-error" role="alert">{applyError}</div>}<div className="field"><label htmlFor="applicationMessage">Message</label><textarea className="text-input" id="applicationMessage" rows="6" maxLength="1000" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Describe how you can contribute…" /><span className="character-count">{message.length}/1000</span></div><button className="primary-btn compact" type="submit" disabled={applying}>{applying ? "Submitting…" : "Submit application"}</button></form>}</section>}
      </div>
      {isOwner && <section className="content-card applications-card"><h2>Incoming applications</h2>{applications.length ? <div className="applications-list">{applications.map((application) => { const applicant = application.applicant || application.user || application.developer; return <article className="application-row" key={application.id}><div><strong>{applicant?.name || "Applicant"}</strong><span className={`application-status status-${application.status?.toLowerCase()}`}>{application.status}</span><p>{application.message || "No message provided."}</p></div>{application.status === "PENDING" && <div className="application-actions"><button type="button" className="success-btn" onClick={() => setConfirm({ id: application.id, status: "ACCEPTED" })}><Check size={16} /> Accept</button><button type="button" className="danger-btn" onClick={() => setConfirm({ id: application.id, status: "REJECTED" })}><X size={16} /> Reject</button></div>}</article>; })}</div> : <p className="muted">No applications have been received.</p>}</section>}
      <ConfirmDialog open={Boolean(confirm)} title={`${confirm?.status === "ACCEPTED" ? "Accept" : "Reject"} application?`} message="This action will be sent to the backend and may affect project membership." confirmLabel={confirm?.status === "ACCEPTED" ? "Accept" : "Reject"} danger={confirm?.status === "REJECTED"} onConfirm={() => review(confirm.status)} onCancel={() => setConfirm(null)} busy={reviewBusy} />
    </div>
  );
}
