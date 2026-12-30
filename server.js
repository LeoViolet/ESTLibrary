const express = require('express');
const path = require('path');
const bcrypt = require('bcryptjs');
const db = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/test', (req, res) => {
    res.json({ message: 'API funcionando!' });
});

app.post('/api/register', (req, res) => {
    const { username, email, password } = req.body;
    
    if (!username || !email || !password) {
        return res.status(400).json({ error: 'Preencha todos os campos!' });
    }
    
    bcrypt.hash(password, 10, (err, hashedPassword) => {
        if (err) {
            return res.status(500).json({ error: 'Erro ao criptografar' });
        }
        
        db.query(
            'INSERT INTO Account (username, email, password) VALUES (?, ?, ?)',
            [username, email, hashedPassword],
            (err, result) => {
                if (err) {
                    if (err.code === 'ER_DUP_ENTRY') {
                        return res.status(400).json({ error: 'Email ja existe!' });
                    }
                    return res.status(500).json({ error: 'Erro ao registrar' });
                }
                
                res.json({ success: true, accountId: result.insertId });
            }
        );
    });
});

app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    
    db.query('SELECT * FROM Account WHERE email = ?', [email], (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Erro no login' });
        }
        
        if (results.length === 0) {
            return res.status(401).json({ error: 'Email nao encontrado!' });
        }
        
        const account = results[0];
        bcrypt.compare(password, account.password, (err, isMatch) => {
            if (err) {
                return res.status(500).json({ error: 'Erro ao verificar' });
            }
            
            if (!isMatch) {
                return res.status(401).json({ error: 'Senha incorreta!' });
            }
            
            res.json({
                success: true,
                accountId: account.id,
                email: account.email,
                username: account.username
            });
        });
    });
});

app.get('/api/account', (req, res) => {
    const { email } = req.query;
    
    db.query('SELECT id, username, email FROM Account WHERE email = ?', [email], (err, results) => {
        if (err) return res.status(500).json({ error: 'Erro ao buscar conta' });
        if (results.length === 0) return res.status(404).json({ error: 'Conta nao encontrada' });
        res.json(results[0]);
    });
});

app.get('/api/account/:id', (req, res) => {
    const { id } = req.params;
    
    db.query('SELECT id, username, email FROM Account WHERE id = ?', [id], (err, results) => {
        if (err) return res.status(500).json({ error: 'Erro ao buscar conta' });
        if (results.length === 0) return res.status(404).json({ error: 'Conta nao encontrada' });
        res.json(results[0]);
    });
});

app.get('/api/profiles/:accountId', (req, res) => {
    const { accountId } = req.params;
    
    db.query('SELECT * FROM Profile WHERE account_id = ?', [accountId], (err, results) => {
        if (err) return res.status(500).json({ error: 'Erro ao buscar perfis' });
        res.json(results);
    });
});

app.get('/api/profile/:id', (req, res) => {
    const { id } = req.params;
    
    db.query('SELECT * FROM Profile WHERE id = ?', [id], (err, results) => {
        if (err) return res.status(500).json({ error: 'Erro ao buscar perfil' });
        if (results.length === 0) return res.status(404).json({ error: 'Perfil nao encontrado' });
        res.json(results[0]);
    });
});

app.post('/api/profiles', (req, res) => {
    const { accountId, name, imageUrl } = req.body;
    
    db.query('SELECT COUNT(*) as total FROM Profile WHERE account_id = ?', [accountId], (err, countResult) => {
        if (err) return res.status(500).json({ error: 'Erro ao verificar' });
        
        if (countResult[0].total >= 5) {
            return res.status(400).json({ error: 'Limite de 5 perfis!' });
        }
        
        db.query('SELECT * FROM Profile WHERE account_id = ? AND name = ?', [accountId, name], (err, existing) => {
            if (err) return res.status(500).json({ error: 'Erro ao verificar' });
            
            if (existing.length > 0) {
                return res.status(400).json({ error: 'Perfil ja existe!' });
            }
            
            db.query('INSERT INTO Profile (account_id, name, imageUrl) VALUES (?, ?, ?)',
                [accountId, name, imageUrl || 'default-avatar.png'],
                (err, result) => {
                    if (err) return res.status(500).json({ error: 'Erro ao criar perfil' });
                    res.json({ success: true, profileId: result.insertId });
                }
            );
        });
    });
});

app.put('/api/profiles/:id', (req, res) => {
    const { id } = req.params;
    const { name, imageUrl } = req.body;
    
    db.query(
        'UPDATE Profile SET name = ?, imageUrl = ? WHERE id = ?',
        [name, imageUrl, id],
        (err, result) => {
            if (err) return res.status(500).json({ error: 'Erro ao atualizar perfil' });
            res.json({ success: true });
        }
    );
});

app.delete('/api/profiles/:id', (req, res) => {
    const { id } = req.params;
    
    db.query('DELETE FROM Profile WHERE id = ?', [id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Erro ao deletar perfil' });
        res.json({ success: true });
    });
});

app.get('/api/favorites/:profileId', (req, res) => {
    const { profileId } = req.params;
    
    db.query(
        `SELECT m.* FROM Favorite f 
         JOIN Movie m ON f.movie_id = m.id 
         WHERE f.profile_id = ?`,
        [profileId],
        (err, results) => {
            if (err) return res.status(500).json({ error: 'Erro ao buscar favoritos' });
            res.json(results);
        }
    );
});

app.post('/api/favorites', (req, res) => {
    const { movieId, profileId } = req.body;
    
    db.query(
        'INSERT INTO Favorite (movie_id, profile_id) VALUES (?, ?)',
        [movieId, profileId],
        (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.json({ success: true });
                }
                return res.status(500).json({ error: 'Erro ao adicionar favorito' });
            }
            res.json({ success: true });
        }
    );
});

app.delete('/api/favorites', (req, res) => {
    const { movieId, profileId } = req.body;
    
    db.query(
        'DELETE FROM Favorite WHERE movie_id = ? AND profile_id = ?',
        [movieId, profileId],
        (err, result) => {
            if (err) return res.status(500).json({ error: 'Erro ao remover favorito' });
            res.json({ success: true });
        }
    );
});

app.get('/api/history/:profileId', (req, res) => {
    const { profileId } = req.params;
    
    db.query(
        `SELECT m.*, h.watched_at 
         FROM History h 
         JOIN Movie m ON h.movie_id = m.id 
         WHERE h.profile_id = ? 
         ORDER BY h.watched_at DESC`,
        [profileId],
        (err, results) => {
            if (err) return res.status(500).json({ error: 'Erro ao buscar historico' });
            res.json(results);
        }
    );
});

app.post('/api/history', (req, res) => {
    const { movieId, profileId } = req.body;
    
    db.query(
        'INSERT INTO History (movie_id, profile_id) VALUES (?, ?)',
        [movieId, profileId],
        (err, result) => {
            if (err) return res.status(500).json({ error: 'Erro ao adicionar historico' });
            res.json({ success: true });
        }
    );
});

app.delete('/api/history', (req, res) => {
    const { movieId, profileId } = req.body;
    
    db.query(
        'DELETE FROM History WHERE movie_id = ? AND profile_id = ?',
        [movieId, profileId],
        (err, result) => {
            if (err) return res.status(500).json({ error: 'Erro ao remover do historico' });
            res.json({ success: true });
        }
    );
});

app.get('/api/accounts', (req, res) => {
    db.query('SELECT id, username, email FROM Account', (err, results) => {
        if (err) return res.status(500).json({ error: 'Erro ao buscar contas' });
        res.json(results);
    });
});

app.get('/api/genres', (req, res) => {
    db.query('SELECT * FROM Genres ORDER BY name', (err, results) => {
        if (err) return res.status(500).json({ error: 'Erro ao buscar generos' });
        res.json(results);
    });
});

app.post('/api/genres', (req, res) => {
    const { name } = req.body;
    
    db.query('INSERT INTO Genres (name) VALUES (?)', [name], (err, result) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: 'Genero ja existe!' });
            }
            return res.status(500).json({ error: 'Erro ao adicionar genero' });
        }
        res.json({ success: true });
    });
});

app.delete('/api/genres/:name', (req, res) => {
    const { name } = req.params;
    
    db.query('SELECT COUNT(*) as count FROM movie_genre mg JOIN Genres g ON mg.genre_id = g.id WHERE g.name = ?', 
        [name], (err, results) => {
            if (err) return res.status(500).json({ error: 'Erro ao verificar' });
            
            if (results[0].count > 0) {
                return res.status(400).json({ error: 'Genero tem filmes associados!' });
            }
            
            db.query('DELETE FROM Genres WHERE name = ?', [name], (err, result) => {
                if (err) return res.status(500).json({ error: 'Erro ao deletar genero' });
                res.json({ success: true });
            });
        });
});

app.get('/api/movies', (req, res) => {
    const query = `
        SELECT m.*, GROUP_CONCAT(g.name) as genres
        FROM Movie m
        LEFT JOIN movie_genre mg ON m.id = mg.movie_id
        LEFT JOIN Genres g ON mg.genre_id = g.id
        GROUP BY m.id
        ORDER BY m.title
    `;
    
    db.query(query, (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Erro ao buscar filmes' });
        }
        res.json(results);
    });
});

app.get('/api/movies/:id', (req, res) => {
    const { id } = req.params;
    
    const query = `
        SELECT m.*, GROUP_CONCAT(g.name) as genres
        FROM Movie m
        LEFT JOIN movie_genre mg ON m.id = mg.movie_id
        LEFT JOIN Genres g ON mg.genre_id = g.id
        WHERE m.id = ?
        GROUP BY m.id
    `;
    
    db.query(query, [id], (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Erro ao buscar filme' });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'Filme nao encontrado' });
        }
        
        const movie = results[0];
        res.json({
            id: movie.id,
            title: movie.title,
            description: movie.description,
            year: movie.year,
            score: movie.score,
            imgUrl: movie.imgUrl,
            genre: movie.genres ? movie.genres.split(',') : []
        });
    });
});

app.post('/api/movies', (req, res) => {
    const { title, description, genre, year, score, imgUrl } = req.body;
    
    db.query(
        'INSERT INTO Movie (title, description, year, score, imgUrl) VALUES (?, ?, ?, ?, ?)',
        [title, description, year, score, imgUrl],
        (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ error: 'Filme ja existe!' });
                }
                return res.status(500).json({ error: 'Erro ao adicionar filme' });
            }
            
            const movieId = result.insertId;
            const genres = JSON.parse(genre);
            
            if (genres && genres.length > 0) {
                let processed = 0;
                genres.forEach(genreName => {
                    db.query('SELECT id FROM Genres WHERE name = ?', [genreName], (err, genreResult) => {
                        if (!err && genreResult && genreResult.length > 0) {
                            const genreId = genreResult[0].id;
                            db.query('INSERT INTO movie_genre (movie_id, genre_id) VALUES (?, ?)',
                                [movieId, genreId]);
                        }
                        processed++;
                        if (processed === genres.length) {
                            res.json({ success: true, movieId: movieId });
                        }
                    });
                });
            } else {
                res.json({ success: true, movieId: movieId });
            }
        }
    );
});

app.put('/api/movies/:id', (req, res) => {
    const { id } = req.params;
    const { title, description, genre, year, score, imgUrl } = req.body;
    
    db.query(
        'UPDATE Movie SET title = ?, description = ?, year = ?, score = ?, imgUrl = ? WHERE id = ?',
        [title, description, year, score, imgUrl, id],
        (err, result) => {
            if (err) return res.status(500).json({ error: 'Erro ao atualizar filme' });
            
            const genres = JSON.parse(genre);
            
            db.query('DELETE FROM movie_genre WHERE movie_id = ?', [id], (err) => {
                if (err) return res.status(500).json({ error: 'Erro ao atualizar generos' });
                
                if (!genres || genres.length === 0) {
                    return res.json({ success: true });
                }
                

                const promises = genres.map(genreName => {
                    return new Promise((resolve, reject) => {
                        db.query('SELECT id FROM Genres WHERE name = ?', [genreName], (err, genreResult) => {
                            if (err) return reject(err);
                            if (genreResult && genreResult.length > 0) {
                                db.query('INSERT INTO movie_genre (movie_id, genre_id) VALUES (?, ?)',
                                    [id, genreResult[0].id],
                                    (err) => {
                                        if (err) reject(err);
                                        else resolve();
                                    }
                                );
                            } else {
                                resolve(); 
                            }
                        });
                    });
                });
                
                Promise.all(promises)
                    .then(() => {
                        res.json({ success: true });
                    })
                    .catch((err) => {
                        res.status(500).json({ error: 'Erro ao inserir generos' });
                    });
            });
        }
    );
});

app.delete('/api/movies/:id', (req, res) => {
    const { id } = req.params;
    
    db.query('DELETE FROM Movie WHERE id = ?', [id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Erro ao deletar filme' });
        res.json({ success: true });
    });
});

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`ESTflix rodando em http://localhost:${PORT}`);
});