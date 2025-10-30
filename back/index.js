const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const port = process.env.PORT || 3001;

// Configuration de la base de données
const pool = new Pool({
    host: process.env.DB_HOST || 'postgres',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'db_user',
    password: process.env.DB_PASSWORD || 'db_password',
    database: process.env.DB_NAME || 'db_name',
});

// Middleware
app.use(cors());
app.use(express.json());

// Test de connexion à la base de données
pool.query('SELECT NOW()', (err, res) => {
    if (err) {
        console.error('Erreur de connexion à la base de données:', err);
    } else {
        console.log('Connexion à la base de données réussie:', res.rows[0]);
    }
});

// Routes API

// GET - Récupérer toutes les recettes
app.get('/api/recettes', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM recettes ORDER BY created_at DESC'
        );
        res.json(result.rows);
    } catch (err) {
        console.error('Erreur lors de la récupération des recettes:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET - Récupérer une recette par ID
app.get('/api/recettes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'SELECT * FROM recettes WHERE id = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Recette non trouvée' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error('Erreur lors de la récupération de la recette:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// POST - Créer une nouvelle recette
app.post('/api/recettes', async (req, res) => {
    try {
        const {
            titre,
            description,
            ingredients,
            instructions,
            temps_preparation,
            temps_cuisson,
            nombre_personnes,
            difficulte,
            categorie,
            image_url
        } = req.body;

        console.log('POST /api/recettes payload:', req.body);

        if (!titre || !ingredients || !instructions) {
            console.warn('Validation échouée: champs manquants', { titre, ingredients, instructions });
            return res.status(400).json({
                error: 'Le titre, les ingrédients et les instructions sont obligatoires'
            });
        }

        const result = await pool.query(
            `INSERT INTO recettes 
            (titre, description, ingredients, instructions, temps_preparation, 
             temps_cuisson, nombre_personnes, difficulte, categorie, image_url) 
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) 
            RETURNING *`,
            [titre, description, ingredients, instructions, temps_preparation,
             temps_cuisson, nombre_personnes, difficulte, categorie, image_url]
        );

        console.log('Insert result:', result.rows[0]);

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Erreur lors de la création de la recette:', err);
        // Si err.code existe (erreur PG), l'inclure dans la réponse pour faciliter le debug
        const pgError = err && err.code ? { code: err.code, detail: err.detail, message: err.message } : undefined;
        res.status(500).json({ error: 'Erreur serveur', pgError });
    }
});

// PUT - Mettre à jour une recette
app.put('/api/recettes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const {
            titre,
            description,
            ingredients,
            instructions,
            temps_preparation,
            temps_cuisson,
            nombre_personnes,
            difficulte,
            categorie,
            image_url
        } = req.body;

        const result = await pool.query(
            `UPDATE recettes 
            SET titre = $1, description = $2, ingredients = $3, instructions = $4,
                temps_preparation = $5, temps_cuisson = $6, nombre_personnes = $7,
                difficulte = $8, categorie = $9, image_url = $10, 
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $11 
            RETURNING *`,
            [titre, description, ingredients, instructions, temps_preparation,
             temps_cuisson, nombre_personnes, difficulte, categorie, image_url, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Recette non trouvée' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error('Erreur lors de la mise à jour de la recette:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// DELETE - Supprimer une recette
app.delete('/api/recettes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'DELETE FROM recettes WHERE id = $1 RETURNING *',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Recette non trouvée' });
        }

        res.json({ message: 'Recette supprimée avec succès' });
    } catch (err) {
        console.error('Erreur lors de la suppression de la recette:', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Route de test
app.get('/', (req, res) => {
    res.json({ message: 'API Recettes - Backend fonctionnel !' });
});

app.listen(port, () => {
    console.log(`API Backend démarrée sur le port ${port}`);
});
