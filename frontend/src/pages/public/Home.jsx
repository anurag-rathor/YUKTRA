import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  ChevronDown,
  FolderKanban,
  LayoutDashboard,
  Plus,
  Search,
  Send,
  Settings,
  Sparkles,
  TrendingUp,
  Users,
  UserRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import { developerService } from "../../services/developerService";
import { projectService } from "../../services/projectService";
import Loader from "../../components/common/Loader";
import DeveloperCard from "../../components/developers/DeveloperCard";
import ProjectCard from "../../components/projects/ProjectCard";

export default function Home() {
  const landingRef = useRef(null);
  const [developers, setDevelopers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    Promise.allSettled([developerService.list({ page: 1, limit: 3 }), projectService.list({ page: 1, limit: 3 })]).then(([devResult, projectResult]) => {
      if (!active) return;
      if (devResult.status === "fulfilled") setDevelopers(devResult.value.data?.items || []);
      if (projectResult.status === "fulfilled") setProjects(projectResult.value.data?.items || []);
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const landing = landingRef.current;
    if (!landing) return undefined;

    const targets = landing.querySelectorAll(
      ".public-section, .feature-card, .process-grid article, .public-card-grid > *, .public-pricing-grid article, .faq-preview > *, .final-cta"
    );
    if (!("IntersectionObserver" in window)) {
      targets.forEach((target) => target.classList.add("is-visible"));
      return undefined;
    }

    targets.forEach((target) => target.classList.add("scroll-reveal"));
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -48px 0px" });

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  const features = [
    [Users, "Discover developers", "Search real developer profiles and find skills that complement your idea."],
    [FolderKanban, "Explore projects", "Browse public ideas and active work that need contributors."],
    [Search, "Find partners", "Use skill and availability filters to narrow your collaboration search."],
    [LayoutDashboard, "Create projects", "Publish a project with a clear description, status and team size."],
    [Send, "Apply to collaborate", "Send a project-specific application directly through YUKTRA."],
    [UserRound, "Build your profile", "Present your skills, location and public professional links."],
  ];

  return (
    <div className="public-page" ref={landingRef}>
      <section className="public-hero">
        <div className="hero-copy">
          <span className="hero-kicker"><span /> Developer collaboration platform</span>
          <h1>Build Together.<br /><em>Create Something Extraordinary.</em></h1>
          <p>Discover talented developers, find exciting projects, build your team and turn ideas into reality with YUKTRA.</p>
          <div className="hero-actions"><Link className="primary-btn" to="/register">Join YUKTRA <ArrowRight size={17} /></Link><Link className="secondary-btn" to="/developers">Explore Developers</Link></div>
        </div>
        <div className="product-preview" aria-label="YUKTRA product preview">
          <div className="preview-window">
            <div className="preview-top">
              <div className="preview-browser-dots"><span /><span /><span /></div>
              <div className="preview-url"><span /> app.yuktra.dev</div>
              <div className="preview-top-actions">
                <Bell size={13} />
                <div className="preview-avatar">AK</div>
              </div>
            </div>
            <div className="preview-body">
              <aside className="preview-sidebar">
                <div className="preview-workspace">
                  <span className="preview-workspace-mark">Y</span>
                  <span className="preview-workspace-copy"><strong>Yuktra Studio</strong><small>Free workspace</small></span>
                  <ChevronDown size={12} />
                </div>
                <small className="preview-nav-label">WORKSPACE</small>
                <div className="preview-nav-item preview-active"><LayoutDashboard size={14} /><span>Overview</span></div>
                <div className="preview-nav-item"><FolderKanban size={14} /><span>Projects</span><b>6</b></div>
                <div className="preview-nav-item"><Users size={14} /><span>My team</span></div>
                <div className="preview-sidebar-spacer" />
                <div className="preview-team">
                  <div className="preview-team-avatars"><span>JM</span><span>SK</span><span>+4</span></div>
                  <small>6 members online</small>
                </div>
                <div className="preview-nav-item"><Settings size={14} /><span>Settings</span></div>
              </aside>
              <div className="preview-content">
                <div className="preview-toolbar">
                  <div className="preview-breadcrumb">Workspace <span>/</span> Overview</div>
                  <button type="button" aria-label="Search workspace"><Search size={13} /></button>
                </div>
                <div className="preview-heading">
                  <div>
                    <small>FRIDAY, OCTOBER 24</small>
                    <h3>Good morning, Alex <Sparkles size={14} /></h3>
                    <p>Here&apos;s what&apos;s moving in your workspace.</p>
                  </div>
                  <button type="button"><Plus size={13} /> New project</button>
                </div>
                <div className="preview-stats">
                  <div><span className="preview-stat-icon blue"><FolderKanban size={13} /></span><small>Active projects</small><strong>06</strong><em><TrendingUp size={10} /> +2 this month</em></div>
                  <div><span className="preview-stat-icon violet"><Users size={13} /></span><small>Team members</small><strong>12</strong><em><TrendingUp size={10} /> +3 this month</em></div>
                  <div><span className="preview-stat-icon mint"><CheckCircle2 size={13} /></span><small>Tasks done</small><strong>84%</strong><em>On track this week</em></div>
                </div>
                <div className="preview-work-grid">
                  <section className="preview-panel preview-projects">
                    <div className="preview-panel-heading"><strong>Projects</strong><button type="button">View all <ArrowUpRight size={11} /></button></div>
                    <div className="preview-project-row">
                      <span className="preview-project-mark blue"><FolderKanban size={12} /></span>
                      <div className="preview-project-info"><div><strong>Yuktra platform</strong><span>72%</span></div><div className="preview-progress"><span style={{ width: "72%" }} /></div><small>Updated 12 min ago</small></div>
                    </div>
                    <div className="preview-project-row">
                      <span className="preview-project-mark violet"><Sparkles size={12} /></span>
                      <div className="preview-project-info"><div><strong>AI workspace</strong><span>38%</span></div><div className="preview-progress violet"><span style={{ width: "38%" }} /></div><small>4 contributors · In progress</small></div>
                    </div>
                  </section>
                  <section className="preview-panel preview-activity">
                    <div className="preview-panel-heading"><strong>Activity</strong><span className="preview-live-dot">Live</span></div>
                    <div className="preview-activity-item"><span className="preview-person blue">JM</span><div><strong>Jamie joined</strong><small>Yuktra platform</small><em>12 min ago</em></div></div>
                    <div className="preview-activity-item"><span className="preview-person violet">SK</span><div><strong>Task completed</strong><small>Design system</small><em>1 hour ago</em></div></div>
                  </section>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="public-section"><div className="section-intro"><span className="eyebrow">WHY DEVCOLLAB</span><h2>One place for serious collaboration</h2><p>Turn scattered introductions into a focused workflow for discovering people, shaping projects and organizing collaboration.</p></div></section>

      <section className="public-section feature-section">
        <div className="feature-grid">{features.map(([Icon, title, text]) => <article className="feature-card" key={title}><div className="feature-icon"><Icon size={20} /></div><h3>{title}</h3><p>{text}</p></article>)}</div>
      </section>

      <section className="public-section process-section"><div className="section-intro"><span className="eyebrow">HOW IT WORKS</span><h2>From idea to team</h2></div><div className="process-grid">{["Create your account","Build your developer profile","Discover developers and projects","Apply to collaborate","Build something great together"].map((step, index) => <article key={step}><span>0{index + 1}</span><h3>{step}</h3></article>)}</div></section>

      <section className="public-section">
        <div className="section-heading public-heading"><div><span className="eyebrow">DEVELOPER NETWORK</span><h2>Featured developers</h2></div><Link className="text-btn" to="/developers">Explore developers <ArrowRight size={15} /></Link></div>
        {loading ? <Loader text="Loading developer profiles…" /> : developers.length ? <div className="public-card-grid">{developers.map((developer) => <DeveloperCard key={developer.id} developer={developer} />)}</div> : <div className="public-empty">Developer profiles are not available yet.</div>}
      </section>

      <section className="public-section">
        <div className="section-heading public-heading"><div><span className="eyebrow">OPEN WORK</span><h2>Featured projects</h2></div><Link className="text-btn" to="/overview">Explore projects <ArrowRight size={15} /></Link></div>
        {loading ? <Loader text="Loading projects…" /> : projects.length ? <div className="public-card-grid">{projects.map((project) => <ProjectCard key={project.id} project={project} basePath="/projects" />)}</div> : <div className="public-empty">Public projects are not available yet.</div>}
      </section>

      <section className="public-section membership-preview"><div className="section-intro"><span className="eyebrow">MEMBERSHIP</span><h2>Start free. Grow with the platform.</h2></div><div className="public-pricing-grid"><article><span>FREE</span><h3>$0 <small>— no billing configured</small></h3><ul><li><CheckCircle2 size={15} /> Create a developer profile</li><li><CheckCircle2 size={15} /> Discover developers</li><li><CheckCircle2 size={15} /> Browse and create projects</li></ul><Link className="secondary-btn" to="/register">Get started free</Link></article><article className="featured-plan"><span>PRO · PLANNED</span><h3>Coming soon</h3><ul><li><CheckCircle2 size={15} /> Proposed enhanced profile visibility</li><li><CheckCircle2 size={15} /> Proposed advanced discovery filters</li><li><CheckCircle2 size={15} /> Additional profile options planned</li></ul><Link className="primary-btn" to="/membership">View membership</Link></article></div></section>

      <section className="public-section faq-preview"><div><span className="eyebrow">COMMON QUESTIONS</span><h2>Built for clarity</h2></div><div><p><strong>Is YUKTRA free to join?</strong><br />The initial free MVP experience is available through registration. Paid plans are not implemented.</p><p><strong>Can I create a project?</strong><br />Authenticated developers can create and manage projects through the agreed project API.</p><Link className="text-btn" to="/faq">Read all FAQ <ArrowRight size={15} /></Link></div></section>

      <section className="final-cta"><div><span className="eyebrow">START BUILDING</span><h2>Your Next Great Collaboration Starts Here.</h2></div><Link className="primary-btn" to="/register">Join YUKTRA <ArrowRight size={17} /></Link></section>
    </div>
  );
}
