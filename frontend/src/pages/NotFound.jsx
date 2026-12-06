import { Link } from "react-router-dom";
import { Compass } from "lucide-react";

export default function NotFound() {
  return <div className="not-found"><Compass size={38} /><h1>Page not found</h1><p>The page you requested does not exist.</p><Link className="primary-btn compact" to="/dashboard">Go to dashboard</Link></div>;
}
