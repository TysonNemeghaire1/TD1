-- Suppression de la table si elle existe déjà
DROP TABLE IF EXISTS recettes;

-- Création du type ENUM pour la difficulté
DO
$$
BEGIN
CREATE TYPE difficulte_type AS ENUM ('facile', 'moyen', 'difficile');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Création de la table recettes
CREATE TABLE recettes
(
    id                SERIAL PRIMARY KEY,
    titre             VARCHAR(255) NOT NULL,
    description       TEXT,
    ingredients       TEXT         NOT NULL,
    instructions      TEXT         NOT NULL,
    temps_preparation INTEGER,
    temps_cuisson     INTEGER,
    nombre_personnes  INTEGER,
    difficulte        difficulte_type DEFAULT 'moyen',
    categorie         VARCHAR(100),
    image_url         VARCHAR(500),
    created_at        TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP       DEFAULT CURRENT_TIMESTAMP
);

-- Fonction pour mettre à jour automatiquement updated_at
CREATE
OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at
= CURRENT_TIMESTAMP;
RETURN NEW;
END;
$$
language 'plpgsql';

-- Trigger pour updated_at
DROP TRIGGER IF EXISTS update_recettes_updated_at ON recettes;
CREATE TRIGGER update_recettes_updated_at
    BEFORE UPDATE
    ON recettes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Insertion de données de test
INSERT INTO recettes (titre, description, ingredients, instructions, temps_preparation, temps_cuisson, nombre_personnes,
                      difficulte, categorie, image_url)
VALUES ('Tarte aux pommes', 'Une délicieuse tarte aux pommes traditionnelle française',
        '6 pommes, 1 pâte feuilletée, 50g de sucre, 30g de beurre, 1 sachet de sucre vanillé, cannelle',
        '1. Préchauffer le four à 180°C\n2. Éplucher et couper les pommes en fines lamelles\n3. Étaler la pâte dans un moule\n4. Disposer les pommes en rosace\n5. Saupoudrer de sucre et de cannelle\n6. Ajouter quelques noisettes de beurre\n7. Cuire 35-40 minutes',
        20, 40, 6, 'facile', 'Dessert', 'https://images.unsplash.com/photo-1535920527002-b35e96722eb9'),

       ('Ratatouille provençale', 'Le grand classique de la cuisine méditerranéenne',
        '2 aubergines, 2 courgettes, 2 poivrons rouges, 1 poivron jaune, 4 tomates, 2 oignons, 4 gousses d''ail, huile d''olive, herbes de Provence, sel, poivre',
        '1. Couper tous les légumes en dés\n2. Faire revenir les oignons dans l''huile d''olive\n3. Ajouter l''ail émincé\n4. Ajouter les aubergines et faire cuire 10 minutes\n5. Incorporer les courgettes et les poivrons\n6. Ajouter les tomates et les herbes\n7. Laisser mijoter 30-40 minutes à feu doux\n8. Assaisonner',
        25, 45, 4, 'moyen', 'Plat principal', 'https://images.unsplash.com/photo-1572453800999-e8d2d1589b7c'),

       ('Crème brûlée', 'Un dessert français raffiné et crémeux',
        '500ml de crème liquide, 6 jaunes d''œufs, 100g de sucre + sucre pour caraméliser, 1 gousse de vanille',
        '1. Faire chauffer la crème avec la gousse de vanille fendue\n2. Battre les jaunes avec le sucre jusqu''à blanchiment\n3. Verser la crème chaude sur les œufs en remuant\n4. Filtrer et verser dans des ramequins\n5. Cuire au bain-marie à 150°C pendant 30-35 minutes\n6. Laisser refroidir puis réfrigérer 2h minimum\n7. Saupoudrer de sucre et caraméliser au chalumeau',
        15, 35, 6, 'moyen', 'Dessert', 'https://images.unsplash.com/photo-1470124182917-cc6e71b22ecc'),

       ('Salade César', 'La célèbre salade américaine aux accents italiens',
        '1 cœur de laitue romaine, 200g de poulet grillé, 50g de parmesan, croûtons, anchois',
        'Pour la sauce: 1 jaune d''œuf, 1 gousse d''ail, 2 filets d''anchois, jus de citron, huile d''olive, parmesan râpé\n1. Préparer la sauce en mixant tous les ingrédients\n2. Laver et couper la salade\n3. Couper le poulet en lamelles\n4. Mélanger la salade avec la sauce\n5. Ajouter le poulet, les copeaux de parmesan et les croûtons',
        20, 0, 2, 'facile', 'Entrée', 'https://images.unsplash.com/photo-1546793665-c74683f339c1'),

       ('Bœuf bourguignon', 'Un plat mijoté emblématique de la Bourgogne',
        '1kg de bœuf à braiser, 200g de lardons, 300g de carottes, 250g de champignons, 2 oignons, 3 gousses d''ail, 75cl de vin rouge, bouquet garni, farine, beurre, huile',
        '1. Couper la viande en gros cubes et la fariner\n2. Faire dorer la viande dans un mélange beurre/huile\n3. Faire revenir les lardons et les oignons\n4. Ajouter la viande, le vin, le bouquet garni et l''ail\n5. Laisser mijoter 2h30 à feu doux\n6. Ajouter les carottes et champignons 30 minutes avant la fin\n7. Servir bien chaud avec des pommes de terre',
        30, 150, 6, 'difficile', 'Plat principal', 'https://images.unsplash.com/photo-1600891964092-4316c288032e'),

       ('Pancakes américains', 'Des pancakes moelleux pour un petit-déjeuner gourmand',
        '250g de farine, 2 œufs, 300ml de lait, 2 c.à.s de sucre, 1 sachet de levure chimique, 1 pincée de sel, beurre',
        '1. Mélanger la farine, le sucre, la levure et le sel\n2. Dans un autre bol, battre les œufs avec le lait\n3. Incorporer le mélange liquide aux ingrédients secs\n4. Laisser reposer 10 minutes\n5. Faire chauffer une poêle avec un peu de beurre\n6. Verser une louche de pâte et cuire 2 minutes de chaque côté\n7. Servir avec du sirop d''érable',
        10, 15, 4, 'facile', 'Petit-déjeuner', 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445'),

       ('Curry de légumes', 'Un curry végétarien savoureux et épicé',
        '1 chou-fleur, 2 carottes, 1 patate douce, 200g de pois chiches, 1 oignon, 2 gousses d''ail, gingembre frais, 400ml de lait de coco, 2 c.à.s de pâte de curry, cumin, coriandre, huile',
        '1. Couper tous les légumes en morceaux\n2. Faire revenir l''oignon, l''ail et le gingembre\n3. Ajouter la pâte de curry et les épices\n4. Incorporer les légumes et faire revenir 5 minutes\n5. Ajouter les pois chiches et le lait de coco\n6. Laisser mijoter 25-30 minutes\n7. Servir avec du riz basmati',
        20, 30, 4, 'moyen', 'Plat principal', 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd'),

       ('Tiramisu', 'Le dessert italien incontournable au café',
        '500g de mascarpone, 4 œufs, 100g de sucre, 300g de biscuits à la cuillère, café fort refroidi, cacao en poudre, marsala (optionnel)',
        '1. Séparer les blancs des jaunes d''œufs\n2. Battre les jaunes avec le sucre jusqu''à blanchiment\n3. Incorporer le mascarpone\n4. Monter les blancs en neige et les incorporer délicatement\n5. Tremper rapidement les biscuits dans le café\n6. Alterner couches de biscuits et de crème\n7. Réfrigérer 4h minimum\n8. Saupoudrer de cacao avant de servir',
        30, 0, 8, 'moyen', 'Dessert', 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9'),

       ('Soupe à l''oignon gratinée', 'La soupe parisienne par excellence',
        '1kg d''oignons, 1,5L de bouillon de bœuf, 100g de gruyère râpé, pain, beurre, farine, vin blanc sec, thym, laurier',
        '1. Émincer finement les oignons\n2. Les faire caraméliser doucement dans le beurre (30 min)\n3. Saupoudrer de farine et mélanger\n4. Déglacer au vin blanc\n5. Ajouter le bouillon et les herbes\n6. Laisser mijoter 30 minutes\n7. Verser dans des bols, ajouter du pain grillé et le fromage\n8. Gratiner au four 10 minutes',
        20, 70, 4, 'facile', 'Entrée', 'https://images.unsplash.com/photo-1547592166-23ac45744acd'),

       ('Quiche Lorraine', 'La tarte salée alsacienne traditionnelle',
        '1 pâte brisée, 200g de lardons, 200ml de crème fraîche, 3 œufs, 100g de gruyère râpé, noix de muscade, sel, poivre',
        '1. Préchauffer le four à 180°C\n2. Faire revenir les lardons sans matière grasse\n3. Étaler la pâte dans un moule\n4. Répartir les lardons sur la pâte\n5. Battre les œufs avec la crème, ajouter le fromage\n6. Assaisonner avec muscade, sel et poivre\n7. Verser sur les lardons\n8. Cuire 35-40 minutes',
        15, 40, 6, 'facile', 'Plat principal', 'https://images.unsplash.com/photo-1476124369491-b6096a4ce0df');

