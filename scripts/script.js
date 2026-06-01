(function() {
  'use strict';

  // ============================================
  // DOM ELEMENTS CACHE
  // ============================================
  const elements = {
    themeCheckbox: document.getElementById('themeCheckbox'),
    layout: document.getElementById('layout'),
    resetBtn: document.getElementById('resetBtn'),
    resultCard: document.getElementById('resultCard'),
    expenseName: document.getElementById('expenseName'),
    income1: document.getElementById('income1'),
    income2: document.getElementById('income2'),
    expenseAmount: document.getElementById('expenseAmount'),
    calculateBtn: document.getElementById('calculateBtn'),
    resultTitle: document.getElementById('resultTitle'),
    payment1: document.getElementById('payment1'),
    percent1: document.getElementById('percent1'),
    bar1: document.getElementById('bar1'),
    payment2: document.getElementById('payment2'),
    percent2: document.getElementById('percent2'),
    bar2: document.getElementById('bar2'),
    totalLabel: document.getElementById('totalLabel'),
    totalAmount: document.getElementById('totalAmount'),
    formulaIncomes: document.getElementById('formulaIncomes'),
    formulaPerson1: document.getElementById('formulaPerson1'),
    formulaPerson2: document.getElementById('formulaPerson2')
  };

  // ============================================
  // UTILITY FUNCTIONS
  // ============================================
  const formatNumber = (value) => value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  const unformatNumber = (value) => value.replace(/\./g, '').replace(',', '.');

  const formatCurrency = (amount) => '$' + formatNumber(Math.round(amount).toString());

  const formatPercent = (percent) => percent.toFixed(1).replace('.', ',');

  // ============================================
  // THEME MANAGEMENT
  // ============================================
  const getPreferredTheme = () => {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dark' : 'light';
  };

  const getStoredTheme = () => localStorage.getItem('theme');

  const setTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
  };

  const initTheme = () => {
    const storedTheme = getStoredTheme();
    const theme = storedTheme || getPreferredTheme();
    setTheme(theme);
    elements.themeCheckbox.checked = theme === 'dark';
  };

  const toggleTheme = () => {
    const newTheme = elements.themeCheckbox.checked ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
  };

  // Theme change listener (respects user preference if no stored theme)
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!getStoredTheme()) {
      const theme = e.matches ? 'dark' : 'light';
      setTheme(theme);
      elements.themeCheckbox.checked = theme === 'dark';
    }
  });

  // ============================================
  // INPUT FORMATTING
  // ============================================
  const formatInput = (input) => {
    let value = input.value.replace(/[^\d,]/g, '');
    
    const parts = value.split(',');
    
    // Limit decimal places to 2
    if (parts.length > 2) {
      value = parts[0] + ',' + parts.slice(1).join('');
    } else if (parts.length === 2 && parts[1].length > 2) {
      value = parts[0] + ',' + parts[1].substring(0, 2);
    }
    
    // Format integer part with thousand separators
    const integerPart = parts[0].replace(/\./g, '');
    const formattedInteger = formatNumber(integerPart);
    
    // Reconstruct value
    input.value = parts.length > 1 
      ? formattedInteger + ',' + parts[1] 
      : formattedInteger;
  };

  // ============================================
  // CALCULATION LOGIC
  // ============================================
  const calculateShare = (income, totalIncome) => (income / totalIncome) * 100;

  const calculatePayment = (expenseAmount, sharePercent) => (expenseAmount * sharePercent) / 100;

  const renderResults = (data) => {
    const { expenseName, income1, income2, totalIncome, expenseAmount, percent1, percent2, payment1, payment2 } = data;

    // Update title
    elements.resultTitle.textContent = expenseName 
      ? `Resultados: ${expenseName}` 
      : 'Resultados';

    // Update person 1 results
    elements.payment1.textContent = formatCurrency(payment1);
    elements.percent1.textContent = formatPercent(percent1) + '% del gasto';
    elements.bar1.style.width = percent1 + '%';

    // Update person 2 results
    elements.payment2.textContent = formatCurrency(payment2);
    elements.percent2.textContent = formatPercent(percent2) + '% del gasto';
    elements.bar2.style.width = percent2 + '%';

    // Update total
    elements.totalLabel.textContent = expenseName 
      ? `Total ${expenseName}` 
      : 'Total gasto';
    elements.totalAmount.textContent = formatCurrency(expenseAmount);

    // Update formula breakdown
    elements.formulaIncomes.innerHTML = `
      <div>Persona 1: ${formatCurrency(income1)}</div>
      <div>Persona 2: ${formatCurrency(income2)}</div>
      <div><strong>Total: ${formatCurrency(totalIncome)}</strong></div>
    `;

    elements.formulaPerson1.innerHTML = `
      <div>Porcentaje: (${formatCurrency(income1)} / ${formatCurrency(totalIncome)}) × 100 = <strong>${formatPercent(percent1)}%</strong></div>
      <div>Monto: ${formatCurrency(expenseAmount)} × ${formatPercent(percent1)}% = <strong>${formatCurrency(payment1)}</strong></div>
    `;

    elements.formulaPerson2.innerHTML = `
      <div>Porcentaje: (${formatCurrency(income2)} / ${formatCurrency(totalIncome)}) × 100 = <strong>${formatPercent(percent2)}%</strong></div>
      <div>Monto: ${formatCurrency(expenseAmount)} × ${formatPercent(percent2)}% = <strong>${formatCurrency(payment2)}</strong></div>
    `;

    // Show results
    elements.layout.classList.add('show-results');
    elements.resultCard.classList.add('show');
  };

  const calculate = () => {
    const expenseName = elements.expenseName.value.trim();
    const income1 = parseFloat(unformatNumber(elements.income1.value)) || 0;
    const income2 = parseFloat(unformatNumber(elements.income2.value)) || 0;
    const expenseAmount = parseFloat(unformatNumber(elements.expenseAmount.value)) || 0;

    const totalIncome = income1 + income2;

    if (totalIncome === 0 || expenseAmount === 0) {
      alert('Por favor ingresa valores válidos');
      return;
    }

    const percent1 = calculateShare(income1, totalIncome);
    const percent2 = calculateShare(income2, totalIncome);
    const payment1 = calculatePayment(expenseAmount, percent1);
    const payment2 = calculatePayment(expenseAmount, percent2);

    renderResults({
      expenseName,
      income1,
      income2,
      totalIncome,
      expenseAmount,
      percent1,
      percent2,
      payment1,
      payment2
    });
  };

  const reset = () => {
    elements.expenseName.value = '';
    elements.income1.value = '';
    elements.income2.value = '';
    elements.expenseAmount.value = '';
    elements.layout.classList.remove('show-results');
    elements.resultCard.classList.remove('show');
  };

  // ============================================
  // EVENT LISTENERS
  // ============================================
  elements.themeCheckbox.addEventListener('change', toggleTheme);
  elements.calculateBtn.addEventListener('click', calculate);
  elements.resetBtn.addEventListener('click', reset);

  // Add input formatting to money fields
  [elements.income1, elements.income2, elements.expenseAmount].forEach(input => {
    input.addEventListener('input', () => formatInput(input));
  });

  // ============================================
  // INITIALIZATION
  // ============================================
  initTheme();

})();