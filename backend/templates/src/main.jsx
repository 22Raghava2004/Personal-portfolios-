import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown, ArrowUpRight, Github, Instagram, Linkedin, Menu, X,
  Sun, Moon, Sparkles, Code2, Play
} from "lucide-react";
import "./style.css";

const API = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");
const STATIC_MEDIA = import.meta.env.BASE_URL.replace(/\/$/, "");

async function apiGet(path) {
  const response = await fetch(`${API}${path}`, {
    headers: { Accept: "application/json" }
  });
  if (!response.ok) throw new Error(`API request failed (${response.status})`);
  return response.json();
}

const transition = { duration: 0.42, ease: [0.22, 1, 0.36, 1] };

function Header({ mode, setMode, night, setNight, active, setActive, isProjectPage, onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const links = isProjectPage ? ["Home", "Work"] : ["Home", "Work", "Skills", "Posts", "About", "Contact"];

  function navigate(label) {
    setActive(label);
    setMenuOpen(false);
    if (isProjectPage && label === "Home") {
      onNavigate("/");
      return;
    }
    if (isProjectPage && label !== "Work") {
      onNavigate("/");
      window.setTimeout(() => document.getElementById(label.toLowerCase())?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
      return;
    }
    document.getElementById(label.toLowerCase())?.scrollIntoView({
      behavior: "smooth", block: "start"
    });
  }

  return (
    <header className="site-header">
      <div className="header-top">
        <a className="wordmark" href="/" onClick={(e) => {
          e.preventDefault(); onNavigate("/");
        }}>RAGHAVA<span>.</span></a>

        <div className="mode-switch" aria-label="Portfolio mode">
          <button className={mode === "creative" ? "mode-button selected" : "mode-button"}
            onClick={() => setMode("creative")}>Creative</button>
          <button className={mode === "developer" ? "mode-button selected" : "mode-button"}
            onClick={() => setMode("developer")}>Developer</button>
        </div>
      </div>

      <AnimatePresence initial={false} mode="wait">
        {mode === "developer" && (
          <motion.div className="theme-switch" key="developer-theme"
            initial={{ opacity: 0, height: 0, y: -8 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -8 }}
            transition={transition}>
            <button className={!night ? "theme-button selected" : "theme-button"}
              onClick={() => setNight(false)}><Sun size={17}/> Day</button>
            <button className={night ? "theme-button selected" : "theme-button"}
              onClick={() => setNight(true)}><Moon size={17}/> Night</button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="nav-wrap">
        <nav className={menuOpen ? "section-nav open" : "section-nav"}>
          {links.map((link) => (
            <button key={link} onClick={() => navigate(link)}
              className={active === link ? "nav-button active" : "nav-button"}>
              {link}
            </button>
          ))}
        </nav>
        <button className="menu-toggle" onClick={() => setMenuOpen(v => !v)}
          aria-label="Toggle navigation">{menuOpen ? <X/> : <Menu/>}</button>
      </div>
    </header>
  );
}

function HeroArtwork({ mode, night }) {
  if (mode === "developer") {
    return (
      <div className={`hero-visual developer-visual ${night ? "night" : "day"}`}>
        <video
          className="hero-video"
          key={night ? "night-video" : "day-video"}
          src={`${STATIC_MEDIA}${night ? "/videos/night.mp4" : "/videos/day.mp4"}`}
          autoPlay muted loop playsInline preload="auto"
          onError={(e) => { e.currentTarget.style.display = "none"; }}
        />
        <div className="video-shade"/>
        <div className="visual-code-mark"><Code2 size={22}/><span>DEVELOPER MODE</span></div>
        <div className="hero-visual-copy">
          <h2>Building ideas into<br/>digital experiences.</h2>
          <p>I'm Raghava.</p>
        </div>
        <span className="visual-corner">PYTHON · AI · DEVELOPMENT</span>
      </div>
    );
  }

  return (
    <div className="hero-visual creative-visual">
      <div className="creative-glow"/>
      <div className="creative-orbit orbit-one"/>
      <div className="creative-orbit orbit-two"/>
      <div className="creative-orbit orbit-three"/>
      <div className="creative-spark spark-one">✦</div>
      <div className="creative-spark spark-two">✧</div>
      <div className="hero-visual-copy">
        <h2>Ideas shaped into<br/>visual stories.</h2>
        <p>Animator. Designer.</p>
      </div>
      <span className="visual-corner">CREATIVE PORTFOLIO / 2026</span>
    </div>
  );
}

function Hero({ mode, night, site }) {
  const isCreative = mode === "creative";
  return (
    <section className="hero-section" id="home">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div className="hero-card" key={mode}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={transition}>
          <div className="hero-kicker">
            {isCreative ? "CREATIVE PORTFOLIO / 2026" : "C:\\PORTFOLIO\\DEVELOPER"}
          </div>
          <HeroArtwork mode={mode} night={night}/>
          <p className="hero-description">
            {isCreative
              ? "A creative space for motion, art and digital experiences."
              : "Developer · AI Explorer · Problem Solver"}
          </p>
          <div className="hero-tags">
            {(isCreative ? ["2D Animation", "Visual Design", "Motion"] :
              ["Python", "Backend", "AI Applications"]).map(tag =>
              <span key={tag}>{tag}</span>)}
          </div>
          <button className="scroll-cue" onClick={() =>
            document.getElementById("work")?.scrollIntoView({ behavior: "smooth" })}
            aria-label="Scroll to work"><ArrowDown size={22}/></button>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

function getProjectPreviewUrl(project) {
  if (project.media_kind !== "drive") return project.media_url;
  const source = project.drive_video_url || project.media_url || "";
  const driveFileId = source.match(/\/file\/d\/([^/?]+)/)?.[1]
    || source.match(/[?&]id=([^&]+)/)?.[1];
  return driveFileId
    ? `https://drive.google.com/thumbnail?id=${encodeURIComponent(driveFileId)}&sz=w1200`
    : null;
}

function ProjectMediaPreview({ project, onOpen, className = "" }) {
  const isVideo = project.media_kind === "drive" || project.media_kind === "video";
  const previewUrl = getProjectPreviewUrl(project);

  return (
    <button type="button" className={`project-media-open ${className}`} onClick={() => onOpen(project)}
      aria-label={`${isVideo ? "Play" : "View"} ${project.title} in details`}>
      {project.media_kind === "video" && project.media_url
        ? <video src={project.media_url} muted playsInline preload="metadata"/>
        : previewUrl
          ? <img src={previewUrl} alt={`${project.title} preview`} loading="lazy"
              onError={event => { event.currentTarget.style.display = "none"; }}/>
          : <div className="media-placeholder"><Sparkles/></div>}
      <span className="project-media-play">
        {isVideo && <Play size={18} fill="currentColor"/>}
        {isVideo ? "Play in details" : "View details"}
      </span>
    </button>
  );
}

function ProjectCard({ project, index, onOpen }) {
  const mediaAspectClass = project.media_aspect_ratio === "9:16" ? "portrait" : "landscape";

  return (
    <motion.article className="project-card" layout
      initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }} transition={{ ...transition, delay: index * 0.04 }}>
      <div className={`project-media ${mediaAspectClass}`}>
        <ProjectMediaPreview project={project} onOpen={onOpen}/>
      </div>
      <div className="project-info">
        <div className="project-info-copy">
          <h3>{project.title}</h3>
          {project.description && <p className="project-card-description">{project.description}</p>}
        </div>
        {project.year && <span className="project-year">{project.year}</span>}
      </div>
    </motion.article>
  );
}

function HomeProjectCarousel({ projects, onOpen }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  useEffect(() => setCurrentIndex(0), [projects]);
  if (!projects.length) return null;

  const project = projects[currentIndex] || projects[0];
  const isPortrait = project.media_aspect_ratio === "9:16";
  const goTo = (index) => setCurrentIndex((index + projects.length) % projects.length);
  const mediaLabel = project.media_kind === "drive" ? "GOOGLE DRIVE VIDEO" :
    project.media_kind === "video" ? "VIDEO" : "IMAGE";

  return (
    <div className="home-project-carousel">
      <div className="home-project-media-panel">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={project.id} className={`home-project-stage ${isPortrait ? "portrait" : "landscape"}`}
            initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.24 }}>
            <div className="home-project-frame">
              <ProjectMediaPreview project={project} onOpen={onOpen} className="home-project-open"/>
            </div>
          </motion.div>
        </AnimatePresence>
        <div className="home-project-controls">
          <button type="button" className="carousel-arrow" onClick={() => goTo(currentIndex - 1)} aria-label="Previous project">←</button>
          <span>{String(currentIndex + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}</span>
          <button type="button" className="carousel-arrow" onClick={() => goTo(currentIndex + 1)} aria-label="Next project">→</button>
        </div>
      </div>
      <div className="home-project-details">
        <div>
          <p className="eyebrow">{project.mode === "creative" ? "CREATIVE" : "DEVELOPER"} · {mediaLabel}</p>
          <h3>{project.title}</h3>
          <p className="home-project-description">{project.description || "Explore this selected project."}</p>
        </div>
        <div className="home-project-details-bottom">
          <span>{project.year || ""}</span>
        </div>
        <div className="home-project-dots" aria-label="Choose project">
          {projects.map((item, index) => <button key={item.id} type="button"
            className={index === currentIndex ? "active" : ""}
            aria-label={`Show project ${index + 1}: ${item.title}`}
            aria-current={index === currentIndex ? "true" : undefined}
            onClick={() => goTo(index)}/>) }
        </div>
      </div>
    </div>
  );
}

function ProjectDetailCarousel({ project }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const slides = [
    ...(project.media_url ? [{ id: "cover", media_url: project.media_url, media_kind: project.media_kind }] : []),
    ...(project.gallery_images || []).map(image => ({ ...image, media_kind: "image" })),
  ];
  useEffect(() => setCurrentIndex(0), [project.id]);
  if (!slides.length) return null;

  const slide = slides[currentIndex] || slides[0];
  const isPortrait = project.media_aspect_ratio === "9:16";
  const goTo = index => setCurrentIndex((index + slides.length) % slides.length);

  return (
    <div className="project-detail-carousel">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={slide.id} className={`project-modal-media ${isPortrait ? "portrait" : "landscape"}`}
          initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }}
          transition={{ duration: 0.24 }}>
          {slide.media_kind === "drive"
            ? <iframe src={slide.media_url} title={`${project.title} video`} allow="autoplay; encrypted-media" allowFullScreen/>
            : slide.media_kind === "video"
              ? <video src={slide.media_url} controls autoPlay muted loop playsInline/>
              : <img src={slide.image_url || slide.media_url} alt={`${project.title} image ${currentIndex + 1}`} loading={currentIndex === 0 ? "eager" : "lazy"}/>}
        </motion.div>
      </AnimatePresence>
      {slides.length > 1 && <div className="project-detail-carousel-controls">
        <button type="button" className="carousel-arrow" onClick={() => goTo(currentIndex - 1)} aria-label="Previous project image">←</button>
        <span>{String(currentIndex + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span>
        <button type="button" className="carousel-arrow" onClick={() => goTo(currentIndex + 1)} aria-label="Next project image">→</button>
        <div className="project-detail-carousel-dots" aria-label="Choose project image">
          {slides.map((item, index) => <button key={item.id} type="button"
            className={index === currentIndex ? "active" : ""}
            aria-label={`Show image ${index + 1}`}
            aria-current={index === currentIndex ? "true" : undefined}
            onClick={() => goTo(index)}/>) }
        </div>
      </div>}
    </div>
  );
}

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const isProjectPage = path === "/projects/creative" || path === "/projects/developer";
  const routeMode = path.endsWith("developer") ? "developer" : "creative";
  const [mode, setModeState] = useState(routeMode);
  const [night, setNight] = useState(false);
  const [active, setActive] = useState("Home");
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [posts, setPosts] = useState([]);
  const [about, setAbout] = useState(null);
  const [site, setSite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);

  function navigateTo(nextPath) {
    if (window.location.pathname !== nextPath) window.history.pushState({}, "", nextPath);
    setPath(nextPath);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function changeMode(nextMode) {
    setModeState(nextMode);
    if (nextMode === "creative") setNight(false);
    if (isProjectPage) navigateTo(`/projects/${nextMode}`);
  }

  useEffect(() => {
    const syncPath = () => {
      const nextPath = window.location.pathname;
      setPath(nextPath);
      if (nextPath === "/projects/creative" || nextPath === "/projects/developer") {
        setModeState(nextPath.endsWith("developer") ? "developer" : "creative");
      }
    };
    window.addEventListener("popstate", syncPath);
    return () => window.removeEventListener("popstate", syncPath);
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    Promise.allSettled([
      apiGet(`/projects/?mode=${mode}${isProjectPage ? "" : "&limit=5"}`),
      apiGet(`/skills/?mode=${mode}`),
      apiGet(`/posts/?mode=${mode}`),
      apiGet(`/about/?mode=${mode}`),
      apiGet("/site/")
    ]).then(([p, s, po, a, st]) => {
      if (!alive) return;
      const results = [p, s, po, a, st];
      const [projectsResult, skillsResult, postsResult, aboutResult, siteResult] = results;

      setProjects(projectsResult.status === "fulfilled" && Array.isArray(projectsResult.value) ? projectsResult.value : []);
      setSkills(skillsResult.status === "fulfilled" && Array.isArray(skillsResult.value) ? skillsResult.value : []);
      setPosts(postsResult.status === "fulfilled" && Array.isArray(postsResult.value) ? postsResult.value : []);
      setAbout(aboutResult.status === "fulfilled" ? aboutResult.value : null);
      setSite(siteResult.status === "fulfilled" ? siteResult.value : null);

      results.forEach((result, index) => {
        if (result.status === "rejected") console.error(`Portfolio API request ${index + 1} failed:`, result.reason);
      });
      setLoading(false);
    });
    return () => { alive = false; };
  }, [mode, isProjectPage]);

  useEffect(() => {
    const sections = ["home", "work", "skills", "posts", "about", "contact"];
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting)
          setActive(entry.target.id[0].toUpperCase() + entry.target.id.slice(1));
      });
    }, { threshold: 0.2, rootMargin: "-10% 0px -55% 0px" });
    sections.forEach(id => {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div className={`portfolio-page ${mode} ${mode === "developer" ? (night ? "dev-night" : "dev-day") : ""}`}>
      <div className="portfolio-shell">
        <Header mode={mode} setMode={changeMode} night={night} setNight={setNight} active={active} setActive={setActive}
          isProjectPage={isProjectPage} onNavigate={navigateTo}/>
        <main>
          {isProjectPage ? <section className="content-section projects-page-section" id="work">
            <div className="section-title">
              <span className="eyebrow">{mode === "creative" ? "CREATIVE PORTFOLIO" : "DEVELOPER PORTFOLIO"} / ALL PROJECTS</span>
              <h1>{mode === "creative" ? <>Creative<br/><span>projects.</span></> : <>Developer<br/><span>projects.</span></>}</h1>
              <p className="projects-page-intro">Browse the complete {mode} project collection.</p>
            </div>
            {loading && <p className="empty-state">Loading projects…</p>}
            {!loading && !projects.length && <p className="empty-state">No projects published yet.</p>}
            <motion.div layout className="project-grid">
              <AnimatePresence mode="popLayout">
                {projects.map((project, index) =>
                  <ProjectCard key={project.id} project={project} index={index} onOpen={setSelectedProject}/>) }
              </AnimatePresence>
            </motion.div>
          </section> : <>
          <Hero mode={mode} night={night} site={site}/>

          <section className="content-section" id="work">
            <div className="section-title">
              <span className="eyebrow">01 / {mode === "creative" ? "SELECTED WORK" : "DEVELOPER PROJECTS"}</span>
              <h2>{mode === "creative" ? <>Selected<br/><span>creative work.</span></> : <>Projects built<br/><span>with code.</span></>}</h2>
            </div>
            {loading && <p className="empty-state">Loading projects…</p>}
            {!loading && !projects.length && <p className="empty-state">Projects will appear here soon.</p>}
            <HomeProjectCarousel projects={projects} onOpen={setSelectedProject}/>
            {projects.length > 0 && <a className="view-all-projects" href={`/projects/${mode}`} onClick={(event) => {
              event.preventDefault(); navigateTo(`/projects/${mode}`);
            }}>View all {mode} projects <ArrowUpRight size={17}/></a>}
          </section>

          <section className="content-section skills-section" id="skills">
            <div className="section-title">
              <span className="eyebrow">02 / {mode === "creative" ? "CREATIVE TOOLKIT" : "TECH STACK"}</span>
              <h2>Skills in<br/><span>{mode === "creative" ? "motion." : "practice."}</span></h2>
            </div>
            <div className="skills-grid">
              <div className="skill-art-panel">
                <div className="skill-art-2d"><i/><b/><em/><span>✦</span></div>
                <p>{mode === "creative" ? "IDEAS INTO EXPRESSION" : "TOOLS INTO SOLUTIONS"}</p>
              </div>
              <div className="skill-list">
                {skills.map((skill, i) =>
                  <motion.div className="skill-item" key={skill.id || skill.name}
                    initial={{ opacity: 0, x: 12 }} whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }} transition={{ ...transition, delay: i * 0.035 }}>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <strong>{skill.name}</strong>
                    {skill.proficiency != null && <small>{skill.proficiency}%</small>}
                    {skill.proficiency != null && <div className="skill-meter"><i style={{width: `${skill.proficiency}%`}}/></div>}
                    {skill.detail && <p>{skill.detail}</p>}
                  </motion.div>)}
                {!loading && !skills.length && <p className="empty-state">Skills will appear here soon.</p>}
              </div>
            </div>
          </section>

          <section className="content-section" id="posts">
            <div className="section-title">
              <span className="eyebrow">03 / JOURNAL</span>
              <h2>Posts &<br/><span>updates.</span></h2>
            </div>
            <div className="posts-grid">
              {posts.map((post, i) =>
                <motion.article className="post-card" key={post.id} role="button" tabIndex={0}
                  onClick={() => setSelectedPost(post)}
                  onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelectedPost(post); } }}
                  initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ ...transition, delay: i * 0.04 }}>
                  {post.cover_image_url && <img src={post.cover_image_url} alt={post.title} loading="lazy"/>}
                  <div className="eyebrow">{post.published_on || "UPDATE"}</div>
                  <h3>{post.title}</h3><p>{post.body}</p>
                </motion.article>)}
              {!loading && !posts.length && <p className="empty-state">Posts and updates will appear here soon.</p>}
            </div>
          </section>

          <section className="content-section about-section" id="about">
            <span className="eyebrow">04 / ABOUT</span>
            <div className={`about-content ${about?.profile_image_url ? "has-profile-image" : ""}`}>
              {about?.profile_image_url && <img className="about-profile-image" src={about.profile_image_url} alt={about?.introduction || "Profile"} loading="lazy"/>}
              <div className="about-copy">
                <h2>{about?.heading || "A little about me."}</h2>
                <p>{about?.introduction || "I'm Raghava."}</p>
                <p>{about?.description || "I enjoy turning ideas into thoughtful digital experiences."}</p>
              </div>
            </div>
          </section>

          <section className="contact-section" id="contact">
            <span className="eyebrow">05 / CONTACT</span>
            <h2>Have an idea?<br/><span>Let's build it.</span></h2>
            {site?.contact_email && <a className="contact-link" href={`mailto:${site.contact_email}`}>Get in touch <ArrowUpRight size={18}/></a>}
            {(site?.linkedin_url || site?.github_url) && <div className="contact-social-links">
              {site?.linkedin_url && <a href={site.linkedin_url} aria-label="LinkedIn" target="_blank" rel="noreferrer"><Linkedin/></a>}
              {site?.github_url && <a href={site.github_url} aria-label="GitHub" target="_blank" rel="noreferrer"><Github/></a>}
            </div>}
            <div className="footer-line">
              <span>{site?.location || "INDIA"}</span>
              <span>© {new Date().getFullYear()} {site?.site_title || "Raghava"}</span>
              <div className="social-links">
                {site?.instagram_url && <a href={site.instagram_url} aria-label="Instagram"><Instagram/></a>}
              </div>
            </div>
          </section>
          </>}
        </main>
      </div>

      <AnimatePresence>
        {selectedProject && <motion.div className="modal-overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
          onClick={() => setSelectedProject(null)}>
          <motion.div className="project-modal" initial={{y:18,opacity:0}} animate={{y:0,opacity:1}} exit={{y:12,opacity:0}}
            onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedProject(null)}><X/></button>
            <ProjectDetailCarousel project={selectedProject}/>
            <h2>{selectedProject.title}</h2><p>{selectedProject.description}</p>
            {selectedProject.project_url && <a href={selectedProject.project_url} target="_blank" rel="noreferrer">View project <ArrowUpRight size={16}/></a>}
          </motion.div>
        </motion.div>}
      </AnimatePresence>
      <AnimatePresence>
        {selectedPost && <motion.div className="modal-overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
          onClick={() => setSelectedPost(null)}>
          <motion.article className="project-modal post-modal" initial={{y:18,opacity:0}} animate={{y:0,opacity:1}} exit={{y:12,opacity:0}}
            onClick={event => event.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedPost(null)} aria-label="Close post"><X/></button>
            {selectedPost.cover_image_url && <div className={`post-modal-media ${selectedPost.media_aspect_ratio === "9:16" ? "portrait" : "landscape"}`}>
              <img className="post-modal-cover" src={selectedPost.cover_image_url} alt={selectedPost.title}/>
            </div>}
            <div className="eyebrow">{selectedPost.published_on || "UPDATE"}</div>
            <h2>{selectedPost.title}</h2>
            <p className="post-modal-body">{selectedPost.body}</p>
          </motion.article>
        </motion.div>}
      </AnimatePresence>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<React.StrictMode><App/></React.StrictMode>);
