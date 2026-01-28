// --------------------- Utility ---------------------
const $ = (id) => document.getElementById(id);

// --------------------- DOM References ---------------------
const homeLogo = $("home-logo");
const searchInput = $("search-input");
const videosContainer = $("videos");
const categoriesContainer = $("categories");
const showMoreBtnContainer = $("show-more-container");
const showMoreBtn = $("show-more");
const loadingSpinner = $("loading-spinner");
const modal = $("customModal");
const modalContent = $("modal-content");
const sortBtn = $("sort-btn");

// --------------------- State ---------------------
let allVideos = [];
let currentPage = 1;
const limit = 8;

// --------------------- Helper Functions ---------------------
const getTimeString = (time) => {
  const seconds = Number(time);
  if (!seconds || seconds <= 0) return "";
  const hour = Math.floor(seconds / 3600);
  const minute = Math.floor((seconds % 3600) / 60);
  const second = seconds % 60;
  return `${hour}h ${minute}m ${second}s ago`;
};

const removeActiveClass = () => {
  document.querySelectorAll(".category-btn").forEach((btn) => {
    btn.classList.remove("btn-active", "bg-red-600", "text-white");
  });
};

const convertViewsToNumber = (views) => {
  if (!views) return 0;
  if (views.includes("K")) return parseFloat(views) * 1000;
  if (views.includes("M")) return parseFloat(views) * 1000000;
  return parseFloat(views);
};

const getDisplayViews = (views) => {
  return views || "0";
};

// --------------------- Fetch & Load ---------------------
const loadCategories = async () => {
  try {
    const res = await fetch(
      "https://openapi.programming-hero.com/api/phero-tube/categories"
    );
    const data = await res.json();
    displayCategories(data.categories);
  } catch (err) {
    console.error("Category load error:", err);
  }
};

const loadVideos = async (searchText = "") => {
  try {
    toggleLoader(true);
    const res = await fetch(
      `https://openapi.programming-hero.com/api/phero-tube/videos?title=${searchText}`
    );
    const data = await res.json();
    allVideos = data.videos || [];
    currentPage = 1;
    displayVideos();
  } catch (err) {
    console.error("Video load error:", err);
  } finally {
    toggleLoader(false);
  }
};

const loadCategoryVideos = async (id) => {
  try {
    toggleLoader(true);
    const res = await fetch(
      `https://openapi.programming-hero.com/api/phero-tube/category/${id}`
    );
    const data = await res.json();
    removeActiveClass();
    const activeBtn = $(`btn-${id}`);
    if (activeBtn)
      activeBtn.classList.add("btn-active", "bg-red-600", "text-white");
    allVideos = data.category || [];
    currentPage = 1;
    displayVideos();
  } catch (err) {
    console.error("Category video error:", err);
  } finally {
    toggleLoader(false);
  }
};

// --------------------- Display ---------------------
const displayCategories = (categories) => {
  categoriesContainer.innerHTML = "";
  categories.forEach((cat) => {
    const btn = document.createElement("button");
    btn.id = `btn-${cat.category_id}`;
    btn.className = "btn border border-red-500 category-btn";
    btn.textContent = cat.category;
    btn.onclick = () => loadCategoryVideos(cat.category_id);
    categoriesContainer.appendChild(btn);
  });
};

const displayVideos = () => {
  videosContainer.innerHTML = "";

  if (!allVideos.length) {
    videosContainer.innerHTML = `
      <div class="col-span-full flex flex-col items-center justify-center gap-5 py-20">
        <img src="assets/Icon.png" class="h-20 w-20" />
        <h2 class="text-center text-xl font-bold">
          No Content Here
        </h2>
      </div>
    `;
    showMoreBtnContainer.classList.add("hidden");
    return;
  }

  const end = currentPage * limit;
  const visibleVideos = allVideos.slice(0, end);

  visibleVideos.forEach((video) => {
    const author = video.authors?.[0] || {};
    const card = document.createElement("div");
    card.className = "card bg-white shadow overflow-hidden mt-4";

    card.innerHTML = `
      <figure class="h-[200px] relative">
        <img src="${video.thumbnail}" class="h-full w-full object-cover"/>

        <!-- Views LEFT -->
        ${
          video.others?.views
            ? `<span class="absolute left-2 bottom-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
                👁 ${getDisplayViews(video.others.views)}
              </span>`
            : ""
        }

        <!-- Time RIGHT -->
        ${
          video.others?.posted_date
            ? `<span class="absolute right-2 bottom-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
                ${getTimeString(video.others.posted_date)}
              </span>`
            : ""
        }
      </figure>

      <div class="p-4">
        <div class="flex gap-3 items-center">
          <img src="${author.profile_picture || ""}" class="w-10 h-10 rounded-full"/>
          <div>
            <h2 class="font-bold text-sm">${video.title}</h2>
            <p class="text-gray-500 text-xs flex items-center gap-1">
              ${author.profile_name || "Unknown"}
              ${
                author.verified
                  ? `<img class="w-4" src="https://img.icons8.com/?size=96&id=D9RtvkuOe31p&format=png"/>`
                  : ""
              }
            </p>
          </div>
        </div>
        <button onclick="showDetails('${video.video_id}')" class="mt-4 btn bg-red-600 text-white px-3 text-sm">
          Details
        </button>
      </div>
    `;

    videosContainer.appendChild(card);
  });

  end < allVideos.length
    ? showMoreBtnContainer.classList.remove("hidden")
    : showMoreBtnContainer.classList.add("hidden");
};

// --------------------- Show More ---------------------
const showMore = () => {
  currentPage++;
  displayVideos();
};

// --------------------- Loader ---------------------
const toggleLoader = (isLoading) => {
  loadingSpinner.classList.toggle("hidden", !isLoading);
  sortBtn.disabled = isLoading;
};

// --------------------- Details Modal ---------------------
const showDetails = async (id) => {
  try {
    const res = await fetch(
      `https://openapi.programming-hero.com/api/phero-tube/video/${id}`
    );
    const data = await res.json();
    const video = data.video;

    modalContent.innerHTML = `
      <img src="${video.thumbnail}" class="w-full rounded mb-4"/>
      <h3 class="font-bold text-xl">${video.title}</h3>
      <p class="text-gray-600">${video.description}</p>
    `;
    modal.showModal();
  } catch (err) {
    console.error("Details load error:", err);
    modalContent.innerHTML = `<p class="text-center text-red-500">Unable to fetch video details.</p>`;
    modal.showModal();
  }
};

// --------------------- Sort ---------------------
sortBtn.addEventListener("click", () => {
  allVideos.sort((a, b) => {
    return convertViewsToNumber(b?.others?.views) - convertViewsToNumber(a?.others?.views);
  });
  currentPage = 1;
  displayVideos();
});

// --------------------- Search ---------------------
let timer;
searchInput.addEventListener("keyup", () => {
  removeActiveClass();
  clearTimeout(timer);
  timer = setTimeout(() => loadVideos(searchInput.value), 400);
});

// --------------------- Initial Load ---------------------
loadCategories();
loadVideos();

// Show more click
showMoreBtn.addEventListener("click", showMore);

// Home logo click
homeLogo.addEventListener("click", () => {
  removeActiveClass();
  searchInput.value = "";
  loadVideos();
});
