document.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    const projectId = params.get("id");

    const detailEl = document.getElementById("project-detail");
    if (!projectId || !detailEl) {
        if (detailEl) detailEl.textContent = "Project not found.";
        return;
    }

    fetch("projects.json")
        .then(response => response.json())
        .then(projects => {
            const project = projects.find(p => p.id === projectId);
            if (!project) {
                detailEl.textContent = "Project not found.";
                return;
            }
            renderProjectDetail(project);
        })
        .catch(error => {
            console.error("Error loading project:", error);
            detailEl.textContent = "Error loading project.";
        });
});

function renderProjectDetail(project) {
    // Set header title to project title
    const headerTitle = document.querySelector(".header-title");
    if (headerTitle) headerTitle.textContent = project.title || "";

    // Set left column info using classes
    document.querySelectorAll(".project-subtitle").forEach(el => {
        el.textContent = project.subtitle || "";
    });
    document.querySelectorAll(".project-year").forEach(el => {
        el.textContent = project.year || "";
    });
    document.querySelectorAll(".project-tags").forEach(el => {
        el.textContent = Array.isArray(project.tags) ? project.tags.join(" / ") : "";
    });
    document.querySelectorAll(".project-desc").forEach(el => {
        el.innerHTML = (project.longDescription || project.shortDescription || "").replace(/\n/g, "<br>");
    });

    const imageGrid = document.getElementById("project-images");
    if (!imageGrid || !Array.isArray(project.images)) {
        if (imageGrid) imageGrid.innerHTML = "";
        return;
    }

    let imageHTML = "";
    const images = project.images || [];

    for (let i = 0; i < images.length; i++) {
        const image = images[i];
        const imgFile = image.src.split('/').pop();
        const imgPath = `images/${project.id}/${imgFile}`;
        let mediaEl = "";

        if (imgFile.toLowerCase().endsWith('.mp4')) {
            mediaEl = `<video 
            src="${imgPath}" 
            class="project-image ${image.ratio || ""}" 
            autoplay 
            muted 
            loop 
            playsinline 
            preload="auto"
        ></video>`;
        } else {
            mediaEl = `<img src="${imgPath}" alt="${image.caption || ""}" class="project-image ${image.ratio || ""}" />`;
        }
        const captionEl = image.caption ? `<div class="project-caption">${image.caption}</div>` : "";

        if (image.ratio === "2fr") {
            imageHTML += `<div class="landscape-row">${mediaEl}${captionEl}</div>`;
        } else if (image.ratio === "1fr") {
            const next = images[i + 1];
            if (next && next.ratio === "1fr") {
                const nextFile = next.src.split('/').pop();
                const nextPath = `images/${project.id}/${nextFile}`;
                let nextMediaEl = "";
                if (nextFile.toLowerCase().endsWith('.mp4')) {
                    nextMediaEl = `<video 
                    src="${nextPath}" 
                    class="project-image 1fr" 
                    autoplay 
                    muted 
                    loop 
                    playsinline 
                    preload="auto"
                ></video>`;
                } else {
                    nextMediaEl = `<img src="${nextPath}" alt="${next.caption || ""}" class="project-image 1fr" />`;
                }
                const nextCaptionEl = next.caption ? `<div class="project-caption">${next.caption}</div>` : "";
                imageHTML += `
                <div class="portrait-row">
                    <div class="portrait-item">${mediaEl}${captionEl}</div>
                    <div class="portrait-item">${nextMediaEl}${nextCaptionEl}</div>
                </div>
            `;
                i++;
            } else {
                imageHTML += `<div class="portrait-row"><div class="portrait-item">${mediaEl}${captionEl}</div></div>`;
            }
        }
    }

    imageGrid.innerHTML = imageHTML;
}