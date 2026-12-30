document.addEventListener('DOMContentLoaded', async () => {
    await Movie.loadAllMovies();
    addHero();
    addRecent();
});

function addHero() {
    if (Movie.movieList.length === 0) return;
    
    const movie = Movie.movieList[Movie.movieList.length - 1];
    const h1 = document.getElementById('hero-title');
    const info = document.getElementById('info');
    
    if (info) {
        info.addEventListener('click', () => {
            window.location.href = `moviedetails.html?id=${movie.id}`;
        });
    }
    
    if (h1) h1.textContent = movie.title;
    
    const img = document.getElementById('hero-bg');
    if (img) img.style.backgroundImage = `url('${movie.imageUrl}')`;
}

function addRecent() {
    const recently = document.getElementById('recently');
    if (!recently) return;
    
    recently.innerHTML = '';
    
    const recentMovies = [...Movie.movieList].reverse();
    
    recentMovies.forEach(movie => {
        const div = document.createElement('div');
        div.className = 'movie-card';
        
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
        
        recently.appendChild(div);
    });
}