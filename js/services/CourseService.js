// js/services/CourseService.js
import http from '../api/http.js';

export default class CourseService {
  /**
   * Отримує список курсів з підтримкою фільтрації, пошуку та пагінації
   * @param {Object} params - параметри запиту (page, limit, q, sort, etc.)
   */
  static async getAll(params = {}) {
    const queryParams = new URLSearchParams();

    // Пагінація json-server: _page, _limit
    if (params.page) queryParams.append('_page', params.page);
    if (params.limit) queryParams.append('_limit', params.limit);

    // Пошук: q
    if (params.search) queryParams.append('q', params.search);

    // Фільтрація: category
    if (params.category) queryParams.append('category', params.category);

    // Сортування: _sort, _order
    if (params.sort) {
      const [key, order] = params.sort.split('_'); // напр. rating_desc
      queryParams.append('_sort', key);
      queryParams.append('_order', order);
    }

    try {
      const response = await http.get(`/courses?${queryParams.toString()}`);
      // json-server повертає загальну кількість у заголовку X-Total-Count
      const totalCount = response.headers['x-total-count'];
      return {
        data: response.data,
        total: parseInt(totalCount, 10)
      };
    } catch (error) {
      console.error('Error fetching courses:', error);
      throw error;
    }
  }

  static async submitEnrollment(data) {
    return await http.post('/enrollments', data);
  }
}