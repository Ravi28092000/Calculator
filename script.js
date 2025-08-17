(() => {
  const display = document.getElementById('display');
  const histLine = document.getElementById('histLine');
  const miniHistory = document.getElementById('miniHistory');

  let a = null, b = null, op = null, overwrite = true, historyList = [];

  const fmt = n => {
    const s = (''+n);
    if (!isFinite(n)) return 'Error';
    if (s.length > 14) return Number(n).toExponential(8);
    return s;
  };

  const setDisplay = (val) => { display.textContent = fmt(val); };

  const pushHistory = (expr, res) => {
    historyList.unshift({expr, res});
    if (historyList.length > 6) historyList.pop();
    renderMiniHistory();
  };

  const renderMiniHistory = () => {
    miniHistory.innerHTML = '';
    historyList.forEach(item => {
      const chip = document.createElement('button');
      chip.className = 'chip';
      chip.textContent = `${item.expr} = ${fmt(item.res)}`;
      chip.title = 'Click to reuse result';
      chip.onclick = () => {
        a = item.res; b = null; op = null; overwrite = true;
        histLine.textContent = item.expr + ' =';
        setDisplay(a);
      };
      miniHistory.appendChild(chip);
    });
  };

  const compute = () => {
    if (a === null || b === null || !op) return a;
    const A = Number(a), B = Number(b);
    let r;
    switch (op) {
      case '+': r = A + B; break;
      case '-': r = A - B; break;
      case '*': r = A * B; break;
      case '/': r = B === 0 ? NaN : A / B; break;
      default:  r = B;
    }
    pushHistory(`${fmt(A)} ${op} ${fmt(B)}`, r);
    return r;
  };

  const handleDigit = d => {
    if (overwrite) { display.textContent = d; overwrite = false; }
    else display.textContent += d;
    display.textContent = display.textContent.replace(/^0(?!\.)/, '');
    b = display.textContent;
  };

  const handleDot = () => {
    if (overwrite) { display.textContent = '0.'; overwrite = false; }
    else if (!display.textContent.includes('.')) display.textContent += '.';
    b = display.textContent;
  };

  const setOp = newOp => {
    if (!overwrite && b !== null && op) {
      a = compute();
      setDisplay(a);
      b = null;
    } else if (a === null) {
      a = Number(display.textContent);
    }
    op = newOp;
    histLine.textContent = `${fmt(a)} ${op}`;
    overwrite = true;
  };

  const equals = () => {
    if (op === null) return;
    if (overwrite && b === null) b = a;
    if (b === null) b = Number(display.textContent);
    const r = compute();
    setDisplay(r);
    a = r; b = null; histLine.textContent += ` ${fmt(a)} =`; overwrite = true;
  };

  const clearAll = () => {
    a = b = op = null; overwrite = true;
    setDisplay(0); histLine.textContent = '‎';
  };

  const sign = () => {
    if (overwrite) { b = display.textContent; overwrite = false; }
    const v = -Number(display.textContent || 0);
    setDisplay(v); b = v;
  };

  const percent = () => {
    let v = Number(display.textContent || 0);
    v = op ? (Number(a || 0) * v / 100) : (v / 100);
    setDisplay(v); b = v; overwrite = true;
  };

  const backspace = () => {
    if (overwrite) return;
    let s = display.textContent;
    s = s.length <= 1 ? '0' : s.slice(0, -1);
    display.textContent = s;
    b = s;
  };

  document.querySelectorAll('[data-digit]').forEach(btn =>
    btn.addEventListener('click', () => handleDigit(btn.dataset.digit)));
  document.querySelectorAll('[data-op]').forEach(btn =>
    btn.addEventListener('click', () => setOp(btn.dataset.op)));
  document.querySelector('[data-dot]').addEventListener('click', handleDot);
  document.querySelector('[data-action="equals"]').addEventListener('click', equals);
  document.querySelector('[data-action="clear"]').addEventListener('click', clearAll);
  document.querySelector('[data-action="sign"]').addEventListener('click', sign);
  document.querySelector('[data-action="percent"]').addEventListener('click', percent);

  window.addEventListener('keydown', e => {
    const k = e.key;
    if (/^[0-9]$/.test(k)) handleDigit(k);
    else if (k === '.') handleDot();
    else if (k === '+' || k === '-' || k === '*' || k === '/') setOp(k);
    else if (k === 'Enter' || k === '=') equals();
    else if (k === 'Backspace') backspace();
    else if (k.toLowerCase() === 'c') clearAll();
    else if (k === '%') percent();
  });

  setDisplay(0);
})();
