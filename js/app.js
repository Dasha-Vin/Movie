const API_KEY = "1f8ad924-2aea-4d05-ab18-bdc15da7e240";
const API_URL_POPULAR = "https://kinopoiskapiunofficial.tech/api/v2.2/films/collections?type=TOP_POPULAR_MOVIES&page=1";
const API_URL_SEARCH =
  "https://kinopoiskapiunofficial.tech/api/v2.1/films/search-by-keyword?keyword=";
const API_URL_MOVIE_DETAILS = "https://kinopoiskapiunofficial.tech/api/v2.2/films/";

getMovies(API_URL_POPULAR);

async function getMovies(url) {
    const resp = await fetch(url, {
        headers: {
            "Content-Type": "application/json",
            "X-API-KEY": API_KEY,
        },
    });

    const respData = await resp.json();
    showMovies(respData);
}

function getClassByRate(vote) {
    if (vote >= 7) {
        return "green";
    } else if (vote > 5) {
        return "orange";
    } else {
        return "red";
    }
}

function showMovies(data) {
    const moviesEl = document.querySelector(".movies");

    document.querySelector(".movies").innerHTML = ``;

    const moviesArray = data.items || data.films || [];

    const isSearchResult = !!data.films;

    moviesArray.forEach((movie) => {
        console.log(movie)
        let rating;
        if (isSearchResult) {
            // Для поиска: rating может быть строкой "7.8" или null
            rating = movie.rating ? parseFloat(movie.rating) : null;
        } else {
            // Для популярных: ratingKinopoisk обычно число
            rating = movie.ratingKinopoisk;
        }

        // Форматируем вывод рейтинга
        const ratingDisplay = (rating !== null && !isNaN(rating)) 
            ? rating.toFixed(1) 
            : "N/A";
        const movieEl = document.createElement("div");
        movieEl.classList.add("movie");
        movieEl.innerHTML = `
            <div class="movie_cover-inner">
                <img class="movie_cover" src="${movie.posterUrlPreview}" alt="${movie.nameRu}">
                <div class="movie_cover-darkened"></div>
            </div>
            <div class="movie_info">
                <div class="movie_title">${movie.nameRu}</div>
                <div class="movie_category">${movie.genres.map(
                    (genre) => `  ${genre.genre}`
                )}</div>
                <div class="movie_average movie_average-${getClassByRate(rating || 0)}">${ratingDisplay}</div>
            </div>`;

            movieEl.addEventListener("click", () => {
                const movieId = movie.kinopoiskId || movie.filmId;
                if (movieId) {
                    openModal(movieId);
                }
            });
        moviesEl.appendChild(movieEl);
    })
}

const form = document.querySelector("form");
const search = document.querySelector(".header_search");

form.addEventListener("submit", (e) => {
    e.preventDefault();

    const apiSearchUrl = `${API_URL_SEARCH}${search.value}`;
    if (search.value) {
        getMovies(apiSearchUrl);
        
        search.value = "";
    }
})

const modalEl = document.querySelector(".modal");

async function openModal(id) {
  const resp = await fetch(API_URL_MOVIE_DETAILS + id, {
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": API_KEY,
    },
  });
  const respData = await resp.json();
  
  modalEl.classList.add("modal--show");
  document.body.classList.add("stop-scrolling");

  modalEl.innerHTML = `
    <div class="modal__card">
      <img class="modal__movie-backdrop" src="${respData.posterUrl}" alt="">
      <h2>
        <span class="modal__movie-title">${respData.nameRu}</span>
        <span class="modal__movie-release-year"> - ${respData.year}</span>
      </h2>
      <ul class="modal__movie-info">
        <div class="loader"></div>
        <li class="modal__movie-genre">Жанр - ${respData.genres.map((el) => `<span>${el.genre}</span>`)}</li>
        ${respData.filmLength ? `<li class="modal__movie-runtime">Время - ${respData.filmLength} минут</li>` : ''}
        <li >Сайт: <a class="modal__movie-site" href="${respData.webUrl}">${respData.webUrl}</a></li>
        <li class="modal__movie-overview">Описание - ${respData.description}</li>
      </ul>
      <button type="button" class="modal__button-close">Закрыть</button>
    </div>
  `
  const btnClose = document.querySelector(".modal__button-close");
  btnClose.addEventListener("click", () => closeModal());
}

function closeModal() {
  modalEl.classList.remove("modal--show");
  document.body.classList.remove("stop-scrolling");
}

window.addEventListener("click", (e) => {
  if (e.target === modalEl) {
    closeModal();
  }
})

window.addEventListener("keydown", (e) => {
  if (e.keyCode === 27) {
    closeModal();
  }
})