import { useEffect, useState } from "react";
import { ArrowUpRight, Plus, Users, FolderKanban } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { projectService } from "../services/projectService";
import { developerService } from "../services/developerService";
import Loader from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";
import EmptyState from "../components/common/EmptyState";
import ProjectCard from "../components/projects/ProjectCard";
import DeveloperCard from "../components/developers/DeveloperCard";

export default function Dashboard() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [developers, setDevelopers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [projectPayload, developerPayload] = await Promise.all([
        projectService.list({ page: 1, limit: 6 }),
        developerService.list({ page: 1, limit: 3 }),
      ]);
      setProjects(projectPayload.data?.items || []);
      setDevelopers(developerPayload.data?.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <Loader text="Loading your workspace…" />;
  return (
    <div className="dashboard-page">
      {error && <ErrorMessage message={error} onRetry={load} />}
      <section className="welcome-section">
        <div><span className="eyebrow">YOUR DEVELOPER SPACE</span><h1>Welcome back, {user?.name || "Developer"}.</h1><p>Find people to build with and keep your projects moving.</p></div>
        <Link className="primary-btn create-btn" to="/app/projects/create"><Plus size={18} /> Create project</Link>
      </section>
      <section className="stats-grid">
        <div className="stat-card"><div className="stat-icon blue"><FolderKanban /></div><span>Visible projects</span><h2>{projects.length}</h2><small>Returned from the project API</small></div>
        <div className="stat-card"><div className="stat-icon purple"><Users /></div><span>Recommended developers</span><h2>{developers.length}</h2><small>Returned from the developer API</small></div>
      </section>
      <section className="content-section">
        <div className="section-heading"><div><h2>Recent projects</h2><p>Explore active and idea-stage work.</p></div><Link className="text-btn" to="/app/projects">View all <ArrowUpRight size={16} /></Link></div>
        {projects.length ? <div className="projects-grid">{projects.slice(0, 3).map((project) => <ProjectCard key={project.id} project={project} basePath="/app/projects" />)}</div> : <EmptyState icon={FolderKanban} title="No projects yet" message="Create a project or check back after more developers add work." action={<Link className="primary-btn compact" to="/app/projects/create">Create project</Link>} />}
      </section>
      <section className="content-section">
        <div className="section-heading"><div><h2>Recommended developers</h2><p>People currently visible in the developer network.</p></div><Link className="text-btn" to="/app/developers">Discover <ArrowUpRight size={16} /></Link></div>
        {developers.length ? <div className="developer-grid">{developers.map((developer) => <DeveloperCard key={developer.id} developer={developer} basePath="/app/developers" />)}</div> : <EmptyState icon={Users} title="No developers found" message="The developer directory will appear when the API has profiles." />}
      </section>
    </div>
  );
}
