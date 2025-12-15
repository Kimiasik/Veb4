// js/pages/CoursesListView.js
import CourseService from '../services/CourseService.js';
import Paginator from '../components/Paginator.js';

export default class CoursesListView {
  constructor() {
    this.tableBody = document.querySelector('tbody');
    this.searchInput = document.getElementById('search-input');
    this.categoryFilter = document.getElementById('category-filter');
    this.sortSelect = document.getElementById('sort-select');
    
    // Стан
    this.state = {
      page: 1,
      limit: 3, // Кількість на сторінку
      search: '',
      category: '',
      sort: ''
    };

    this.paginator = new Paginator('pagination-controls', (newPage) => {
      this.state.page = newPage;
      this.fetchData();
      this.updateUrl();
    });

    this.init();
  }

  init() {
    this.loadParamsFromUrl();
    this.bindEvents();
    this.fetchData();
  }

  bindEvents() {
    // Debounce для пошуку
    let timeout;
    this.searchInput.addEventListener('input', (e) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        this.state.search = e.target.value;
        this.state.page = 1; // Скидаємо на першу сторінку при пошуку
        this.fetchData();
        this.updateUrl();
      }, 500);
    });

    this.categoryFilter.addEventListener('change', (e) => {
      this.state.category = e.target.value;
      this.state.page = 1;
      this.fetchData();
      this.updateUrl();
    });

    this.sortSelect.addEventListener('change', (e) => {
      this.state.sort = e.target.value;
      this.fetchData();
      this.updateUrl();
    });
  }

  loadParamsFromUrl() {
    const params = new URLSearchParams(window.location.search);
    if (params.has('page')) this.state.page = parseInt(params.get('page'));
    if (params.has('q')) {
      this.state.search = params.get('q');
      this.searchInput.value = this.state.search;
    }
    if (params.has('category')) {
      this.state.category = params.get('category');
      this.categoryFilter.value = this.state.category;
    }
    if (params.has('sort')) {
      this.state.sort = params.get('sort');
      this.sortSelect.value = this.state.sort;
    }
  }

  updateUrl() {
    const url = new URL(window.location);
    url.searchParams.set('page', this.state.page);
    if (this.state.search) url.searchParams.set('q', this.state.search);
    else url.searchParams.delete('q');

    if (this.state.category) url.searchParams.set('category', this.state.category);
    else url.searchParams.delete('category');

    if (this.state.sort) url.searchParams.set('sort', this.state.sort);
    else url.searchParams.delete('sort');

    window.history.pushState({}, '', url);
  }

  async fetchData() {
    try {
      this.tableBody.innerHTML = '<tr><td colspan="4" style="text-align:center;">Loading...</td></tr>';
      
      const { data, total } = await CourseService.getAll({
        page: this.state.page,
        limit: this.state.limit,
        search: this.state.search,
        category: this.state.category,
        sort: this.state.sort
      });

      this.renderTable(data);
      this.paginator.render(this.state.page, total, this.state.limit);
    } catch (error) {
      this.tableBody.innerHTML = '<tr><td colspan="4" style="color:red; text-align:center;">Error loading data</td></tr>';
    }
  }

  renderTable(courses) {
    this.tableBody.innerHTML = '';
    if (courses.length === 0) {
      this.tableBody.innerHTML = '<tr><td colspan="4" style="text-align:center;">No courses found</td></tr>';
      return;
    }

    courses.forEach(course => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td><a href="course-details.html?id=${course.id}">${course.title}</a></td>
        <td>${course.instructor}</td>
        <td>${course.category}</td>
        <td>${course.rating} ★</td>
      `;
      this.tableBody.appendChild(row);
    });
  }
}