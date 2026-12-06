import { ArrowUpRight, Users } from "lucide-react";
import { Link } from "react-router-dom";

export default function ProjectCard({ project, basePath = "/overview" }) {
  const skills = Array.isArray(project.skills) ? project.skills : [];
  return (
    <article className="project-card">
      <div className="project-card-top">
        <span className={`status status-${(project.status || "IDEA").toLowerCase()}`}>{(project.status || "IDEA").replaceAll("_", " ")}</span>
        <span className="visibility-label">{project.visibility || "PUBLIC"}</span>
      </div>
      <h3>{project.title}</h3>
      <p>{project.description}</p>
      <div className="tech-list">{skills.length ? skills.map((skill) => <span key={skill.id || skill.name || skill}>{skill.name || skill}</span>) : <span>Skills not listed</span>}</div>
      <div className="project-card-footer">
        <span><Users size={14} /> {project.maxMembers ? `Up to ${project.maxMembers}` : "Team size not listed"}</span>
        <Link to={`${basePath}/${project.id}`} aria-label={`Open ${project.title}`}><ArrowUpRight size={17} /></Link>
      </div>
    </article>
  );
}
