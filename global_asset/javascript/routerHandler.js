document.addEventListener("DOMContentLoaded", function () {
  const availableClicks = document.querySelectorAll("[page-link]");
  availableClicks.forEach((link) => {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      const pageLink = this.getAttribute("page-link");
      window.location.href = pageLink;
    });
  });
});
