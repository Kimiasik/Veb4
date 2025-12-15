// js/pages/EnrollmentForm.js
import CourseService from '../services/CourseService.js';

export default class EnrollmentForm {
  constructor() {
    this.form = document.querySelector('form');
    this.inputs = this.form.querySelectorAll('input, select');
    this.STORAGE_KEY = 'enrollment_draft';
    
    this.init();
  }

  init() {
    this.loadFromStorage();
    this.bindEvents();
  }

  bindEvents() {
    // Збереження в LocalStorage при введенні
    this.inputs.forEach(input => {
      input.addEventListener('input', () => this.saveToStorage());
      input.addEventListener('blur', () => this.validateField(input));
    });

    // Submit
    this.form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (this.validateAll()) {
        await this.submitForm();
      }
    });
  }

  saveToStorage() {
    const data = {};
    this.inputs.forEach(input => {
      if (input.type === 'checkbox') {
        data[input.name] = input.checked;
      } else {
        data[input.name] = input.value;
      }
    });
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
  }

  loadFromStorage() {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved) {
      const data = JSON.parse(saved);
      this.inputs.forEach(input => {
        if (data[input.name] !== undefined) {
          if (input.type === 'checkbox') {
            input.checked = data[input.name];
          } else {
            input.value = data[input.name];
          }
        }
      });
    }
  }

  validateField(input) {
    let isValid = true;
    const errorMsg = input.nextElementSibling?.classList.contains('error-msg') 
      ? input.nextElementSibling 
      : document.createElement('span');
    
    errorMsg.className = 'error-msg';
    errorMsg.style.color = 'red';
    errorMsg.style.fontSize = '12px';
    
    // Скидання
    input.style.borderColor = '#e5e7eb';
    errorMsg.textContent = '';

    // Required
    if (input.hasAttribute('required') && !input.value.trim()) {
      isValid = false;
      errorMsg.textContent = 'Field is required';
    }

    // Min Length (ім'я)
    if (input.name === 'name' && input.value.length < 3) {
        isValid = false;
        errorMsg.textContent = 'Name must be at least 3 chars';
    }

    // Email pattern
    if (input.type === 'email' && input.value) {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(input.value)) {
        isValid = false;
        errorMsg.textContent = 'Invalid email format';
      }
    }

    if (!isValid) {
      input.style.borderColor = 'red';
      if (!input.nextElementSibling?.classList.contains('error-msg')) {
        input.parentNode.insertBefore(errorMsg, input.nextSibling); // Вставляємо після інпуту (або лейбла, залежно від верстки)
        // Для вашого HTML краще вставляти після інпуту
        input.after(errorMsg);
      }
    } else {
        if (input.nextElementSibling?.classList.contains('error-msg')) {
            input.nextElementSibling.remove();
        }
    }
    
    return isValid;
  }

  validateAll() {
    let isFormValid = true;
    this.inputs.forEach(input => {
      if (!this.validateField(input)) {
        isFormValid = false;
      }
    });
    return isFormValid;
  }

  async submitForm() {
    const btn = this.form.querySelector('button');
    const originalText = btn.textContent;
    btn.textContent = 'Submitting...';
    btn.disabled = true;

    try {
      const formData = new FormData(this.form);
      const data = Object.fromEntries(formData.entries());
      // Checkbox hack (якщо не чекнутий, formData його не бачить, але тут ми беремо те, що є)
      data.newsletter = this.form.querySelector('[name="newsletter"]').checked;

      await CourseService.submitEnrollment(data);
      
      alert('Enrollment successful!');
      localStorage.removeItem(this.STORAGE_KEY); // Очистити кеш
      this.form.reset();
      window.location.href = 'thank-you.html'; // Або редірект
    } catch (error) {
      alert('Error submitting form');
      console.error(error);
    } finally {
      btn.textContent = originalText;
      btn.disabled = false;
    }
  }
}