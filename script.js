document.addEventListener('DOMContentLoaded', function() {
    const tableBody = document.getElementById('tableBody');
    const totalRows = 500;

    function recalcCol4() {
        for (let i = 0; i < totalRows; i++) {
            const row = tableBody.children[i];
            const cell3 = row.children[2];
            const cell4 = row.children[3];
            const value = parseFloat(cell3.textContent.replace(',', '.'));
            if (!isNaN(value) && value !== 0) {
                const result = 220 / (value * 10);
                cell4.textContent = result.toFixed(2).replace('.', ',');
            } else {
                cell4.textContent = '';
            }
        }
    }

    // --- Кнопка для расчёта 4 столбика ---
    const calcBtn = document.getElementById('calcCol4Btn');
    if (calcBtn) {
        calcBtn.addEventListener('click', recalcCol4);
    }

    // --- Кнопка для расчёта 5 столбика ---
    const calcBtn5 = document.getElementById('calcCol5Btn');
    if (calcBtn5) {
        calcBtn5.addEventListener('click', function() {
            for (let i = 0; i < totalRows; i++) {
                const row = tableBody.children[i];
                const cell4 = row.children[3];
                const cell5 = row.children[4];
                const value = parseFloat(cell4.textContent.replace(',', '.'));
                if (!isNaN(value) && value > 0) {
                    const min = value * 0.8;
                    const max = value;
                    const random = Math.random() * (max - min) + min;
                    cell5.textContent = random.toFixed(2).replace('.', ',');
                } else {
                    cell5.textContent = '';
                }
            }
        });
    }

    // --- Кнопка для расчёта 4 и 5 столбиков ---
    const calcAllBtn = document.getElementById('calcAllBtn');
    if (calcAllBtn) {
        calcAllBtn.addEventListener('click', function() {
            for (let i = 0; i < totalRows; i++) {
                const row = tableBody.children[i];
                const cell3 = row.children[2];
                const cell4 = row.children[3];
                const cell5 = row.children[4];
                // 4 столбик
                const value3 = parseFloat(cell3.textContent.replace(',', '.'));
                if (!isNaN(value3) && value3 !== 0) {
                    const result4 = 220 / (value3 * 10);
                    cell4.textContent = result4.toFixed(2).replace('.', ',');
                } else {
                    cell4.textContent = '';
                }
                // 5 столбик
                const value4 = parseFloat(cell4.textContent.replace(',', '.'));
                if (!isNaN(value4) && value4 > 0) {
                    const min = value4 * 0.8;
                    const max = value4;
                    let random;
                    do {
                        random = Math.random() * (max - min) + min;
                    } while (Math.abs(random - value4) < 0.005); // чтобы не было равно value4 (с учётом округления)
                    cell5.textContent = random.toFixed(2).replace('.', ',');
                } else {
                    cell5.textContent = '';
                }
            }
        });
    }

    for (let i = 0; i < totalRows; i++) {
        const row = document.createElement('tr');
        for (let j = 0; j < 6; j++) {
            const cell = document.createElement('td');
            if (j === 0) {
                cell.textContent = i + 1;
            } else {
                cell.contentEditable = 'true';
                cell.spellcheck = false;
            }
            row.appendChild(cell);
        }
        tableBody.appendChild(row);
    }

    // --- Фокус при клике ---
    tableBody.addEventListener('click', function(e) {
        if (e.target.tagName === 'TD' && e.target.cellIndex > 0) {
            e.target.focus();
            if (e.target.innerHTML === '' || e.target.innerHTML === '<br>') {
                e.target.innerHTML = '';
            }
        }
    });

    // --- Выделение диапазона ячеек ---
    let isMouseDown = false;
    let startCell = null;
    let endCell = null;

    function clearSelection() {
        document.querySelectorAll('.selected-cell').forEach(cell => cell.classList.remove('selected-cell'));
    }

    function getCellCoords(cell) {
        const row = cell.parentElement;
        const rowIndex = Array.from(tableBody.children).indexOf(row);
        const cellIndex = Array.from(row.children).indexOf(cell);
        return { rowIndex, cellIndex };
    }

    function selectRange(cell1, cell2) {
        clearSelection();
        const { rowIndex: r1, cellIndex: c1 } = getCellCoords(cell1);
        const { rowIndex: r2, cellIndex: c2 } = getCellCoords(cell2);
        const rowStart = Math.min(r1, r2);
        const rowEnd = Math.max(r1, r2);
        const colStart = Math.max(1, Math.min(c1, c2));
        const colEnd = Math.max(1, Math.max(c1, c2));
        for (let i = rowStart; i <= rowEnd; i++) {
            for (let j = colStart; j <= colEnd; j++) {
                tableBody.children[i].children[j].classList.add('selected-cell');
            }
        }
    }

    tableBody.addEventListener('mousedown', function(e) {
        if (e.target.tagName === 'TD' && e.target.cellIndex > 0) {
            isMouseDown = true;
            startCell = e.target;
            selectRange(startCell, startCell);
            e.preventDefault();
        }
    });
    tableBody.addEventListener('mouseover', function(e) {
        if (isMouseDown && e.target.tagName === 'TD' && e.target.cellIndex > 0) {
            endCell = e.target;
            selectRange(startCell, endCell);
        }
    });
    document.addEventListener('mouseup', function() {
        isMouseDown = false;
    });

    // --- Функция копирования выделенных ячеек ---
    function copySelectedCells() {
        const selectedCells = document.querySelectorAll('.selected-cell');
        if (selectedCells.length === 0) return;
        
        // Определяем диапазон выделения
        let minRow = totalRows;
        let maxRow = 0;
        let minCol = 6;
        let maxCol = 0;
        
        selectedCells.forEach(cell => {
            const { rowIndex, cellIndex } = getCellCoords(cell);
            minRow = Math.min(minRow, rowIndex);
            maxRow = Math.max(maxRow, rowIndex);
            minCol = Math.min(minCol, cellIndex);
            maxCol = Math.max(maxCol, cellIndex);
        });
        
        // Создаем текст для копирования в буфер обмена в табличном формате
        let copyText = '';
        for (let i = minRow; i <= maxRow; i++) {
            const row = tableBody.children[i];
            let rowText = '';
            let hasContent = false;
            
            for (let j = minCol; j <= maxCol; j++) {
                const cell = row.children[j];
                if (cell.classList.contains('selected-cell')) {
                    rowText += (cell.textContent || '');
                    hasContent = true;
                }
                // Добавляем табуляцию между столбцами
                if (j < maxCol) rowText += '\t';
            }
            
            // Добавляем строку только если в ней есть выделенные ячейки
            if (hasContent) {
                copyText += rowText;
                if (i < maxRow) copyText += '\n';
            }
        }
        
        // Копируем в буфер обмена
        try {
            navigator.clipboard.writeText(copyText)
                .then(() => {
                    // Временное визуальное подтверждение копирования
                    selectedCells.forEach(cell => {
                        const originalBg = cell.style.backgroundColor;
                        cell.style.backgroundColor = '#90ee90'; // светло-зеленый
                        setTimeout(() => {
                            cell.style.backgroundColor = originalBg;
                        }, 200);
                    });
                })
                .catch(err => {
                    throw err;
                });
        } catch (err) {
            console.error('Ошибка при копировании: ', err);
            
            // Запасной вариант копирования через временный элемент
            const textarea = document.createElement('textarea');
            textarea.value = copyText;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            
            // Визуальное подтверждение
            selectedCells.forEach(cell => {
                const originalBg = cell.style.backgroundColor;
                cell.style.backgroundColor = '#90ee90';
                setTimeout(() => {
                    cell.style.backgroundColor = originalBg;
                }, 200);
            });
        }
    }

    // Привязываем функцию копирования к кнопке
    const copySelectedBtn = document.getElementById('copySelectedBtn');
    if (copySelectedBtn) {
        copySelectedBtn.addEventListener('click', copySelectedCells);
    }

    // Привязываем функцию копирования к сочетанию клавиш Ctrl+C
    document.addEventListener('keydown', function(e) {
        if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
            copySelectedCells();
            e.preventDefault();
        }
    });

    // --- Вставка из Excel ---
    tableBody.addEventListener('paste', function(e) {
        const selected = document.querySelector('.selected-cell');
        if (!selected) return;
        const { rowIndex: startRow, cellIndex: startCol } = getCellCoords(selected);
        const text = (e.clipboardData || window.clipboardData).getData('text');
        const rows = text.split(/\r?\n/).filter(r => r);
        for (let i = 0; i < rows.length; i++) {
            const cells = rows[i].split('\t');
            for (let j = 0; j < cells.length; j++) {
                const r = startRow + i;
                const c = startCol + j;
                if (r < totalRows && c < 6 && c > 0) {
                    tableBody.children[r].children[c].textContent = cells[j];
                }
            }
        }
        // recalcAll(); // Больше не нужен автоматический пересчёт
        e.preventDefault();
    });
}); 