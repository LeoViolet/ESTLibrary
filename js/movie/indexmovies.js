document.addEventListener('DOMContentLoaded', () =>{
    loadFromLocalStorage();
    addHero();
    addRecent();
})

function addHero(){
    const movie = Movie.movieList[Movie.movieList.length-1];
    const h1 = document.getElementById('hero-title');
    const info = document.getElementById('info');
    info.addEventListener('click', () => {
        window.location.href = `moviedetails.html?id=${movie.id}`;
    });
    h1.textContent = movie.title;
    const img = document.getElementById('hero-bg');
    img.style.backgroundImage = `url('${movie.imageUrl}')`;
}

function addRecent(){
    const recently = document.getElementById('recently');
    for (let i = Movie.movieList.length-1; i >= 0; i--) {
        const div = document.createElement('div');
        div.className = 'movie-card'
        recently.appendChild(div);
        const movie = Movie.movieList[i];
        const span = document.createElement('span');
        span.textContent = movie.title;
        div.appendChild(span);
        const img = document.createElement('img');
        img.src = movie.imageUrl;
        img.alt = 'Movie';
        div.appendChild(img);
        div.addEventListener('click', () => {
            window.location.href = `moviedetails.html?id=${movie.id}`;
        });
    }
}

function loadFromLocalStorage() {
    const savedMovies = localStorage.getItem('movieList');
    if (savedMovies) {
        const moviesData = JSON.parse(savedMovies);
        Movie.movieList = moviesData.map(data => {
            const movie = new Movie(data.title, data.desc, data.genre, data.year, data.score, data.imageUrl);
            movie.id = data.id;
            return movie;
        });
        if (Movie.movieList.length > 0) {
            const maxId = Math.max(...Movie.movieList.map(m => m.id));
            Movie.counter = maxId + 1;
        }
        console.log('Filmes carregados do localStorage');
    }
}