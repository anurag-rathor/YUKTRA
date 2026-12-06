import { Link } from "react-router-dom";
import { ArrowRight, UserRound, FolderKanban, Inbox, Users, Search, ShieldCheck } from "lucide-react";

export default function Overview() {
  const available = [[UserRound,"Developer profiles","Create and edit profile details, skills and social links."],[Search,"Skill discovery","Discover developers by query, skill ID and availability."],[FolderKanban,"Projects","Create, browse and open public project details."],[Inbox,"Applications","Submit applications and let project owners accept or reject them."],[Users,"Team workflow","Move from discovery to project application and owner review."],[ShieldCheck,"Protected access","Authenticate for application actions and account management."]];
  return (
    <div className="public-inner content-page">
      <div className="public-page-heading"><span className="eyebrow">PLATFORM OVERVIEW</span><h1>A complete MVP collaboration workflow.</h1><p>YUKTRA connects developer profiles with project ideas through clear discovery and application flows.</p></div>
      <section className="feature-grid">{available.map(([Icon,title,text]) => <article className="feature-card" key={title}><div className="feature-icon"><Icon size={20} /></div><h3>{title}</h3><p>{text}</p></article>)}</section>
      <section className="workflow-section"><div className="section-intro"><span className="eyebrow">WORKFLOW</span><h2>How a collaboration begins</h2></div><div className="process-grid">{["Create account","Complete profile","Discover people or projects","Submit an application","Owner review and collaboration"].map((step,index)=><article key={step}><span>0{index+1}</span><h3>{step}</h3></article>)}</div></section>
      <section className="roadmap-grid"><article><span className="eyebrow">AVAILABLE MVP</span><h2>Included today</h2><ul><li>Registration and login</li><li>Developer discovery and public profiles</li><li>Project discovery and creation</li><li>Project applications and owner review</li><li>Profile editing</li></ul></article><article><span className="eyebrow">ROADMAP</span><h2>Not yet advertised as live</h2><ul><li>Real-time chat</li><li>Payments and subscriptions</li><li>Video calling</li><li>GitHub OAuth</li><li>File uploads</li></ul></article></section>
      <section className="final-cta"><div><span className="eyebrow">EXPLORE DEVCOLLAB</span><h2>Find people to build with.</h2></div><Link className="primary-btn" to="/developers">Discover developers <ArrowRight size={16} /></Link></section>
    </div>
  );
}
