// Array untuk menyimpan semua transaksi
let transactions = [];

// ID counter untuk setiap transaksi
let transactionId = 1;

// Variable untuk mode edit
let isEditMode = false;
let editingId = null;

// Mengambil elemen DOM
const form = document.getElementById('transactionForm');
const transactionBody = document.getElementById('transactionBody');
const totalBalanceEl = document.getElementById('totalBalance');
const totalIncomeEl = document.getElementById('totalIncome');
const totalExpenseEl = document.getElementById('totalExpense');
const feedbackEl = document.getElementById('feedback');
const filterCategoryEl = document.getElementById('filterCategory');
const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const editIdInput = document.getElementById('editId');

// Event Listeners
form.addEventListener('submit', handleFormSubmit);
filterCategoryEl.addEventListener('change', filterTransactions);
cancelBtn.addEventListener('click', cancelEdit);

// Load data dari localStorage saat halaman dimuat
window.addEventListener('load', loadFromLocalStorage);

/**
 * Fungsi untuk menangani submit form (tambah atau edit)
 */
function handleFormSubmit(e) {
    e.preventDefault();

    // Ambil nilai dari form
    const description = document.getElementById('description').value.trim();
    const amount = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value;
    const type = document.querySelector('input[name="type"]:checked').value;

    // Validasi input
    if (!description || !amount || !category) {
        showFeedback('Mohon lengkapi semua field!', 'error');
        return;
    }

    if (amount <= 0) {
        showFeedback('Jumlah harus lebih dari 0!', 'error');
        return;
    }

    // Cek apakah mode edit atau tambah
    if (isEditMode && editingId !== null) {
        // UPDATE DATA
        updateTransaction(editingId, description, amount, category, type);
    } else {
        // TAMBAH DATA BARU
        addTransaction(description, amount, category, type);
    }
}

/**
 * Fungsi untuk menambah transaksi baru
 */
function addTransaction(description, amount, category, type) {
    // Buat object transaksi baru
    const transaction = {
        id: transactionId++,
        description: description,
        amount: amount,
        category: category,
        type: type,
        date: getCurrentDate()
    };

    // Tambahkan ke array
    transactions.push(transaction);

    // Update tampilan
    displayTransactions();
    updateSummary();
    
    // Simpan ke localStorage
    saveToLocalStorage();

    // Reset form
    form.reset();

    // Tampilkan feedback sukses
    showFeedback('Transaksi berhasil ditambahkan!', 'success');
}

/**
 * Fungsi untuk update transaksi yang sudah ada
 */
function updateTransaction(id, description, amount, category, type) {
    // Cari index transaksi yang akan diupdate
    const index = transactions.findIndex(t => t.id === id);

    if (index !== -1) {
        // Update data transaksi (tanggal tetap sama)
        transactions[index].description = description;
        transactions[index].amount = amount;
        transactions[index].category = category;
        transactions[index].type = type;

        // Update tampilan
        displayTransactions();
        updateSummary();
        
        // Simpan ke localStorage
        saveToLocalStorage();

        // Reset form & mode edit
        form.reset();
        cancelEdit();

        // Tampilkan feedback sukses
        showFeedback('Transaksi berhasil diupdate!', 'success');
    }
}

/**
 * Fungsi untuk masuk ke mode edit
 */
function editTransaction(id) {
    // Cari transaksi berdasarkan ID
    const transaction = transactions.find(t => t.id === id);

    if (!transaction) return;

    // Set mode edit
    isEditMode = true;
    editingId = id;

    // Isi form dengan data transaksi
    document.getElementById('description').value = transaction.description;
    document.getElementById('amount').value = transaction.amount;
    document.getElementById('category').value = transaction.category;
    
    // Set radio button
    const typeRadio = document.querySelector(`input[name="type"][value="${transaction.type}"]`);
    if (typeRadio) typeRadio.checked = true;

    // Ubah tampilan form
    formTitle.textContent = 'Edit Transaksi';
    submitBtn.textContent = 'Update Transaksi';
    cancelBtn.style.display = 'block';

    // Scroll ke form
    document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
}

/**
 * Fungsi untuk membatalkan mode edit
 */
function cancelEdit() {
    // Reset mode edit
    isEditMode = false;
    editingId = null;

    // Reset form
    form.reset();

    // Kembalikan tampilan form
    formTitle.textContent = 'Tambah Transaksi';
    submitBtn.textContent = 'Tambah Transaksi';
    cancelBtn.style.display = 'none';
}

/**
 * Fungsi untuk menampilkan semua transaksi ke tabel
 */
function displayTransactions(filteredTransactions = null) {
    const dataToDisplay = filteredTransactions || transactions;
    
    // Kosongkan tabel
    transactionBody.innerHTML = '';

    // Jika tidak ada transaksi
    if (dataToDisplay.length === 0) {
        transactionBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 2rem; color: #999;">
                    Belum ada transaksi
                </td>
            </tr>
        `;
        return;
    }

    // Tampilkan setiap transaksi (terbalik agar yang terbaru di atas)
    dataToDisplay.slice().reverse().forEach(transaction => {
        const row = createTransactionRow(transaction);
        transactionBody.appendChild(row);
    });
}

/**
 * Fungsi untuk membuat baris transaksi
 */
function createTransactionRow(transaction) {
    const tr = document.createElement('tr');
    
    // Format kategori
    const categoryIcons = {
        'makanan': '🍔',
        'transport': '🚗',
        'hiburan': '🎮',
        'belanja': '🛒',
        'pendidikan': '📚',
        'kesehatan': '💊',
        'lainnya': '📦'
    };

    const categoryText = {
        'makanan': 'Makanan',
        'transport': 'Transport',
        'hiburan': 'Hiburan',
        'belanja': 'Belanja',
        'pendidikan': 'Pendidikan',
        'kesehatan': 'Kesehatan',
        'lainnya': 'Lainnya'
    };

    // Tentukan class untuk amount
    const amountClass = transaction.type === 'income' ? 'amount-income' : 'amount-expense';
    const amountSign = transaction.type === 'income' ? '+' : '-';
    
    tr.innerHTML = `
        <td>${transaction.date}</td>
        <td>${transaction.description}</td>
        <td>${categoryIcons[transaction.category]} ${categoryText[transaction.category]}</td>
        <td><span class="type-badge ${transaction.type}">${transaction.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</span></td>
        <td class="${amountClass}">${amountSign} ${formatRupiah(transaction.amount)}</td>
        <td>
            <button class="btn-edit" onclick="editTransaction(${transaction.id})">Edit</button>
            <button class="btn-delete" onclick="deleteTransaction(${transaction.id})">Hapus</button>
        </td>
    `;

    return tr;
}

/**
 * Fungsi untuk menghapus transaksi
 */
function deleteTransaction(id) {
    // Konfirmasi hapus
    if (!confirm('Yakin ingin menghapus transaksi ini?')) {
        return;
    }

    // Filter array untuk menghapus transaksi dengan id tertentu
    transactions = transactions.filter(transaction => transaction.id !== id);

    // Update tampilan
    displayTransactions();
    updateSummary();
    
    // Simpan ke localStorage
    saveToLocalStorage();

    // Tampilkan feedback
    showFeedback('Transaksi berhasil dihapus!', 'success');
}

/**
 * Fungsi untuk update ringkasan (saldo, pemasukan, pengeluaran)
 */
function updateSummary() {
    // Hitung total pemasukan
    const totalIncome = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

    // Hitung total pengeluaran
    const totalExpense = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    // Hitung saldo
    const balance = totalIncome - totalExpense;

    // Update tampilan
    totalBalanceEl.textContent = formatRupiah(balance);
    totalIncomeEl.textContent = formatRupiah(totalIncome);
    totalExpenseEl.textContent = formatRupiah(totalExpense);
}

/**
 * Fungsi untuk filter transaksi berdasarkan kategori
 */
function filterTransactions() {
    const selectedCategory = filterCategoryEl.value;

    if (selectedCategory === 'all') {
        displayTransactions();
    } else {
        const filtered = transactions.filter(t => t.category === selectedCategory);
        displayTransactions(filtered);
    }
}

/**
 * Fungsi untuk menampilkan feedback (pesan sukses/error)
 */
function showFeedback(message, type) {
    feedbackEl.textContent = message;
    feedbackEl.className = `feedback ${type}`;

    // Hilangkan feedback setelah 3 detik
    setTimeout(() => {
        feedbackEl.className = 'feedback';
        feedbackEl.textContent = '';
    }, 3000);
}

/**
 * Fungsi untuk format angka ke Rupiah
 */
function formatRupiah(amount) {
    return 'Rp ' + amount.toLocaleString('id-ID');
}

/**
 * Fungsi untuk mendapatkan tanggal saat ini
 */
function getCurrentDate() {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const year = today.getFullYear();
    return `${day}/${month}/${year}`;
}

/**
 * Fungsi untuk menyimpan data ke localStorage
 */
function saveToLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
    localStorage.setItem('transactionId', transactionId.toString());
}

/**
 * Fungsi untuk memuat data dari localStorage
 */
function loadFromLocalStorage() {
    const savedTransactions = localStorage.getItem('transactions');
    const savedId = localStorage.getItem('transactionId');

    if (savedTransactions) {
        transactions = JSON.parse(savedTransactions);
        displayTransactions();
        updateSummary();
    }

    if (savedId) {
        transactionId = parseInt(savedId);
    }
}