export default function ProjectCard({ project }) {
  return (
    <article className="project-card">
      <p className="project-label">{project.label}</p>
      <h3>{project.title}</h3>
      <p>{project.description}</p>
      <button type="button" className="ghost-link" aria-label={`${project.title} 详情待开放`}>
        <span>详情待开放</span>
        <span aria-hidden="true">→</span>
      </button>
    </article>
  );
}
