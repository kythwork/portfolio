document.addEventListener("DOMContentLoaded", () => {
    fetch("projects.json")
        .then(response => response.json())
        .then(projects => {
            projects.forEach(renderProjectContainer);
            document.dispatchEvent(new CustomEvent('projectsRendered'));
        })
        .catch(error => console.error("Error loading projects:", error));
});

function renderProjectContainer(project = {}) {
    const category = (project.category || "").toLowerCase();
    const columnId = category === "design" ? "design-column" : "experiment-column";
    const column = document.getElementById(columnId);
    if (!column) return;

    const portfolioList = column.querySelector('.scrollable.portfolio-list');
    if (!portfolioList) return;

    // Use the template
    const template = document.getElementById('project-card-template');
    if (!template) return;
    const container = template.content.cloneNode(true);

    // Populate fields
    const thumbImg = container.querySelector('.project-thumbnail');
    if (thumbImg && project.thumbnail && project.id) {
        const thumbFile = project.thumbnail.split('/').pop();
        const thumbPath = `images/${project.id}/${thumbFile}`;
        if (thumbFile.toLowerCase().endsWith('.mp4')) {
            // Replace <img> with <video>
            const videoEl = document.createElement('video');
            videoEl.src = thumbPath;
            videoEl.className = thumbImg.className; // Should be 'project-thumbnail'
            videoEl.autoplay = true;
            videoEl.muted = true;
            videoEl.loop = true;
            videoEl.playsInline = true; // Corrected property name
            videoEl.setAttribute('preload', 'auto');
            thumbImg.replaceWith(videoEl);
        } else {
            thumbImg.src = thumbPath;
        }
    } else if (thumbImg) {
        thumbImg.parentElement.replaceChildren();
    }

    container.querySelector('.project-title').textContent = project.title || "";
    container.querySelector('.project-subtitle').textContent = project.subtitle || "";
    container.querySelector('.project-year').textContent = project.year || "";
    container.querySelector('.project-tags').textContent = Array.isArray(project.tags) ? project.tags.join(" / ") : "";
    container.querySelector('.project-desc').textContent = project.shortDescription || "";

    const link = container.querySelector('.view-more-link');
    if (link && project.requestActionType === "status") {
        const status = document.createElement('span');
        status.className = 'project-status';
        status.textContent = project.requestActionText;
        link.replaceWith(status);
    } else if (link) {
        // New flexible logic: use requestActionText and requestActionType if present
        const actionText = project.requestActionText || (project.requestAction ? "[Visit Site]" : "[Read More]");
        const actionType = project.requestActionType || (project.requestAction ? (project.requestAction.startsWith("mailto:") ? "mailto" : (project.requestAction.startsWith("http://") || project.requestAction.startsWith("https://")) ? "external" : "internal") : "internal");

        link.textContent = actionText;
        if (project.requestAction) {
            link.href = project.requestAction;
            if (actionType === "external") {
                link.target = "_blank";
                link.rel = "noopener noreferrer";
            } else if (actionType === "mailto") {
                link.target = "_self";
            } else { // internal
                link.target = "_self";
            }
        } else {
            link.textContent = actionText;
            link.href = `project.html?id=${project.id || ""}`;
            link.target = "_self";
        }
    }

    portfolioList.appendChild(container);
}