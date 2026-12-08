// js/reports.js
document.addEventListener('DOMContentLoaded', () => {
  // Default: last 7 days
  const today = new Date();
  const weekAgo = new Date();
  weekAgo.setDate(today.getDate() - 7);

  document.getElementById('from-date').value = weekAgo.toISOString().slice(0, 10);
  document.getElementById('to-date').value = today.toISOString().slice(0, 10);

  document.getElementById('filter-btn').addEventListener('click', loadSalesReport);
});

async function loadSalesReport() {
  const fromDate = document.getElementById('from-date').value;
  const toDate = document.getElementById('to-date').value;

  if (!fromDate || !toDate) {
    showMessage('report-message', 'Please select both dates.', true);
    return;
  }

  const container = document.getElementById('sales-table-container');
  container.innerHTML = '<p>Loading...</p>';

  try {
    const { data: sales, error } = await supabaseClient
      .from('sales')
      .select('*')
      .gte('sale_date', fromDate + 'T00:00:00')
      .lte('sale_date', toDate + 'T23:59:59')
      .order('sale_date', { ascending: false });

    if (error) throw error;

    updateSummary(sales);
    renderSalesTable(sales);
  } catch (err) {
    container.innerHTML = `<p class="error">Failed to load sales: ${err.message}</p>`;
  }
}

function updateSummary(sales) {
  const revenue = sales.reduce((sum, s) => sum + Number(s.total_amount), 0);
  const transactions = sales.length;
  const items = sales.reduce((sum, s) => sum + Number(s.quantity_sold), 0);

  document.getElementById('report-revenue').textContent = revenue.toFixed(2);
  document.getElementById('report-transactions').textContent = transactions;
  document.getElementById('report-items').textContent = items;
}

function renderSalesTable(sales) {
  const container = document.getElementById('sales-table-container');
  if (!sales.length) {
    container.innerHTML = '<p>No sales found for this period.</p>';
    return;
  }

  const rows = sales
    .map(
      (s) => `
    <tr>
      <td>${new Date(s.sale_date).toLocaleString()}</td>
      <td>${escapeHtml(s.product_name)}</td>
      <td>${s.quantity_sold}</td>
      <td>R ${Number(s.sale_price).toFixed(2)}</td>
      <td>R ${Number(s.total_amount).toFixed(2)}</td>
    </tr>
  `
    )
    .join('');

  container.innerHTML = `
    <table class="sales-table">
      <thead>
        <tr>
          <th>Date / Time</th>
          <th>Product</th>
          <th>Qty</th>
          <th>Unit Price</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}