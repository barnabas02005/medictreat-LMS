export async function submitAuthForm(event, formId, endpoint) {
  event.preventDefault();

  const form = document.getElementById(formId);
  const formData = new FormData(form);

  // Handle profile picture upload (if present)
  const fileInput = document.getElementById("profilepicture");
  if (fileInput && fileInput.files.length > 0) {
    formData.append("profile_picture", fileInput.files[0]);
  }

  // Convert formData into an object for debugging or logging (optional)
  let requestData = {};
  formData.forEach((value, key) => {
    requestData[key] = value;
    // console.log(`${key}: ${value}`);
  });

  try {
    // Send the FormData with 'multipart/form-data' content type (automatically set by the browser)
    let response = await fetch(endpoint, {
      method: "POST",
      body: formData, // No need for 'Content-Type' header because FormData sets it automatically
    });

    let data = await response.json();
    if (data.success) {
      console.log(data.message);

      // Reset form after successful submission
      // document.getElementById(formId).reset();

      // Call success handler (if needed)
      if (typeof window.authSuccessHandler === "function") {
        window.authSuccessHandler(data);
      }
    } else {
        let finishBtn = document.getElementById("finishBtn");
        let orignalOnClickMsg = finishBtn.getAttribute('data-onclick-msg-original');
        finishBtn.textContent = orignalOnClickMsg;
      alert(data.message);
    }
  } catch (error) {
    console.error("Error: ", error);
  }
}
