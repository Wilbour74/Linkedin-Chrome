// Configuration Supabase - REMPLACEZ PAR VOS PROPRES CLÉS
const SUPABASE_URL = "https://mcmihwccwiaswakgdfzm.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jbWlod2Njd2lhc3dha2dkZnptIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAzNzQwNTIsImV4cCI6MjA3NTk1MDA1Mn0.hDpqkILudWGRPl3EqCohlGBhB_hHup8qUf4HbRs5bug";

// Initialiser Supabase
let supabase;
if (SUPABASE_URL && SUPABASE_ANON_KEY) {
  supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

const btn = document.getElementById("scrap");
const statusDiv = document.getElementById("status");
const resultsDiv = document.getElementById("results");

// Écouter les messages du content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "profileData") {
        displayResults(message.data);
        saveToSupabase(message.data);
    } else if (message.type === "scrapingError") {
        showError(message.error);
    }
});

btn.addEventListener("click", async () => {
    try {
        showStatus("Extraction en cours...", "loading");
        
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (!tab?.id) {
            showError("Impossible d'accéder à l'onglet actuel");
            return;
        }

        // Vérifier si c'est une page LinkedIn
        if (!tab.url?.includes('linkedin.com')) {
            showError("Veuillez naviguer vers un profil LinkedIn");
            return;
        }

        await chrome.tabs.sendMessage(tab.id, { type: "scrapeProfile" });

    } catch (error) {
        console.error("Erreur:", error);
        showError("Erreur lors de l'extraction: " + error.message);
    }
});

function showStatus(message, type = "info") {
    statusDiv.innerHTML = `<div class="status ${type}">${message}</div>`;
    statusDiv.style.display = "block";
}

function showError(message) {
    showStatus(`❌ ${message}`, "error");
}

function showSuccess(message) {
    showStatus(`✅ ${message}`, "success");
}

function displayResults(data) {
    showSuccess("Profil extrait avec succès !");
    
    resultsDiv.innerHTML = `
        <div class="profile-data">
            <h3>📊 Données extraites</h3>
            
            <div class="data-section">
                <h4>👤 Informations personnelles</h4>
                <p><strong>Nom:</strong> ${data.fullname}</p>
                <p><strong>Poste:</strong> ${data.actual_post}</p>
                <p><strong>Relations:</strong> ${data.relations.toLocaleString()}</p>
                <p><strong>Abonnés:</strong> ${data.followers.toLocaleString()}</p>
            </div>

            <div class="data-section">
                <h4>💼 Expériences (${data.experiences.length})</h4>
                ${data.experiences.length > 0 ? 
                    '<ul>' + data.experiences.map(exp => `<li>${exp}</li>`).join('') + '</ul>' :
                    '<p>Aucune expérience trouvée</p>'
                }
            </div>

            <div class="data-section">
                <h4>🎓 Formations (${data.trainings.length})</h4>
                ${data.trainings.length > 0 ?
                    '<ul>' + data.trainings.map(training => `<li>${training}</li>`).join('') + '</ul>' :
                    '<p>Aucune formation trouvée</p>'
                }
            </div>

            <div class="data-section">
                <h4>🔧 Compétences</h4>
                <p><strong>Nombre:</strong> ${data.skills_number}</p>
            </div>

            <div class="data-section">
                <h4>📅 Métadonnées</h4>
                <p><strong>Extrait le:</strong> ${new Date(data.scraped_at).toLocaleString('fr-FR')}</p>
                <p><strong>URL:</strong> <a href="${data.profile_url}" target="_blank">Voir le profil</a></p>
            </div>
        </div>
    `;
    resultsDiv.style.display = "block";
}

async function saveToSupabase(data) {
    if (!supabase) {
        console.warn("Supabase non configuré. Ajoutez vos clés dans popup.js");
        showStatus("⚠️ Données extraites mais non sauvegardées (Supabase non configuré)", "warning");
        return;
    }

    try {
        showStatus("💾 Sauvegarde en cours...", "loading");

        // Utiliser upsert pour mettre à jour si le profil existe déjà
        const { data: savedData, error } = await supabase
            .from('linkedin_profiles')
            .upsert([{
                fullname: data.fullname,
                actual_post: data.actual_post,
                relations: data.relations,
                followers: data.followers,
                experiences: data.experiences,
                trainings: data.trainings,
                skills_number: data.skills_number,
                scraped_at: data.scraped_at,
                profile_url: data.profile_url
            }], {
                onConflict: 'profile_url'
            })
            .select();

        if (error) {
            throw error;
        }

        console.log("✅ Données sauvegardées dans Supabase:", savedData);
        showSuccess("Données sauvegardées avec succès dans Supabase !");

    } catch (error) {
        console.error("❌ Erreur Supabase:", error);
        showStatus(`⚠️ Données extraites mais erreur de sauvegarde: ${error.message}`, "warning");
    }
}