// Keep bookmarks from the former homepage useful after the three-universe launch.
const studioSections = new Set(['hero', 'services', 'portfolio', 'about', 'pricing', 'process', 'testimonials', 'faq', 'contact']);
function routeStudioBookmark() {
  if (location.pathname === '/' && studioSections.has(location.hash.slice(1))) {
    const routes = {services:'/services', portfolio:'/realisations', contact:'/contact'};
    location.replace(routes[location.hash.slice(1)] || '/web' + location.hash);
  }
}
routeStudioBookmark();
window.addEventListener('hashchange', routeStudioBookmark);
document.querySelectorAll('[data-cookie-settings]').forEach(button => {
  button.addEventListener('click', () => window.RosevalAnalytics?.preferences());
});
const serviceSelector = document.querySelector('#contact-form select');
if (serviceSelector) {
  const requested = new URLSearchParams(location.search).get('besoin');
  if (Array.from(serviceSelector.options).some(option => option.value === requested)) {
    serviceSelector.value = requested;
  }
}
