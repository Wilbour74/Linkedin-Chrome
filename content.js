chrome.runtime.onMessage.addListener(async (msg, sender, sendResponse) => {
    console.log("Message reçu dans content script:", msg);

    if (msg?.type === "scrapeProfile") {
        try {
            // Vérifier qu'on est sur LinkedIn
            if (!window.location.href.includes('linkedin.com')) {
                throw new Error("Cette page n'est pas un profil LinkedIn");
            }

            // Profil - sélecteurs multiples pour plus de robustesse
            const fullnameSelectors = [
                "h1.text-heading-xlarge",
                "h1.break-words",
                "section.basic-profile-section h1",
                ".pv-text-details__left-panel h1"
            ];
            const fullname = getTextFromSelectors(fullnameSelectors) || "Non trouvé";

            const postSelectors = [
                ".text-body-medium.break-words",
                'span[dir="ltr"]',
                ".pv-text-details__left-panel .text-body-medium"
            ];
            const actual_post = getTextFromSelectors(postSelectors) || "Non trouvé";

            // Relations - sélecteurs multiples et plus robustes
            const relationSelectors = [
                "a[href*='/mynetwork/invite-connect/connections/'] span.t-black--light",
                "a[href*='/mynetwork/invite-connect/connections/'] span",
                ".pv-top-card-v2-ctas a[href*='connections'] span",
                "span.whitespace-nowrap",
                ".pv-text-details__left-panel .link-without-visited-state",
                "button[aria-label*='relation'] span",
                ".pv-top-card--list-bullet span.t-black--light"
            ];
            let relations = getRelationsCount() || getTextFromSelectors(relationSelectors) || "0";
            relations = relations.replace(/(\+ de|\+|plus de)/gi, "").replace(/\s*relations?/gi, "").trim();

            // Abonnés - sélecteurs multiples
            const followerSelectors = [
                ".body-xsmall.text-color-text-low-emphasis.-mt-1\\.5",
                ".pv-text-details__left-panel .t-14",
                "button[aria-label*='abonné'] span"
            ];
            let followers = getTextFromSelectors(followerSelectors) || "0";
            followers = followers.replace(/\s*abonnés?/gi, "").trim();

            // Expériences - sélecteurs multiples
            const experienceSelectors = [
                "#experience ~ div li",
                "section[data-section='experience'] li",
                ".experience-section__list-item"
            ];
            const posts = getExperiences(experienceSelectors);

            // Formations - sélecteurs multiples  
            const educationSelectors = [
                "#education ~ div li",
                "section[data-section='education'] li",
                ".education-section__list-item"
            ];
            const trainings = getEducation(educationSelectors);

            // Compétences - sélecteurs multiples
            const skillSelectors = [
                ".skill-item",
                "#skills ~ div span[aria-hidden='true']",
                ".pv-skill-category-entity__name"
            ];
            const skillsN = getSkillsCount(skillSelectors);

            const profileData = {
                fullname,
                actual_post,
                relations: parseNumber(relations),
                followers: parseNumber(followers),
                experiences: posts,
                trainings: trainings,
                skills_number: skillsN,
                scraped_at: new Date().toISOString(),
                profile_url: window.location.href
            };

            console.log("📤 Données extraites :", profileData);

            // Envoyer les données à la popup
            chrome.runtime.sendMessage({
                type: "profileData",
                data: profileData
            });

            sendResponse({ success: true, data: profileData });

        } catch (err) {
            console.error("Erreur lors du scraping du profil :", err);
            
            chrome.runtime.sendMessage({
                type: "scrapingError",
                error: err.message
            });

            sendResponse({ success: false, error: err.message });
        }
    }

    return true; // Garde la connection ouverte pour sendResponse asynchrone
});

// Fonction utilitaire pour tester plusieurs sélecteurs
function getTextFromSelectors(selectors) {
    for (const selector of selectors) {
        const element = document.querySelector(selector);
        if (element && element.innerText?.trim()) {
            return element.innerText.trim();
        }
    }
    return null;
}

// Fonction spécialisée pour récupérer le nombre de relations
function getRelationsCount() {
    // Essayer différentes méthodes pour trouver les relations
    const patterns = [
        // Lien direct vers les connexions
        () => {
            const connectLink = document.querySelector("a[href*='/mynetwork/invite-connect/connections/']");
            if (connectLink) {
                const text = connectLink.innerText || connectLink.textContent || "";
                const match = text.match(/(\d+[\s,.]?\d*)\s*relation/i);
                return match ? match[1] : null;
            }
            return null;
        },
        // Section top card
        () => {
            const topCard = document.querySelector(".pv-top-card");
            if (topCard) {
                const text = topCard.innerText || "";
                const match = text.match(/(\d+[\s,.]?\d*)\s*relation/i);
                return match ? match[1] : null;
            }
            return null;
        },
        // Recherche globale dans le texte de la page
        () => {
            const bodyText = document.body.innerText || "";
            const matches = bodyText.match(/(\d+[\s,.]?\d*)\s*relation/gi);
            if (matches && matches.length > 0) {
                const numbers = matches.map(match => {
                    const num = match.match(/(\d+[\s,.]?\d*)/)[1];
                    return parseNumber(num);
                }).filter(n => n > 0);
                return numbers.length > 0 ? Math.max(...numbers).toString() : null;
            }
            return null;
        }
    ];

    for (const pattern of patterns) {
        const result = pattern();
        if (result) return result;
    }
    return null;
}

// Fonction pour extraire les expériences avec fallbacks
function getExperiences(selectors) {
    const posts = [];
    
    // Essayer les sélecteurs modernes d'abord
    for (const selector of selectors) {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
            elements.forEach(element => {
                const titleEl = element.querySelector('[data-field="experience-position-title"], .mr1, .t-16, .t-bold');
                const companyEl = element.querySelector('[data-field="experience-company-name"], .pv-entity__secondary-title, .t-14');
                
                if (titleEl || companyEl) {
                    const title = titleEl?.innerText?.trim() || "";
                    const company = companyEl?.innerText?.trim() || "";
                    if (title) posts.push(`${title}${company ? " (" + company + ")" : ""}`);
                }
            });
            if (posts.length > 0) break;
        }
    }

    // Fallback avec l'ancien sélecteur
    if (posts.length === 0) {
        const expProfile = document.querySelector("section.experience-container");
        const elementsE = expProfile?.getElementsByClassName("pb-1.5 flex-1 self-center") || [];
        
        for (let i = 0; i < elementsE.length; i++) {
            const exp = elementsE[i]?.children[0]?.innerText.trim() || "";
            const place = elementsE[i]?.children[1]?.innerText.trim() || "";
            if (exp) posts.push(`${exp}${place ? " (" + place + ")" : ""}`);
        }
    }
    
    return posts;
}

// Fonction pour extraire les formations avec fallbacks
function getEducation(selectors) {
    const trainings = [];
    
    // Essayer les sélecteurs modernes d'abord
    for (const selector of selectors) {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
            elements.forEach(element => {
                const schoolEl = element.querySelector('[data-field="education-school-name"], .pv-entity__school-name, .t-16');
                const degreeEl = element.querySelector('[data-field="education-degree-name"], .pv-entity__degree-name, .t-14');
                
                if (schoolEl || degreeEl) {
                    const school = schoolEl?.innerText?.trim() || "";
                    const degree = degreeEl?.innerText?.trim() || "";
                    if (school || degree) trainings.push(`${degree} (${school})`);
                }
            });
            if (trainings.length > 0) break;
        }
    }

    // Fallback avec l'ancien sélecteur
    if (trainings.length === 0) {
        const trainProfile = document.querySelector("section.education-container");
        const elementsT = trainProfile?.getElementsByClassName("pb-1.5 flex-1 self-center") || [];
        
        for (let i = 0; i < elementsT.length; i++) {
            const school = elementsT[i]?.children[0]?.innerText.trim() || "";
            const train = elementsT[i]?.children[1]?.innerText.trim() || "";
            if (school || train) trainings.push(`${train} (${school})`);
        }
    }
    
    return trainings;
}

// Fonction pour compter les compétences avec fallbacks
function getSkillsCount(selectors) {
    for (const selector of selectors) {
        const skills = document.querySelectorAll(selector);
        if (skills.length > 0) {
            return skills.length;
        }
    }
    return 0;
}

// Fonction pour parser les nombres avec espaces/caractères spéciaux
function parseNumber(str) {
    if (!str) return 0;
    const cleaned = str.replace(/[\s.]/g, "").replace(",", "");
    const number = parseInt(cleaned, 10);
    return isNaN(number) ? 0 : number;
}
