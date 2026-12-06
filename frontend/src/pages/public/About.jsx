import { Link } from "react-router-dom";
import { ArrowRight, Handshake, Lightbulb, Users, TrendingUp } from "lucide-react";

export default function About() {
  const values = [[Handshake, "Collaboration", "Great work starts with people helping people."],[Lightbulb, "Innovation", "Make room for practical ideas and experimental builds."],[Users, "Community", "Create trust through transparent developer connections."],[TrendingUp, "Growth", "Help developers learn and contribute through real projects."]];
  return (
    <div className="public-inner content-page">
      <div className="public-page-heading"><span className="eyebrow">ABOUT YUKTRA</span><h1>Developers build better together.</h1><p>YUKTRA is a focused collaboration platform designed to help developers discover one another and organize project participation.</p></div>
      <section className="about-story"><div><span>Our mission</span><h2>Make finding the right collaborator feel natural.</h2></div><p>Many developers have strong ideas or valuable skills but struggle to find the right people. Our mission is to reduce that friction with discoverable profiles and structured project applications.</p></section>
      <section className="public-info-grid"><article><span>01</span><h3>The problem</h3><p>Ideas and skills are often scattered across chat groups, social feeds and informal networks. Finding a reliable collaborator can take time and context.</p></article><article><span>02</span><h3>Our approach</h3><p>YUKTRA brings developer profiles, skill interests and project opportunities into a single focused workflow.</p></article><article><span>03</span><h3>Our vision</h3><p>A developer community where people can contribute, learn and build meaningful products together.</p></article></section>
      <section className="values-section"><div className="section-intro"><span className="eyebrow">CORE VALUES</span><h2>What guides the platform</h2></div><div className="public-info-grid">{values.map(([Icon, title, text]) => <article key={title}><Icon size={22} /><h3>{title}</h3><p>{text}</p></article>)}</div></section>
      <section className="final-cta"><div><span className="eyebrow">JOIN THE COMMUNITY</span><h2>Build your next collaboration.</h2></div><Link className="primary-btn" to="/register">Create account <ArrowRight size={16} /></Link></section>
    </div>
  );
}
