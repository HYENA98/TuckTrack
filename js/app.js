// js/app.js
document.addEventListener('DOMContentLoaded', () => {
  loadQuickStats();

  document.getElementById('scan-in-btn').addEventListener('click', () => {
    startScanner('reader', async (barcode) => {
      await handleStockIn(barcode);
    });
  });

  document.getElementById('scan-out-btn').addEventListener('click', () => {
    startScanner('reader', async (barcode) => {
      await handleSale(barcode);
    });
  });

  document.getElementById('manual-in-btn').addEventListener('click', () => {
    const barcode = document.getElementById('manual-barcode').value.trim();
    if (barcode) handleStockIn(barcode);
  });

  document.getElementById('manual-out-btn').addEventListener('click', () => {
    const barcode = document.getElementById('manual-barcode').value.trim();
    if (barcode) handleSale(barcode);
  });
});

async function handleStockIn(barcode) {
  try {
    const { data: product, error } = await supabaseClient
      .from('products')
      .select('*')
      .eq('barcode', barcode)
      .maybeSingle();

    if (error) throw error;

    if (product) {
      const newQty = product.stock_quantity + 1;
      const { error: updateError } = await supabaseClient
        .from('products')
        .update({ stock_quantity: newQty })
        .eq('id', product.id);
      if (updateError) throw updateError;
      showMessage('scan-message', `✅ "${product.name}" stock increased to ${newQty}.`);
    } else {
      // New product — use our custom modal instead of prompt()
      const result = await showModal({
        title: 'New Product',
        message: `Barcode: ${barcode}`,
        fields: [
          { id: 'name', label: 'Product name', type: 'text', placeholder: 'e.g. Correction Pen' },
          { id: 'price', label: 'Selling price', type: 'number', placeholder: 'e.g. 5.50' },
        ],
        confirmText: 'Save Product',
      });

      if (!result) return; // user cancelled

      const name = result.name;
      const price = parseFloat(result.price);

      if (!name || isNaN(price) || price < 0) {
        showMessage('scan-message', '❌ Please enter a valid name and price.', true);
        return;
      }

      const { error: insertError } = await supabaseClient
        .from('products')
        .insert([{ barcode, name, price, stock_quantity: 1 }]);
      if (insertError) throw insertError;
      showMessage('scan-message', `✅ New product "${name}" added with 1 unit in stock.`);
    }
    loadQuickStats();
  } catch (err) {
    console.error(err);
    showMessage('scan-message', `❌ ${err.message}`, true);
  }
}

async function handleSale(barcode) {
  try {
    const result = await showModal({
      title: 'Record Sale',
      message: 'How many units are being sold?',
      fields: [
        { id: 'qty', label: 'Quantity', type: 'number', value: '1' },
      ],
      confirmText: 'Complete Sale',
    });

    if (!result) return; // cancelled

    const quantity = parseInt(result.qty, 10);
    if (isNaN(quantity) || quantity < 1) {
      showMessage('scan-message', '❌ Please enter a valid quantity.', true);
      return;
    }

    const { data, error } = await supabaseClient.rpc('record_sale', {
      p_barcode: barcode,
      p_quantity: quantity,
    });

    if (error) throw error;

    showMessage(
      'scan-message',
      `🛒 Sold ${data.quantity} × "${data.product_name}" — Total: R ${Number(data.total).toFixed(2)}`
    );
    loadQuickStats();
  } catch (err) {
    console.error(err);
    showMessage('scan-message', `❌ ${err.message}`, true);
  }
}

async function loadQuickStats() {
  try {
    const { count: productCount } = await supabaseClient
      .from('products')
      .select('*', { count: 'exact', head: true });
    document.getElementById('stat-products').textContent = productCount ?? '—';

    const today = new Date().toISOString().slice(0, 10);
    const { data: todaySales } = await supabaseClient
      .from('sales')
      .select('total_amount')
      .gte('sale_date', today + 'T00:00:00')
      .lt('sale_date', today + 'T23:59:59');

    const revenue = todaySales
      ? todaySales.reduce((sum, s) => sum + Number(s.total_amount), 0)
      : 0;
    document.getElementById('stat-today-revenue').textContent = revenue.toFixed(2);

    const { count: lowStock } = await supabaseClient
      .from('products')
      .select('*', { count: 'exact', head: true })
      .lt('stock_quantity', 5);
    document.getElementById('stat-low-stock').textContent = lowStock ?? '—';
  } catch (err) {
    console.error('Failed to load stats', err);
  }
}