// Ensure MyApp namespace exists
window.MyApp = window.MyApp || {};

window.MyApp.submitForm = async function (
  eventOrFormId,
  endpoint,
  formData = null
) {
  let form;

  if (typeof eventOrFormId === "string") {
    form = document.getElementById(eventOrFormId);
  } else {
    eventOrFormId.preventDefault();
    form = eventOrFormId.target;
  }

  if (!formData) {
    formData = new FormData(form);
  }

  try {
    let response = await fetch(endpoint, {
      method: "POST",
      body: formData,
    });

    let data = await response.json();
    if (data.success) {
      console.log(data.message);
      if (typeof window.authSuccessHandler === "function") {
        window.authSuccessHandler(data);
      }
    } else {
      alert(data.message);
    }
  } catch (error) {
    console.error("Error: ", error);
  }
};

// ✅ Expose `submitForm` globally
window.submitForm = window.MyApp.submitForm;
