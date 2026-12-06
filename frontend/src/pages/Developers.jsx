import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, Users, X } from "lucide-react";
import { developerService } from "../services/developerService";
import Loader from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";
import EmptyState from "../components/common/EmptyState";
import DeveloperCard from "../components/developers/DeveloperCard";

export default function Developers() {
  const [search, setSearch] = useState("");
  const [availability, setAvailability] = useState("");
  const [skillId, setSkillId] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const payload = await developerService.list({ q: search, skillId, availability, page, limit: 20 });
      setItems(payload.data?.items || []);
      setPagination(payload.data?.pagination || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [page, availability]);

  const submitSearch = (event) => { event.preventDefault(); setPage(1); load(); };
  const clearFilters = () => { setSearch(""); setAvailability(""); setSkillId(""); setPage(1); };

  return (
    <div className="directory-page">
      <div className="directory-heading"><div><span className="eyebrow">BUILD YOUR NETWORK</span><h1>Discover developers</h1><p>Find developers by name, skill and availability.</p></div>{pagination && <div className="directory-count"><Users size={18} />{pagination.total || items.length} developers</div>}</div>
      <form className="directory-toolbar" onSubmit={submitSearch}>
        <div className="directory-search"><Search size={18} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search developers…" aria-label="Search developers" />{search && <button type="button" className="search-clear" onClick={() => setSearch("")} aria-label="Clear search"><X size={16} /></button>}</div>
        <div className="directory-search"><input value={skillId} onChange={(e) => setSkillId(e.target.value)} placeholder="Skill ID" aria-label="Skill ID filter" /></div>
        <button className="secondary-btn" type="submit">Search</button>
        <div className="filter-control"><SlidersHorizontal size={17} /><select value={availability} onChange={(e) => { setPage(1); setAvailability(e.target.value); }} aria-label="Availability filter"><option value="">All availability</option><option value="OPEN_TO_COLLABORATION">Open to collaboration</option><option value="BUSY">Busy</option><option value="NOT_AVAILABLE">Not available</option></select></div>
      </form>
      {skillId && <div className="active-filter">Skill filter: {skillId}</div>}
      {loading ? <Loader text="Loading developers…" /> : error ? <ErrorMessage message={error} onRetry={load} /> : items.length ? (
        <>
          <div className="developer-grid">{items.map((developer) => <DeveloperCard key={developer.id} developer={developer} basePath="/app/developers" />)}</div>
          {pagination && <div className="pagination"><button type="button" className="secondary-btn" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {pagination.page || page} of {pagination.totalPages || 1}</span><button type="button" className="secondary-btn" disabled={(pagination.totalPages || 1) <= page} onClick={() => setPage(page + 1)}>Next</button></div>}
        </>
      ) : <EmptyState icon={Users} title="No developers found" message="Try another search or clear the filters." action={<button type="button" className="secondary-btn" onClick={clearFilters}>Clear filters</button>} />}
    </div>
  );
}
