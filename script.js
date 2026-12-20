  // ===== 1. DATA: array of objects (loaded into the table on start) =====
  let products = [
    { id: 1, name: "ទឹកដោះគោ",   category: "Drink",       price: 1.25,  qty: 40 },
    { id: 2, name: "បាយឆា",      category: "Food",        price: 2.5,   qty: 15 },
    { id: 3, name: "កាសស្តាប់ត្រចៀក", category: "Electronics", price: 12,    qty: 4 },
    { id: 4, name: "អាវយឺត",     category: "Clothing",    price: 6.75,  qty: 22 }
  ];
  let nextId = 5;
  const LOW_STOCK = 5;

  const form = document.getElementById("productForm");
  const tableBody = document.getElementById("tableBody");
  const msg = document.getElementById("msg");

  function showMsg(text, isError) {
    msg.textContent = text;
    msg.className = "msg" + (isError ? " error" : "");
  }

  // ===== 2. READ: render array to table =====
  function render() {
    const q = document.getElementById("search").value.trim().toLowerCase();
    const cat = document.getElementById("filter").value;
    const editId = Number(document.getElementById("editId").value);

    const list = products.filter(p =>
      p.name.toLowerCase().includes(q) && (cat === "" || p.category === cat)
    );

    tableBody.innerHTML = "";
    if (list.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="6" class="empty">មិនមានផលិតផលទេ — បន្ថែមផលិតផលដំបូងរបស់អ្នក។</td></tr>';
    }

    list.forEach((p, i) => {
      const tr = document.createElement("tr");
      if (p.id === editId) tr.className = "editing";
      tr.innerHTML = `
        <td>${i + 1}</td>
        <td>${escapeHtml(p.name)}</td>
        <td><span class="tag">${p.category}</span></td>
        <td class="num">$${p.price.toFixed(2)}</td>
        <td class="num ${p.qty <= LOW_STOCK ? "low" : ""}">${p.qty}</td>
        <td><div class="btns">
          <button class="btn-edit" data-edit="${p.id}">Edit</button>
          <button class="btn-del" data-del="${p.id}">Delete</button>
        </div></td>`;
      tableBody.appendChild(tr);
    });

    updateStats();
  }

  function updateStats() {
    const totalQty = products.reduce((s, p) => s + p.qty, 0);
    const totalValue = products.reduce((s, p) => s + p.qty * p.price, 0);
    document.getElementById("statCount").textContent = products.length;
    document.getElementById("statQty").textContent = totalQty;
    document.getElementById("statValue").textContent = "$" + totalValue.toFixed(2);
    document.getElementById("statLow").textContent = products.filter(p => p.qty <= LOW_STOCK).length;
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // ===== 3. CREATE + 5. UPDATE (same form) =====
  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = document.getElementById("name").value.trim();
    const category = document.getElementById("category").value;
    const price = parseFloat(document.getElementById("price").value);
    const qty = parseInt(document.getElementById("qty").value, 10);
    const editId = Number(document.getElementById("editId").value);

    if (!name) return showMsg("សូមបញ្ចូលឈ្មោះផលិតផល។ (Enter a product name.)", true);
    if (isNaN(price) || price < 0) return showMsg("សូមបញ្ចូលតម្លៃត្រឹមត្រូវ។ (Enter a valid price.)", true);
    if (isNaN(qty) || qty < 0) return showMsg("សូមបញ្ចូលចំនួនត្រឹមត្រូវ។ (Enter a valid quantity.)", true);

    if (editId) {
      // UPDATE
      const p = products.find(x => x.id === editId);
      Object.assign(p, { name, category, price, qty });
      showMsg("បានកែប្រែរួចរាល់។ (Product updated.)");
    } else {
      // CREATE
      products.push({ id: nextId++, name, category, price, qty });
      showMsg("បានបន្ថែមរួចរាល់។ (Product added.)");
    }
    resetForm(true);
    render();
  });

  // ===== 4. EDIT: load row into the form; DELETE: remove from array =====
  tableBody.addEventListener("click", e => {
    const editBtn = e.target.closest("[data-edit]");
    const delBtn = e.target.closest("[data-del]");

    if (editBtn) {
      const p = products.find(x => x.id === Number(editBtn.dataset.edit));
      document.getElementById("editId").value = p.id;
      document.getElementById("name").value = p.name;
      document.getElementById("category").value = p.category;
      document.getElementById("price").value = p.price;
      document.getElementById("qty").value = p.qty;
      document.getElementById("formTitle").textContent = "កែប្រែផលិតផល (Edit)";
      document.getElementById("saveBtn").textContent = "Update product";
      document.getElementById("cancelBtn").hidden = false;
      showMsg("");
      document.getElementById("name").focus();
      render();
    }

    if (delBtn) {
      const id = Number(delBtn.dataset.del);
      const p = products.find(x => x.id === id);
      if (confirm('លុប "' + p.name + '" មែនទេ? (Delete this product?)')) {
        products = products.filter(x => x.id !== id);
        if (Number(document.getElementById("editId").value) === id) resetForm(true);
        showMsg("បានលុបរួចរាល់។ (Product deleted.)");
        render();
      }
    }
  });

  function resetForm(keepMsg) {
    form.reset();
    document.getElementById("editId").value = "";
    document.getElementById("formTitle").textContent = "បន្ថែមផលិតផលថ្មី (Add)";
    document.getElementById("saveBtn").textContent = "Add product";
    document.getElementById("cancelBtn").hidden = true;
    if (!keepMsg) showMsg("");
  }

  document.getElementById("cancelBtn").addEventListener("click", () => { resetForm(); render(); });
  document.getElementById("search").addEventListener("input", render);
  document.getElementById("filter").addEventListener("change", render);

  render();
