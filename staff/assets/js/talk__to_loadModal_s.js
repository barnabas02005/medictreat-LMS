document.addEventListener("DOMContentLoaded", function () {
  // Attach event listeners dynamically
  modalConfig.forEach(
    ({ menuOpen, menuClose, modal, shiftBodyClasses, position, modalId }) => {
      openModal(menuOpen, modal, shiftBodyClasses, position, modalId);
      closeModal(menuClose, modal, shiftBodyClasses);
    }
  );

  // ✅ Handle browser back/forward button clicks
  window.addEventListener("popstate", function (event) {
    const params = new URLSearchParams(window.location.search);
    const modalId = params.get("modal");

    if (modalId) {
      console.log("Here");
      // Open modal if it exists
      const modalConfigItem = modalConfig.find((item) => {
        return item.modal.id === modalId;
      });
      if (modalConfigItem) {
        handleModalOpen(
          modalConfigItem.modal,
          modalConfigItem.shiftBodyClasses,
          modalConfigItem.position
        );
      }
    } else {
      // If no modalId, close all modals properly
      modalConfig.forEach((item) => {
        handleModalClose(item.modal, item.shiftBodyClasses);
      });
    }
  });
});
