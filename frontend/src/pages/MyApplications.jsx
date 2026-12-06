import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Inbox } from "lucide-react";
import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";
import { applicationService } from "../services/applicationService";

export default function MyApplications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const payload = await applicationService.listMine();
      setItems(payload.data?.items || []);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    applicationService.listMine()
      .then((payload) => {
        if (active) setItems(payload.data?.items || []);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  return (
    <div className="directory-page">
      <div className="directory-heading"><div><span className="eyebrow">YOUR PROJECT REQUESTS</span><h1>My applications</h1><p>Track the status of your project applications.</p></div></div>
      {loading ? <Loader text="Loading applications…" /> : error ? <ErrorMessage message={error} onRetry={load} /> : items.length ? (
        <div className="applications-list">{items.map((application) => (
          <article className="application-row" key={application.id}>
            <div>
              <strong>{application.project.title}</strong>
              <span className={`application-status status-${application.status.toLowerCase()}`}>{application.status}</span>
              <p>{application.message || "No message provided."}</p>
            </div>
            <Link className="secondary-btn" to={`/app/projects/${application.project.id}`}>View project</Link>
          </article>
        ))}</div>
      ) : <EmptyState icon={Inbox} title="No applications yet" message="When you apply to join a project, its status will appear here." />}
    </div>
  );
}
