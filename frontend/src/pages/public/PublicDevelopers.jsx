import { useEffect, useState } from "react";
import { Search, Users } from "lucide-react";
import { developerService } from "../../services/developerService";
import DeveloperCard from "../../components/developers/DeveloperCard";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";

export default function PublicDevelopers() {
  const [search, setSearch] = useState("");
  const [availability, setAvailability] = useState("");
  const [skillId, setSkillId] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true); setError("");
    try {
      const payload = await developerService.list({ q: search, skillId, availability, page, limit: 20 });
      setItems(payload.data?.items || []);
      setPagination(payload.data?.pagination || null);
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [page, availability]);

  const submit = (event) => { event.preventDefault(); setPage(1); load(); };
  return (
    <div className="public-inner">
      <div className="public-page-heading"><span className="eyebrow">DEVELOPER NETWORK</span><h1>Discover developers</h1><p>Search public profiles and find people whose skills complement your next project.</p></div>
      <form className="public-directory-toolbar" onSubmit={submit}>
        <div className="directory-search"><Search size={18} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search developers" /></div>
        <input className="public-select" value={skillId} onChange={(e) => setSkillId(e.target.value)} placeholder="Skill ID" aria-label="Skill ID" />
        <select className="public-select" value={availability} onChange={(e) => { setAvailability(e.target.value); setPage(1); }}><option value="">All availability</option><option value="OPEN_TO_COLLABORATION">Open to collaboration</option><option value="BUSY">Busy</option><option value="NOT_AVAILABLE">Not available</option></select>
        <button className="primary-btn" type="submit">Search</button>
      </form>
      {loading ? <Loader text="Loading developers…" /> : error ? <ErrorMessage message={error} onRetry={load} /> : items.length ? (
        <>
          <div className="public-card-grid">{items.map((developer) => <DeveloperCard key={developer.id} developer={developer} />)}</div>
          {pagination && <div className="pagination"><button type="button" className="secondary-btn" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {pagination.page || page} of {pagination.totalPages || 1}</span><button type="button" className="secondary-btn" disabled={(pagination.totalPages || 1) <= page} onClick={() => setPage(page + 1)}>Next</button></div>}
        </>
      ) : <div className="public-empty"><Users size={28} /><h3>No developers found</h3><p>Try another search or check back after the developer network grows.</p></div>}
    </div>
  );
}
