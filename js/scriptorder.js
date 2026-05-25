document.addEventListener("DOMContentLoaded", () => {
    
    // --- State Aplikasi ---
    let cart = {};

    // --- Selektor DOM ---
    const form = document.getElementById("orderForm");
    const menuItems = document.querySelectorAll(".menu-item");
    const totalPesananEl = document.getElementById("totalPesanan");
    const totalHargaEl = document.getElementById("totalHarga");
    const submitButton = document.getElementById("submitButton");
    const buktiTransferInput = document.getElementById("buktiTransfer");
    const previewBuktiEl = document.getElementById("previewBukti");
    const statusMessageEl = document.getElementById("statusMessage");
    
    // Input yang wajib diisi
    const requiredInputs = [
        document.getElementById("nama"),
        document.getElementById("whatsapp"),
        document.getElementById("alamat"),
        buktiTransferInput
    ];
    
    // ==========================================================
    submitButton.disabled = false;
    
    // Memastikan nilai total terlihat benar di awal
    totalPesananEl.textContent = "0 pcs";
    totalHargaEl.textContent = "Rp 0";

    // --- Event Listeners ---
    menuItems.forEach(item => {
        const itemId = item.dataset.itemId;
        
        item.querySelector(".level-pilih").addEventListener("click", (e) => {
            if (e.target.classList.contains("level-btn")) {
                handleLevelClick(e, item, itemId);
            }
        });

        item.querySelector(".quantity-control").addEventListener("click", (e) => {
            if (e.target.classList.contains("quantity-btn")) {
                const action = e.target.dataset.action;
                handleQuantityClick(item, itemId, action);
            }
        });
    });

    buktiTransferInput.addEventListener("change", handleFileChange);
    form.addEventListener("submit", handleSubmit);

    // --- Functions ---
    
    function handleLevelClick(e, item, itemId) {
        // Hapus active dari semua tombol level
        item.querySelectorAll(".level-btn").forEach(btn => btn.classList.remove("active"));
        // Tambahkan active ke tombol yang diklik
        e.target.classList.add("active");

        const selectedLevel = e.target.dataset.level;
        const cartKey = `${itemId}-${selectedLevel}`;
        const quantityDisplay = item.querySelector(".quantity-display");
        
        // Tampilkan jumlah item yang ada di cart untuk level yang baru dipilih
        quantityDisplay.textContent = cart[cartKey] || 0;
    }

    function handleQuantityClick(item, itemId, action) {
        // --- VALIDASI: Pastikan Level Pedas dipilih ---
        const activeLevelBtn = item.querySelector(".level-btn.active");
        if (!activeLevelBtn) {
            showMessage("Pilih level pedas terlebih dahulu!", "error");
            return;
        }
        
        const selectedLevel = activeLevelBtn.dataset.level;
        const cartKey = `${itemId}-${selectedLevel}`;
        const quantityDisplay = item.querySelector(".quantity-display");

        let currentQuantity = cart[cartKey] || 0;

        if (action === "increase") {
            currentQuantity++;
        } else if (action === "decrease" && currentQuantity > 0) {
            currentQuantity--;
        }

        // Update cart
        if (currentQuantity > 0) {
            cart[cartKey] = currentQuantity;
        } else {
            delete cart[cartKey];
        }
        
        // Update tampilan jumlah item dan ringkasan total
        quantityDisplay.textContent = currentQuantity;
        updateSummary();
    }

    function updateSummary() {
        let totalItems = 0;
        let totalPrice = 0;

        // Reset semua hidden fields
        document.querySelectorAll('input[type="hidden"]').forEach(input => {
            if (input.name.includes('hotSlaw') || input.name.includes('hotClassic')) {
                input.value = "0";
            }
        });

        for (const cartKey in cart) {
            const quantity = cart[cartKey];
            if (quantity > 0) {
                totalItems += quantity;

                const itemId = cartKey.substring(0, cartKey.lastIndexOf('-'));
                const menuItemEl = document.querySelector(`.menu-item[data-item-id="${itemId}"]`);

                if (menuItemEl) {
                    const rawPrice = menuItemEl.dataset.price || "0";
                    const price = parseInt(rawPrice.replace(/[^\d]/g, ""), 10);

                    if (!isNaN(price)) { 
                        totalPrice += price * quantity;
                        
                        // Update hidden fields berdasarkan cartKey
                        const fieldName = convertCartKeyToFieldName(cartKey);
                        const hiddenField = document.getElementById(fieldName + 'Input');
                        if (hiddenField) {
                            hiddenField.value = quantity;
                        }
                    }
                }
            }
        }

        // Update tampilan dan hidden fields untuk total
        totalPesananEl.textContent = `${totalItems} pcs`;
        totalHargaEl.textContent = formatCurrency(totalPrice);
        
        document.getElementById('totalPesananInput').value = `${totalItems} pcs`;
        document.getElementById('totalHargaInput').value = formatCurrency(totalPrice);
        document.getElementById('timestampInput').value = new Date().toLocaleString('id-ID');
    }

    function convertCartKeyToFieldName(cartKey) {
        // Convert "hot-slaw-1" menjadi "hotSlawLvl1"
        const parts = cartKey.split('-');
        if (parts[0] === 'hot' && parts[1] === 'slaw') {
            return `hotSlaw${parts[2] === 'ori' ? 'Ori' : 'Lvl' + parts[2]}`;
        } else if (parts[0] === 'hot' && parts[1] === 'classic') {
            return `hotClassic${parts[2] === 'ori' ? 'Ori' : 'Lvl' + parts[2]}`;
        }
        return cartKey;
    }

    function formatCurrency(number) {
        return "Rp " + new Intl.NumberFormat("id-ID").format(number);
    }
    
    function initializeDefaults() {
        document.querySelectorAll(".menu-item").forEach(item => {
            const defaultButton = item.querySelector(".level-btn[data-level='ori']");
            if (defaultButton) {
                defaultButton.classList.add('active');
            }
        });
    }

    function handleFileChange(e) {
        const file = e.target.files[0];
        if (!file) {
            previewBuktiEl.style.display = "none";
            return;
        }

        previewBuktiEl.src = URL.createObjectURL(file);
        previewBuktiEl.style.display = "block";
    }

    function prepareFormData() {
    // Set nilai hidden fields dari input visible
    document.getElementById('timestampInput').value = new Date().toLocaleString('id-ID');
    document.getElementById('namaInput').value = document.getElementById('nama').value;
    document.getElementById('whatsappInput').value = document.getElementById('whatsapp').value;
    document.getElementById('alamatInput').value = document.getElementById('alamat').value;
    document.getElementById('catatanInput').value = document.getElementById('catatan').value;
    
    console.log('Data yang akan dikirim:');
    console.log('Nama:', document.getElementById('nama').value);
    console.log('WhatsApp:', document.getElementById('whatsapp').value);
    console.log('Alamat:', document.getElementById('alamat').value);
}

// Update handleSubmit function
function handleSubmit(e) {
    // Validasi sebelum submit
    let hasMissingFields = false;
    
    requiredInputs.forEach(input => input.classList.remove('input-error'));

    requiredInputs.forEach(input => {
        const isFieldEmpty = (input.type === "file" && input.files.length === 0) || 
                             (input.type !== "file" && input.value.trim() === "");
        
        if (isFieldEmpty) {
            hasMissingFields = true;
            input.classList.add('input-error');
        }
    });

    const totalItems = parseInt(totalPesananEl.textContent, 10);
    if (totalItems <= 0) {
        hasMissingFields = true;
        showMessage("⚠️ Pilih minimal 1 menu!", "error");
    }

    if (hasMissingFields) {
        showMessage("⚠️ Mohon lengkapi data Anda sebelum mengirim pesanan.", "error");
        e.preventDefault();
        return;
    }

    // Set timestamp dan data order ke hidden fields
    document.getElementById('timestampInput').value = new Date().toLocaleString('id-ID');
    
    // Debug: cek semua data yang akan dikirim
    console.log('🟡 DATA YANG AKAN DIKIRIM:');
    console.log('Nama:', document.getElementById('nama').value);
    console.log('WhatsApp:', document.getElementById('whatsapp').value);
    console.log('Alamat:', document.getElementById('alamat').value);
    console.log('Catatan:', document.getElementById('catatan').value);
    console.log('Total Pesanan:', document.getElementById('totalPesananInput').value);
    console.log('Total Harga:', document.getElementById('totalHargaInput').value);

    // Jika semua valid, form akan submit secara traditional
    showMessage("Mengirim pesanan...", "loading");
    submitButton.disabled = true;
    
    // Biarkan form submit secara normal
}

    function showMessage(message, type) {
        statusMessageEl.textContent = message;
        statusMessageEl.className = type;
        statusMessageEl.style.display = "block";
    }
    
    // Panggil fungsi inisialisasi di akhir DOMContentLoaded
    initializeDefaults(); 

});