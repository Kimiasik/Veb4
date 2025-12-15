import CoursesListView from './pages/CoursesListView.js';
import EnrollmentForm from './pages/EnrollmentForm.js';

document.addEventListener('DOMContentLoaded', () => {
  const path = window.location.pathname;

  // Визначаємо, яка сторінка відкрита і запускаємо відповідну логіку
  if (path.includes('courses.html')) {
    new CoursesListView();
  } else if (path.includes('enrollment.html')) {
    new EnrollmentForm();
  }
});