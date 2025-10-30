// State management
let selectedProducts = new Set();
let includeTVA = false;
const TVA_RATE = 0.19;

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    setupEventListeners();
});

// Render all products
function renderProducts() {
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = '';

    products.forEach(product => {
        const productCard = createProductCard(product);
        grid.appendChild(productCard);
    });
}

// Create a single product card
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.dataset.productId = product.id;

    card.innerHTML = `
        <div class="product-image">
            <div class="product-checkbox">
                <input type="checkbox" 
                       id="product-${product.id}" 
                       data-product-id="${product.id}"
                       aria-label="Sélectionner ${product.name}">
            </div>
            <img src="${product.image}" 
                 alt="${product.name}"
                 onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'200\' height=\'200\'%3E%3Crect fill=\'%23f1f5f9\' width=\'200\' height=\'200\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' dominant-baseline=\'middle\' text-anchor=\'middle\' fill=\'%2364748b\' font-family=\'sans-serif\' font-size=\'16\'%3EImage%3C/text%3E%3C/svg%3E'">
        </div>
        <div class="product-info">
            <h3 class="product-name">${product.name}</h3>
            <div class="product-price">${formatPrice(product.price)}</div>
            <a href="${product.link}" target="_blank" rel="noopener noreferrer" class="product-link">
                Voir le produit <i class="fas fa-external-link-alt"></i>
            </a>
        </div>
    `;

    return card;
}

// Setup all event listeners
function setupEventListeners() {
    // Product checkbox changes
    document.getElementById('productsGrid').addEventListener('change', (e) => {
        if (e.target.type === 'checkbox') {
            handleProductSelection(e.target);
        }
    });

    // Select/Deselect all buttons
    document.getElementById('selectAll').addEventListener('click', selectAllProducts);
    document.getElementById('deselectAll').addEventListener('click', deselectAllProducts);

    // TVA toggle
    document.getElementById('tvaToggle').addEventListener('change', (e) => {
        includeTVA = e.target.checked;
        updateCalculator();
    });

    // Print button
    document.getElementById('printBtn').addEventListener('click', printQuote);
}

// Handle individual product selection
function handleProductSelection(checkbox) {
    const productId = parseInt(checkbox.dataset.productId);
    const card = checkbox.closest('.product-card');

    if (checkbox.checked) {
        selectedProducts.add(productId);
        card.classList.add('selected');
    } else {
        selectedProducts.delete(productId);
        card.classList.remove('selected');
    }

    updateCalculator();
}

// Select all products
function selectAllProducts() {
    const checkboxes = document.querySelectorAll('.product-checkbox input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
        if (!checkbox.checked) {
            checkbox.checked = true;
            handleProductSelection(checkbox);
        }
    });
}

// Deselect all products
function deselectAllProducts() {
    const checkboxes = document.querySelectorAll('.product-checkbox input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
        if (checkbox.checked) {
            checkbox.checked = false;
            handleProductSelection(checkbox);
        }
    });
}

// Update calculator display
function updateCalculator() {
    updateSelectedItemsList();
    updateTotals();
    updatePrintButton();
}

// Update the list of selected items
function updateSelectedItemsList() {
    const listContainer = document.getElementById('selectedItemsList');

    if (selectedProducts.size === 0) {
        listContainer.innerHTML = '<p class="empty-state">Aucun article sélectionné</p>';
        return;
    }

    const selectedItems = Array.from(selectedProducts).map(id => {
        return products.find(p => p.id === id);
    });

    listContainer.innerHTML = selectedItems.map(product => `
        <div class="selected-item">
            <span class="selected-item-name">${product.name}</span>
            <span class="selected-item-price">${formatPrice(product.price)}</span>
        </div>
    `).join('');
}

// Update totals calculation
function updateTotals() {
    const selectedItems = Array.from(selectedProducts).map(id => {
        return products.find(p => p.id === id);
    });

    const subtotal = selectedItems.reduce((sum, product) => sum + product.price, 0);
    const tvaAmount = includeTVA ? subtotal * TVA_RATE : 0;
    const total = subtotal + tvaAmount;

    // Update display
    document.getElementById('subtotal').textContent = formatPrice(subtotal);
    document.getElementById('tvaAmount').textContent = formatPrice(tvaAmount);
    document.getElementById('totalAmount').textContent = formatPrice(total);

    // Show/hide TVA row
    const tvaRow = document.getElementById('tvaRow');
    tvaRow.style.display = includeTVA ? 'flex' : 'none';
}

// Update print button state
function updatePrintButton() {
    const printBtn = document.getElementById('printBtn');
    printBtn.disabled = selectedProducts.size === 0;
}

// Format price with TND currency
function formatPrice(price) {
    return `${price.toFixed(2)} TND`;
}

// Print quote functionality
function printQuote() {
    const selectedItems = Array.from(selectedProducts).map(id => {
        return products.find(p => p.id === id);
    });

    const subtotal = selectedItems.reduce((sum, product) => sum + product.price, 0);
    const tvaAmount = includeTVA ? subtotal * TVA_RATE : 0;
    const total = subtotal + tvaAmount;

    // Create print window
    const printWindow = window.open('', '_blank');
    const printContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Devis - Splash Distribution</title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { 
                    font-family: 'Segoe UI', sans-serif; 
                    padding: 40px; 
                    color: #1e293b;
                }
                .header { 
                    text-align: center; 
                    margin-bottom: 40px; 
                    padding-bottom: 20px;
                    border-bottom: 3px solid #2563eb;
                }
                .header h1 { color: #2563eb; font-size: 2rem; margin-bottom: 10px; }
                .header p { color: #64748b; }
                table { 
                    width: 100%; 
                    border-collapse: collapse; 
                    margin: 30px 0; 
                }
                th, td { 
                    padding: 12px; 
                    text-align: left; 
                    border-bottom: 1px solid #e2e8f0; 
                }
                th { 
                    background: #f8fafc; 
                    font-weight: 600; 
                    color: #475569;
                }
                .totals { 
                    margin-top: 30px; 
                    text-align: right; 
                }
                .total-row { 
                    display: flex; 
                    justify-content: flex-end; 
                    gap: 100px; 
                    padding: 10px 0; 
                    font-size: 1.1rem;
                }
                .total-row.final { 
                    border-top: 2px solid #2563eb; 
                    padding-top: 15px; 
                    margin-top: 10px;
                    font-weight: 700; 
                    font-size: 1.3rem; 
                    color: #2563eb;
                }
                .footer { 
                    margin-top: 60px; 
                    text-align: center; 
                    color: #64748b; 
                    font-size: 0.9rem;
                }
                @media print {
                    body { padding: 20px; }
                }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>Splash Distribution</h1>
                <p>Équipements Professionnels Photo & Vidéo</p>
                <p style="margin-top: 10px;">Date: ${new Date().toLocaleDateString('fr-FR')}</p>
            </div>
            
            <h2 style="margin-bottom: 20px;">Devis</h2>
            
            <table>
                <thead>
                    <tr>
                        <th style="width: 60%">Produit</th>
                        <th style="text-align: right;">Prix Unitaire</th>
                    </tr>
                </thead>
                <tbody>
                    ${selectedItems.map(product => `
                        <tr>
                            <td>${product.name}</td>
                            <td style="text-align: right;">${formatPrice(product.price)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            
            <div class="totals">
                <div class="total-row">
                    <span>Sous-total:</span>
                    <span>${formatPrice(subtotal)}</span>
                </div>
                ${includeTVA ? `
                    <div class="total-row">
                        <span>TVA (19%):</span>
                        <span>${formatPrice(tvaAmount)}</span>
                    </div>
                ` : ''}
                <div class="total-row final">
                    <span>Total:</span>
                    <span>${formatPrice(total)}</span>
                </div>
            </div>
            
            <div class="footer">
                <p>&copy; 2025 Splash Distribution. Tous droits réservés.</p>
            </div>
            
            <script>
                window.onload = () => {
                    window.print();
                };
            </script>
        </body>
        </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
}
