function openModal(
  clickElement,
  modalElement,
  shiftBodyClasses = null,
  position = null,
  modalId
) {
  clickElement.addEventListener("click", function () {
    handleModalOpen(modalElement, shiftBodyClasses, position);

    // ✅ Push to browser history
    history.pushState({ modalId }, "", `?modal=${modalId}`);
  });
}

function closeModal(clickElement, modalElement, shiftBodyClasses = null) {
  clickElement.addEventListener("click", function () {
    handleModalClose(modalElement, shiftBodyClasses);

    // ✅ Remove modal from URL (Go back in history)
    history.pushState(null, "", window.location.pathname);
  });
}

function handleModalOpen(modalElement, shiftBodyClasses, position = null) {
  let modalElementWidth = getWidth(modalElement);
  let modalElementHeight = getHeight(modalElement);
  let variableStyles;

  if (position === "sides_lf_T_rt") {
    variableStyles = `--modalWidth: ${modalElementWidth}px; --neg_modalWidth: -${modalElementWidth}px;`;
  } else if (position === "sides_rt_T_lf") {
    variableStyles = `--modalWidth: -${modalElementWidth}px; --neg_modalWidth: ${modalElementWidth}px;`;
  } else if (position === "upndown") {
    variableStyles = `--modalHeight: ${modalElementHeight}px; --neg_modalWidth: -${modalElementWidth}px;`;
  }

  modalElement.style.cssText += variableStyles;

  if (shiftBodyClasses) {
    shiftBodyClasses.forEach((className) => {
      document.querySelectorAll("." + className).forEach((body) => {
        body.style.cssText += variableStyles;
        body.classList.add("shift-body");
        body.classList.add("shift");
        document.documentElement.style.overflow = "hidden";
      });
    });
  }

  modalElement.classList.add("open");
}

function handleModalClose(modalElement, shiftBodyClasses) {
  if (shiftBodyClasses) {
    shiftBodyClasses.forEach((className) => {
      document.querySelectorAll("." + className).forEach((body) => {
        body.classList.remove("shift");
        body.classList.add("unshift");
      });
    });
  }

  modalElement.classList.add("close");
  setTimeout(function () {
    modalElement.classList.remove("open");
    modalElement.classList.remove("close");
    if (shiftBodyClasses) {
      shiftBodyClasses.forEach((className) => {
        document.querySelectorAll("." + className).forEach((body) => {
          body.classList.remove("unshift");

          body.classList.remove("shift-body");
          body.style.cssText = "";
          document.documentElement.style.overflow = "";
        });
      });
    }
  }, 800);
}

// Utility functions
function getWidth(modalElement) {
  modalElement.classList.add("open");
  let modalElementWidth = modalElement.offsetWidth;
  modalElement.classList.remove("open");
  return modalElementWidth;
}

function getHeight(modalElement) {
  modalElement.classList.add("open");
  let modalElementHeight = modalElement.offsetHeight;
  modalElement.classList.remove("open");
  return modalElementHeight;
}
