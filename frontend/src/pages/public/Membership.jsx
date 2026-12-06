import { Link } from "react-router-dom";
import { Check, ArrowRight } from "lucide-react";

export default function Membership() {
  return (
    <div className="public-inner content-page">
      <div className="public-page-heading centered"><span className="eyebrow">MEMBERSHIP</span><h1>Start building with a plan that fits.</h1><p>Subscription payments are not implemented. The following plans describe proposed product tiers.</p></div>
      <div className="public-pricing-grid membership-full">
        <article><span className="plan-label">FREE · AVAILABLE</span><h2>Free</h2><p>Create an account and use the core MVP workflow.</p><ul><li><Check size={15} /> Create developer profile</li><li><Check size={15} /> Discover developers</li><li><Check size={15} /> Browse public projects</li><li><Check size={15} /> Create projects within backend limits</li><li><Check size={15} /> Apply to collaboration opportunities</li></ul><Link className="primary-btn" to="/register">Get started free <ArrowRight size={16} /></Link></article>
        <article className="featured-plan"><span className="plan-label">PRO · PLANNED</span><h2>Pro</h2><p>Proposed enhancements for members as the product evolves.</p><ul><li><Check size={15} /> Proposed enhanced profile visibility</li><li><Check size={15} /> Proposed advanced discovery filters</li><li><Check size={15} /> Proposed additional profile customization</li><li><Check size={15} /> Proposed premium member benefits</li></ul><Link className="secondary-btn" to="/contact">Register interest <ArrowRight size={16} /></Link><small>Planned feature — no subscription or payment is created.</small></article>
      </div>
    </div>
  );
}
