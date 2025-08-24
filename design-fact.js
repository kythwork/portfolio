document.addEventListener("DOMContentLoaded", function () {
    fetch('design-fact.json')
        .then(response => {
            if (!response.ok) throw new Error("Network response was not ok");
            return response.json();
        })
        .then(facts => {
            if (!Array.isArray(facts) || facts.length === 0) return;
            // Get today's date at midnight local time
            const now = new Date();
            const startOfYear = new Date(now.getFullYear(), 0, 1);
            const msPerDay = 24 * 60 * 60 * 1000;
            const dayOfYear = Math.floor((now - startOfYear) / msPerDay);

            // Pick a fact based on the day of year, rotating daily
            const fact = facts[dayOfYear % facts.length];

            const factDiv = document.getElementById('design-fact-content');
            if (!factDiv) return;
            factDiv.innerHTML = `
                <img src="images/did-you-know/${fact.image}" alt="${fact.text.slice(0, 60)}" />
                <p>${fact.text}</p>
            `;
        })
        .catch(error => {
            console.error("Error loading design fact:", error);
        });
});