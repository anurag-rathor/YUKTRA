import { ExternalLink, MapPin } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { Link } from "react-router-dom";

export default function DeveloperCard({ developer, basePath = "/developers" }) {
  const skills = Array.isArray(developer.skills) ? developer.skills : [];
  const initials = (developer.name || "Dev").split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const availability = (developer.availability || "NOT_AVAILABLE").replaceAll("_", " ");
  return (
    <article className="developer-card">
      <div className="developer-card-top">
        {developer.avatarUrl ? <img className="developer-avatar" src={developer.avatarUrl} alt="" /> : <div className="developer-avatar">{initials}</div>}
        <span className={`availability-badge ${developer.availability === "OPEN_TO_COLLABORATION" ? "is-available" : "is-busy"}`}>
          <span className="availability-dot" />{availability}
        </span>
      </div>
      <h3>{developer.name}</h3>
      <p className="developer-bio">{developer.bio || "Developer profile"}</p>
      {developer.location && <div className="developer-meta"><span><MapPin size={14} />{developer.location}</span></div>}
      <div className="developer-skills">{skills.length ? skills.map((skill) => <span key={skill.id || skill.name || skill}>{skill.name || skill}</span>) : <span>No skills listed</span>}</div>
      <div className="developer-card-footer">
        <div className="social-links">
          {developer.githubUrl && <a href={developer.githubUrl} target="_blank" rel="noreferrer" aria-label="GitHub"><FaGithub /></a>}
          {developer.linkedinUrl && <a href={developer.linkedinUrl} target="_blank" rel="noreferrer" aria-label="LinkedIn"><FaLinkedin /></a>}
        </div>
        <Link className="profile-btn" to={`${basePath}/${developer.id}`}>View profile <ExternalLink size={15} /></Link>
      </div>
    </article>
  );
}
