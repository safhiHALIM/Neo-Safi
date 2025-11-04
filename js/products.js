
document.addEventListener('section:loaded', (e) => {
    if (e.detail.id === 'products-section') {
        loadPublicProducts();
    }
});

async function loadPublicProducts() {
    try {
        const response = await fetch('/api/products');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        const products = data.data.products;
        renderProducts(products);
    } catch (error) {
        console.error('Failed to load products:', error);
        const container = document.getElementById('product-list');
        if (container) {
            container.innerHTML = '<p class="text-center text-danger">Failed to load products. Please try again later.</p>';
        }
    }
}

function renderProducts(products) {
    const container = document.getElementById('product-list');
    if (!container) {
        console.error('Product container not found');
        return;
    }

    container.innerHTML = ''; // Clear existing static content

    if (products.length === 0) {
        container.innerHTML = '<p class="text-center">No products available at the moment.</p>';
        return;
    }

    products.forEach(product => {
        const productCard = `
            <div class="col-lg-4 col-md-6">
                <div class="product-card h-100">
                    <div class="product-image">
                        <img src="${product.image_url || 'img/product/webtemp.png'}" alt="${product.name}" class="img-fluid">
                        <div class="product-overlay">
                            <div class="product-price">
                                <span class="price-tag">$${product.price}</span>
                            </div>
                        </div>
                    </div>
                    <div class="product-content p-4">
                        <div class="product-category">
                            <span class="badge bg-success">${product.category_name || 'Uncategorized'}</span>
                        </div>
                        <h5 class="product-title fw-bold mb-3">${product.name}</h5>
                        <p class="product-description text-muted mb-3">
                            ${product.description}
                        </p>
                        <button class="btn btn-primary w-100 buy-btn"
                                data-product="${product.name}"
                                data-price="${product.price}"
                                data-id="product-${product.id}">
                            <i class="fas fa-shopping-cart me-2"></i>Buy Now
                        </button>
                    </div>
                </div>
            </div>
        `;
        container.innerHTML += productCard;
    });
}
