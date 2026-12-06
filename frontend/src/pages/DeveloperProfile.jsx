import { useEffect, useState } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import { ArrowLeft, MapPin, Globe } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { developerService } from "../services/developerService";
import Loader from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";

export default function DeveloperProfile() {
  const { id } = useParams();
  const location = useLocation();
  const [developer, setDeveloper] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = async () => {
    setLoading(true); setError("");
    try { const payload = await developerService.getById(id); setDeveloper(payload.data || payload); }
    catch (err) { setError(err.message); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [id]);
  if (loading) return <Loader text="Loading developer profile…" />;
  if (error) return <ErrorMessage message={error} onRetry={load} />;
  if (!developer) return <ErrorMessage title="Profile unavailable" />;
  const initials = (developer.name || "Dev").split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const skills = Array.isArray(developer.skills) ? developer.skills : [];
  return (
    <div className="detail-page">
      <Link className="back-link" to={location.pathname.startsWith("/app") ? "/app/developers" : "/developers"}><ArrowLeft size={16} /> Back to developers</Link>
      <div className="profile-hero">
        {developer.avatarUrl ? <img className="profile-avatar" src={developer.avatarUrl} alt="" /> : <div className="profile-avatar">{initials}</div>}
        <div><span className="eyebrow">DEVELOPER PROFILE</span><h1>{developer.name}</h1><p>{developer.bio || "No bio added."}</p>{developer.location && <span className="detail-meta"><MapPin size={15} /> {developer.location}</span>}</div>
      </div>
      <div className="detail-grid">
        <section className="content-card"><h2>Skills</h2><div className="tech-list">{skills.length ? skills.map((skill) => <span key={skill.id || skill.name || skill}>{skill.name || skill}</span>) : <p className="muted">No skills listed.</p>}</div></section>
        <section className="content-card"><h2>Links</h2><div className="profile-links">{developer.githubUrl && <a href={developer.githubUrl} target="_blank" rel="noreferrer"><FaGithub size={17} /> GitHub</a>}{developer.linkedinUrl && <a href={developer.linkedinUrl} target="_blank" rel="noreferrer"><FaLinkedin size={17} /> LinkedIn</a>}{developer.portfolioUrl && <a href={developer.portfolioUrl} target="_blank" rel="noreferrer"><Globe size={17} /> Portfolio</a>}{!developer.githubUrl && !developer.linkedinUrl && !developer.portfolioUrl && <p className="muted">No public links added.</p>}</div></section>
      </div>
    </div>
  );
}
