// js/inventory.js
document.addEventListener('DOMContentLoaded', () => {
  loadInventory();

  document.getElementById('search-input').addEventListener('input', (e) => {
    const query = e.target.value.trim().toLowerCase();
    filterInventory(query);
  });
});

let allProducts = [];

async function loadInventory() {
  const container = document.getElementById('inventory-list');
  try {
    const { data, error } = await supabaseClient
      .from('products')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw error;
    allProducts = data || [];
    renderInventory(allProducts);
  } catch (err) {
    container.innerHTML = `<p class="error">Failed to load inventory: ${err.message}</p>`;
  }
}

function filterInventory(query) {
  if (!query) {
    renderInventory(allProducts);
    return;
  }
  const filtered = allProducts.filter(
    (p) =>
      p.name.toLowerCase().includes(query) || p.barcode.toLowerCase().includes(query)
  );
  renderInventory(filtered);
}

function renderInventory(products) {
  const container = document.getElementById('inventory-list');
  if (!products.length) {
    container.innerHTML = '<p>No products found.</p>';
    return;
  }

  container.innerHTML = products
    .map(
      (p) => `
    <div class="inventory-item ${p.stock_quantity < 5 ? 'low-stock' : ''}">
      <div class="item-info">
        <strong>${escapeHtml(p.name)}</strong>
        <span class="barcode">${p.barcode}</span>
      </div>
      <div class="item-details">
        <span class="price">R ${Number(p.price).toFixed(2)}</span>
        <span class="stock ${p.stock_quantity < 5 ? 'stock-low' : ''}">
          Stock: ${p.stock_quantity}
        </span>
      </div>
    </div>
  `
    )
    .join('');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}