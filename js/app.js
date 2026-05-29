let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let spendingChart = null;

const HIGH_EXPENSE_LIMIT = 50.00; 

// DOM Elements
const transactionForm = document.getElementById('transaction-form');
const itemNameInput = document.getElementById('item-name');
const amountInput = document.getElementById('amount');
const categoryInput = document.getElementById('category');
const transactionList = document.getElementById('transaction-list');
const totalBalanceDisplay = document.getElementById('total-balance');
const sortFilter = document.getElementById('sort-filter');
const themeToggleBtn = document.getElementById('theme-toggle');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    updateUI();
});

// Form Submission Event Listener
transactionForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = itemNameInput.value.trim();
    const amount = parseFloat(amountInput.value);
    const category = categoryInput.value;

    // Validation Safety Check
    if (!name || isNaN(amount) || !category) {
        alert('Please fill out all input fields accurately!');
        return;
    }

    const transaction = {
        id: Date.now(),
        name,
        amount,
        category
    };

    transactions.push(transaction);
    saveToLocalStorage();
    updateUI();
    
    transactionForm.reset();
});

function deleteTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    saveToLocalStorage();
    updateUI();
}

function saveToLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

function updateUI() {
    calculateBalance();
    renderList();
    renderChart();
}

function calculateBalance() {
    const total = transactions.reduce((acc, current) => acc + current.amount, 0);
    totalBalanceDisplay.textContent = `$${total.toFixed(2)}`;
}

function renderList() {
    transactionList.innerHTML = '';
    
    if (transactions.length === 0) {
        transactionList.innerHTML = '<li class="transaction-item" style="color: var(--text-muted);">No entries recorded.</li>';
        return;
    }
    let itemsToDisplay = [...transactions];
    const sortBy = sortFilter.value;

    if (sortBy === 'amount-high') {
        itemsToDisplay.sort((a, b) => b.amount - a.amount);
    } else if (sortBy === 'amount-low') {
        itemsToDisplay.sort((a, b) => a.amount - b.amount);
    } else {
        itemsToDisplay.sort((a, b) => b.id - a.id);
    }

    itemsToDisplay.forEach(item => {
        const li = document.createElement('li');
        li.classList.add('transaction-item');
        
        if (item.amount >= HIGH_EXPENSE_LIMIT) {
            li.classList.add('high-expense');
        }

        li.innerHTML = `
            <div class="item-info-meta">
                <span class="item-title">${escapeHTML(item.name)}</span>
                <span class="category-tag tag-${item.category.toLowerCase()}">${item.category}</span>
            </div>
            <div class="item-right-panel">
                <span class="item-amount">$${item.amount.toFixed(2)}</span>
                <button class="btn-delete" onclick="deleteTransaction(${item.id})">Delete</button>
            </div>
        `;
        transactionList.appendChild(li);
    });
}

function renderChart() {
    const categories = { Food: 0, Transport: 0, Fun: 0 };
    
    transactions.forEach(t => {
        if (categories[t.category] !== undefined) {
            categories[t.category] += t.amount;
        }
    });

    const ctx = document.getElementById('spending-chart').getContext('2d');
    
    if (spendingChart) {
        spendingChart.destroy();
    }

    const dataValues = [categories.Food, categories.Transport, categories.Fun];
    const trackHasExpenses = dataValues.some(val => val > 0);

    spendingChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Food', 'Transport', 'Fun'],
            datasets: [{
                data: trackHasExpenses ? dataValues : [1, 1, 1], 
                backgroundColor: ['#10b981', '#3b82f6', '#f97316'],
                borderWidth: 1,
                borderColor: 'transparent'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim()
                    }
                },
                tooltip: {
                    enabled: trackHasExpenses 
                }
            }
        }
    });
}

sortFilter.addEventListener('change', renderList);

// Challenge: Light/Dark Mode Logic
themeToggleBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    themeToggleBtn.textContent = newTheme === 'dark' ? 'Light Mode' : 'Dark Mode';
    
    renderChart();
});

function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    themeToggleBtn.textContent = savedTheme === 'dark' ? 'Light Mode' : 'Dark Mode';
}

function escapeHTML(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}