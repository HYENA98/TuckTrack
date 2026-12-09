// js/inventory.js

let allProducts = [];

document.addEventListener('DOMContentLoaded', () => {
  loadInventory();

  document.getElementById('search-input').addEventListener('input', (e) => {
    const query = e.target.value.trim().toLowerCase();
    filterInventory(query);
  });
});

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
      p.name.toLowerCase().includes(query) ||
      p.barcode.toLowerCase().includes(query)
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
      <button class="btn-delete" data-id="${p.id}" title="Delete product" aria-label="Delete ${escapeHtml(p.name)}">🗑</button>
    </div>
  `
    )
    .join('');

  // Bind delete buttons
  container.querySelectorAll('.btn-delete').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const product = allProducts.find((p) => p.id === id);
      if (product) deleteProduct(product);
    });
  });
}

async function deleteProduct(product) {
  const stockNote =
    product.stock_quantity > 0
      ? ` It still has ${product.stock_quantity} unit(s) in stock — those will be removed from inventory.`
      : '';

  const result = await showModal({
    title: 'Delete Product',
    message:
      `Delete "${product.name}" (barcode ${product.barcode})?` +
      `${stockNote} This cannot be undone. Past sales records will be kept.`,
    confirmText: 'Delete',
    cancelText: 'Cancel',
    danger: true,
  });

  if (!result) return; // user cancelled

  try {
    const { error } = await supabaseClient
      .from('products')
      .delete()
      .eq('id', product.id);

    if (error) throw error;

    // Remove locally and re-render, preserving any active search filter
    allProducts = allProducts.filter((p) => p.id !== product.id);
    const query = document.getElementById('search-input').value.trim().toLowerCase();
    filterInventory(query);

    showToast(`Deleted "${product.name}".`);
  } catch (err) {
    console.error('Delete failed:', err);
    showModal({
      title: 'Delete Failed',
      message: err.message || 'Could not delete the product.',
      confirmText: 'OK',
      showCancel: false,
    });
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}