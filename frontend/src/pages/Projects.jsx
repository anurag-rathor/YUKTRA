import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, FolderKanban, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { projectService } from "../services/projectService";
import Loader from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";
import EmptyState from "../components/common/EmptyState";
import ProjectCard from "../components/projects/ProjectCard";

export default function Projects() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [skillId, setSkillId] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = async () => {
    setLoading(true); setError("");
    try { const payload = await projectService.list({ q: search, status, skillId, page, limit: 20 }); setItems(payload.data?.items || []); setPagination(payload.data?.pagination || null); }
    catch (err) { setError(err.message); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [page, status]);
  const submit = (event) => { event.preventDefault(); setPage(1); load(); };
  return (
    <div className="directory-page">
      <div className="directory-heading"><div><span className="eyebrow">FIND YOUR NEXT BUILD</span><h1>Explore projects</h1><p>Discover open ideas and active development work.</p></div><Link className="primary-btn compact" to="/app/projects/create"><Plus size={17} /> Create project</Link></div>
      <form className="directory-toolbar" onSubmit={submit}>
        <div className="directory-search"><Search size={18} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search projects…" /></div>
        <div className="directory-search"><input value={skillId} onChange={(e) => setSkillId(e.target.value)} placeholder="Skill ID" aria-label="Skill ID filter" /></div>
        <button className="secondary-btn" type="submit">Search</button>
        <div className="filter-control"><SlidersHorizontal size={17} /><select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All statuses</option><option value="IDEA">Idea</option><option value="IN_PROGRESS">In progress</option><option value="COMPLETED">Completed</option><option value="ARCHIVED">Archived</option></select></div>
      </form>
      {loading ? (
        <Loader text="Loading projects…" />
      ) : error ? (
        <ErrorMessage message={error} onRetry={load} />
      ) : items.length ? (
        <>
          <div className="projects-grid">
            {items.map((project) => <ProjectCard key={project.id} project={project} basePath="/app/projects" />)}
          </div>
          {pagination && (
            <div className="pagination">
              <button type="button" className="secondary-btn" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span>Page {pagination.page || page} of {pagination.totalPages || 1}</span>
              <button type="button" className="secondary-btn" disabled={(pagination.totalPages || 1) <= page} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          )}
        </>
      ) : (
        <EmptyState icon={FolderKanban} title="No projects found" message="Try another search or create the first project." action={<Link className="primary-btn compact" to="/app/projects/create">Create project</Link>} />
      )}
    </div>
  );
}
