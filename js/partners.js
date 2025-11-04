document.addEventListener('section:loaded', (e) => {
    if (e.detail.id === 'partners-section') {
        loadReferences();
    }
});

async function loadReferences() {
    try {
        const response = await fetch('/api/references');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        const references = data.data.references;
        renderReferences(references);
    } catch (error) {
        console.error('Failed to load references:', error);
    }
}

function renderReferences(references) {
    const container = document.getElementById('partnersTrack');
    if (!container) {
        console.error('Partners track container not found');
        return;
    }

    container.innerHTML = ''; // Clear existing static content

    if (references.length === 0) {
        // Handle no references case if needed
        return;
    }

    references.forEach(reference => {
        const referenceLogo = `
            <div class="partner-logo">
                <img src="${reference.logo_url}" alt="${reference.title}" class="img-fluid">
            </div>
        `;
        container.innerHTML += referenceLogo;
    });

    // If there are many logos, we might need to duplicate them for a smooth infinite scroll effect.
    if (references.length > 0) {
        references.forEach(reference => {
            const referenceLogo = `
                <div class="partner-logo">
                    <img src="${reference.logo_url}" alt="${reference.title}" class="img-fluid">
                </div>
            `;
            container.innerHTML += referenceLogo;
        });
    }
}
