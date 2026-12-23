const Genres = [
    "Ação",
    "Aventura",
    "Comédia",
    "Drama",
    "Terror",
    "Ficção Científica",
    "Romance",
    "Animação",
    "Documentário"
];

function populateGenres() {
    const select = document.getElementById('genre');
    if (select) {
        Genres.forEach(genre => {
            const option = document.createElement('option');
            option.value = genre;
            option.textContent = genre;
            select.appendChild(option);
        });
    }
}