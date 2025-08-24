document.addEventListener('DOMContentLoaded', () => {
    const currentPagePath = window.location.pathname;
    const isIndexPage =
        currentPagePath.endsWith('index.html') ||
        currentPagePath === '/' ||
        currentPagePath.endsWith('/portfolio-skeleton/') ||
        currentPagePath === '/portfolio-skeleton';

    // --- Index Page Scroll Restoration ---
    if (isIndexPage) {
        const columnsContainer = document.querySelector('.columns-container');
        // Select the actual scrollable divs, not the sections
        const designList = document.querySelector('#design-column .scrollable.portfolio-list');
        const expList = document.querySelector('#experiment-column .scrollable.portfolio-list');

        // Helper: Show/hide columns based on scroll restoration need
        const hasSavedScroll =
            sessionStorage.getItem('scrollDesignColumnY') ||
            sessionStorage.getItem('scrollExperimentColumnY');
        if (columnsContainer) {
            columnsContainer.classList.toggle('is-loading-scroll', !!hasSavedScroll);
            columnsContainer.classList.toggle('is-loaded-scroll', !hasSavedScroll);
        }

        // Restore scroll positions for both columns
        function restoreAllColumnScrolls() {
            let restored = false;
            const savedDesignY = sessionStorage.getItem('scrollDesignColumnY');
            const savedExpY = sessionStorage.getItem('scrollExperimentColumnY');

            if (designList && savedDesignY !== null) {
                designList.scrollTop = parseInt(savedDesignY, 10);
                sessionStorage.removeItem('scrollDesignColumnY');
                restored = true;
            }
            if (expList && savedExpY !== null) {
                expList.scrollTop = parseInt(savedExpY, 10);
                sessionStorage.removeItem('scrollExperimentColumnY');
                restored = true;
            }
            if (restored && columnsContainer) {
                columnsContainer.classList.remove('is-loading-scroll');
                columnsContainer.classList.add('is-loaded-scroll');
            }
        }

        // Wait for projects to render, then restore scroll
        document.addEventListener('projectsRendered', () => {
            requestAnimationFrame(() => {
                requestAnimationFrame(restoreAllColumnScrolls);
            });
        });

        // Save scroll positions before navigating away
        function saveAllColumnScrolls() {
            if (designList) sessionStorage.setItem('scrollDesignColumnY', designList.scrollTop);
            if (expList) sessionStorage.setItem('scrollExperimentColumnY', expList.scrollTop);
        }

        // Save scroll on "View more" link click
        document.body.addEventListener('click', (event) => {
            const targetLink = event.target.closest('a.view-more-link');
            if (targetLink && targetLink.getAttribute('href')?.startsWith('project.html')) {
                saveAllColumnScrolls();
            }
        });

        // Save scroll on "Information" link click in footer
        const infoLinkFooter = document.querySelector('footer.global-footer a[href="information.html"]');
        if (infoLinkFooter) {
            infoLinkFooter.addEventListener('click', saveAllColumnScrolls);
        }
    }

    // --- Close Button Logic (for project.html, information.html) ---
    const closeButton = document.getElementById('close-btn');
    if (closeButton) {
        closeButton.addEventListener('click', (event) => {
            event.preventDefault();
            window.location.href = 'index.html';
        });
    }
});