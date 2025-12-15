// js/components/Paginator.js
export default class Paginator {
  constructor(containerId, onPageChange) {
    this.container = document.getElementById(containerId);
    this.onPageChange = onPageChange;
  }

  render(currentPage, totalItems, itemsPerPage) {
    this.container.innerHTML = '';
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    if (totalPages <= 1) return;

    // Кнопка Prev
    const prevBtn = this.createButton('Prev', currentPage > 1, () => this.onPageChange(currentPage - 1));
    this.container.appendChild(prevBtn);

    // Цифри сторінок
    for (let i = 1; i <= totalPages; i++) {
      const btn = this.createButton(i, true, () => this.onPageChange(i));
      if (i === currentPage) {
        btn.style.backgroundColor = '#2563eb';
        btn.style.color = 'white';
      }
      this.container.appendChild(btn);
    }

    // Кнопка Next
    const nextBtn = this.createButton('Next', currentPage < totalPages, () => this.onPageChange(currentPage + 1));
    this.container.appendChild(nextBtn);
  }

  createButton(text, isEnabled, onClick) {
    const btn = document.createElement('button');
    btn.textContent = text;
    btn.disabled = !isEnabled;
    btn.style.padding = '5px 10px';
    btn.style.cursor = isEnabled ? 'pointer' : 'not-allowed';
    btn.style.border = '1px solid #ccc';
    btn.style.borderRadius = '4px';
    
    if (isEnabled) {
      btn.addEventListener('click', onClick);
    }
    return btn;
  }
}