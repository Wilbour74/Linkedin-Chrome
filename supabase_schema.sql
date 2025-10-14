-- ========================================
-- SCHÉMA SUPABASE POUR LINKEDIN SCRAPER
-- ========================================
-- Importez ce fichier dans votre projet Supabase
-- via l'éditeur SQL ou l'interface d'administration

-- Table principale pour stocker les profils LinkedIn scrapés
CREATE TABLE linkedin_profiles (
    -- Identifiant unique
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Informations personnelles
    fullname TEXT NOT NULL,
    actual_post TEXT,
    profile_url TEXT UNIQUE NOT NULL,
    
    -- Métriques
    relations INTEGER DEFAULT 0,
    followers INTEGER DEFAULT 0,
    skills_number INTEGER DEFAULT 0,
    
    -- Données structurées (JSON)
    experiences JSONB DEFAULT '[]'::jsonb,
    trainings JSONB DEFAULT '[]'::jsonb,
    
    -- Métadonnées
    scraped_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Champs optionnels pour futures extensions
    company TEXT,
    location TEXT,
    industry TEXT,
    summary TEXT,
    
    -- Contraintes
    CONSTRAINT valid_relations CHECK (relations >= 0),
    CONSTRAINT valid_followers CHECK (followers >= 0),
    CONSTRAINT valid_skills CHECK (skills_number >= 0),
    CONSTRAINT valid_url CHECK (profile_url LIKE '%linkedin.com%')
);

-- Index pour optimiser les performances
CREATE INDEX idx_linkedin_profiles_scraped_at ON linkedin_profiles(scraped_at DESC);
CREATE INDEX idx_linkedin_profiles_fullname ON linkedin_profiles(fullname);
CREATE INDEX idx_linkedin_profiles_company ON linkedin_profiles(company);
CREATE INDEX idx_linkedin_profiles_updated_at ON linkedin_profiles(updated_at DESC);

-- Index pour recherche fulltext sur le nom
CREATE INDEX idx_linkedin_profiles_fullname_search ON linkedin_profiles USING gin(to_tsvector('french', fullname));

-- Trigger pour mettre à jour automatiquement updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_linkedin_profiles_updated_at 
    BEFORE UPDATE ON linkedin_profiles 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Table pour stocker l'historique des scraping (optionnel)
CREATE TABLE scraping_history (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    profile_id UUID REFERENCES linkedin_profiles(id) ON DELETE CASCADE,
    action TEXT NOT NULL, -- 'created', 'updated', 'viewed'
    old_data JSONB,
    new_data JSONB,
    scraped_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Index pour l'historique
    CONSTRAINT valid_action CHECK (action IN ('created', 'updated', 'viewed'))
);

CREATE INDEX idx_scraping_history_profile_id ON scraping_history(profile_id);
CREATE INDEX idx_scraping_history_scraped_at ON scraping_history(scraped_at DESC);

-- Vue pour les statistiques
CREATE VIEW linkedin_stats AS
SELECT 
    COUNT(*) as total_profiles,
    AVG(relations) as avg_relations,
    AVG(followers) as avg_followers,
    AVG(skills_number) as avg_skills,
    AVG(jsonb_array_length(experiences)) as avg_experiences,
    AVG(jsonb_array_length(trainings)) as avg_trainings,
    MAX(scraped_at) as last_scrape,
    MIN(scraped_at) as first_scrape
FROM linkedin_profiles;

-- Vue pour les profils les plus récents
CREATE VIEW recent_profiles AS
SELECT 
    id,
    fullname,
    actual_post,
    relations,
    followers,
    skills_number,
    jsonb_array_length(experiences) as experience_count,
    jsonb_array_length(trainings) as training_count,
    scraped_at
FROM linkedin_profiles
ORDER BY scraped_at DESC
LIMIT 50;

-- Politique de sécurité RLS (Row Level Security) - Optionnel
-- Décommentez si vous voulez activer la sécurité au niveau des lignes

-- ALTER TABLE linkedin_profiles ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE scraping_history ENABLE ROW LEVEL SECURITY;

-- Politique pour permettre toutes les opérations aux utilisateurs authentifiés
-- CREATE POLICY "Users can manage their own profiles" ON linkedin_profiles
--     FOR ALL USING (auth.uid() IS NOT NULL);

-- CREATE POLICY "Users can manage their own history" ON scraping_history
--     FOR ALL USING (auth.uid() IS NOT NULL);

-- ========================================
-- DONNÉES D'EXEMPLE (optionnel)
-- ========================================
-- Décommentez pour insérer des données de test

/*
INSERT INTO linkedin_profiles (
    fullname, 
    actual_post, 
    profile_url, 
    relations, 
    followers, 
    skills_number,
    experiences,
    trainings
) VALUES (
    'Jean Dupont',
    'Développeur Full Stack chez TechCorp',
    'https://www.linkedin.com/in/jean-dupont-123456/',
    500,
    1200,
    15,
    '[{"title": "Développeur Full Stack", "company": "TechCorp"}, {"title": "Développeur Junior", "company": "StartupXYZ"}]'::jsonb,
    '[{"degree": "Master Informatique", "school": "Université Paris"}, {"degree": "Licence Informatique", "school": "IUT Paris"}]'::jsonb
);
*/

-- ========================================
-- FONCTIONS UTILITAIRES
-- ========================================

-- Fonction pour nettoyer les anciens profils (plus de 6 mois)
CREATE OR REPLACE FUNCTION cleanup_old_profiles()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM linkedin_profiles 
    WHERE scraped_at < NOW() - INTERVAL '6 months';
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- Fonction pour obtenir les statistiques d'un profil
CREATE OR REPLACE FUNCTION get_profile_stats(profile_uuid UUID)
RETURNS JSON AS $$
SELECT json_build_object(
    'profile_id', id,
    'fullname', fullname,
    'total_connections', relations + followers,
    'experience_count', jsonb_array_length(experiences),
    'training_count', jsonb_array_length(trainings),
    'skills_count', skills_number,
    'profile_completeness', 
        CASE 
            WHEN fullname IS NOT NULL AND actual_post IS NOT NULL AND experiences != '[]'::jsonb 
            THEN 'Complete'
            ELSE 'Incomplete'
        END
) FROM linkedin_profiles WHERE id = profile_uuid;
$$ LANGUAGE sql;

-- ========================================
-- INSTRUCTIONS D'UTILISATION
-- ========================================

/*
POUR IMPORTER CE SCHÉMA DANS SUPABASE :

1. Connectez-vous à votre dashboard Supabase
2. Allez dans l'onglet "SQL Editor"
3. Créez une nouvelle requête
4. Copiez-collez tout le contenu de ce fichier
5. Exécutez la requête

POUR UTILISER AVEC L'EXTENSION :

1. La table 'linkedin_profiles' correspond exactement aux données envoyées par l'extension
2. Les champs 'experiences' et 'trainings' sont stockés en JSON pour flexibilité
3. Les index optimisent les performances pour les recherches fréquentes
4. La vue 'linkedin_stats' donne un aperçu global des données

REQUÊTES UTILES :

-- Voir les 10 derniers profils scrapés
SELECT * FROM recent_profiles LIMIT 10;

-- Statistiques globales
SELECT * FROM linkedin_stats;

-- Chercher un profil par nom
SELECT * FROM linkedin_profiles WHERE fullname ILIKE '%dupont%';

-- Profils avec le plus de relations
SELECT fullname, relations FROM linkedin_profiles ORDER BY relations DESC LIMIT 10;

-- Nettoyer les anciens profils
SELECT cleanup_old_profiles();
*/