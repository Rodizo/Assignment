import React from 'react';

const ProjectsList = ({ projects, loading }) => {
  if (loading) {
    return (
      <div style={{ textAlign: 'center' }}>
        <div className="loading-spinner"></div>
        <p>Loading projects...</p>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="no-projects">
        No projects assigned to you yet.
      </div>
    );
  }

  return (
    <div className="projects-list">
      {projects.map(project => (
        <div key={project.id} className="project-item">
          <div className="project-name">{project.name}</div>
          {project.description && (
            <div className="project-description">{project.description}</div>
          )}
          <div className="project-tasks">
            {project.tasks && project.tasks.length > 0 ? (
              project.tasks.map(task => (
                <span key={task.id} className="task-tag">
                  {task.name}
                </span>
              ))
            ) : (
              <span className="task-tag" style={{ opacity: 0.6 }}>
                No tasks
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProjectsList;
