(function () {
  const baseUrl = `/staff/assets/img`;
  const folderPath = `${window.location.origin}/medicTlms/staff/assets/img/background/`;
  // const folderPath = `${window.location.origin}/assets/img/background/`;
  console.log("Folder Path: ", folderPath);
  const concernCotainer = document.querySelector("[data-randomBg]");

  // Define the time intervals (in milliseconds)
  const intervalMap = {
    "1s": 1000, // 1 second
    "1m": 60000, // 1 minute
    "1h": 3600000, // 1 hour
    "1d": 86400000, // 1 day
    "1w": 604800000, // 1 week
    "1mn": 30.44 * 86400000, // 1 month (approx. 30.44 days)
    "1y": 365.25 * 86400000, // 1 year (approx. 365.25 days)
  };

  // Get the interval from the data attribute (e.g., "1h" = 1 hour)
  const interval =
    intervalMap[concernCotainer.getAttribute("data-randomBg")] || 60000; // Default to 1 minute

  // Function to fetch image list from the server
  const fetchImageList = async () => {
    try {
      const response = await fetch(`../../staff/utils/bacgroundImageFetch.php`);
      // const response = await fetch(`../../utils/bacgroundImageFetch.php`);
      return await response.json();
    } catch (error) {
      console.error("Error fetching image list:", error);
      return [];
    }
  };

  // Function to preload an image and return a promise
  const preloadImage = (imageSrc) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.src = imageSrc;
      img.onload = () => resolve(img);
      img.onerror = (error) => reject(error);
    });
  };

  // Function to set a random background
  const setRandomBackground = async () => {
    const imageFiles = await fetchImageList();
    if (imageFiles.length === 0) return;

    const randomImage =
      imageFiles[Math.floor(Math.random() * imageFiles.length)];
    const imageUrl = `${folderPath}${randomImage}`;

    try {
      // Preload the image before applying it
      await preloadImage(imageUrl);

      // Apply the random background with a smooth transition
      concernCotainer.style.transition =
        "background-image 1s ease-in-out, opacity 1s ease-in-out";
      concernCotainer.style.opacity = 0; // Start with opacity 0

      // Set the background image
      concernCotainer.style.backgroundImage = `linear-gradient(to right, transparent 40%, var(--bg-black) 100%), url(${imageUrl})`;
      concernCotainer.style.backgroundPosition = "center center";
      concernCotainer.style.backgroundRepeat = "no-repeat";
      concernCotainer.style.backgroundSize = "cover";

      // Once the image and opacity are set, fade in
      setTimeout(() => {
        concernCotainer.style.opacity = 1;
      }, 10); // Short delay for smooth opacity transition
    } catch (error) {
      console.error("Error preloading image:", error);
    }
  };

  // Set the background initially
  setRandomBackground();

  // Update the background periodically based on the interval
  setInterval(setRandomBackground, interval);
})();
