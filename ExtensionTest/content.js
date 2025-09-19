chrome.runtime.onMessage.addListener(async (msg) => {

    console.log("Message reçu dans content script:", msg);

    if (msg?.type === "scrapeProfile") {
        try {
            // Profil
            const sectionProfile = document.querySelector("section.basic-profile-section");

            const fullname = sectionProfile?.querySelector("h1")?.innerText.trim() || "Non trouvé";
            const actual_post = sectionProfile?.querySelector('span[dir="ltr"]')?.innerText.trim() || "Non trouvé";

            let relations = document.querySelector("span.whitespace-nowrap")?.innerText || "0";
            relations = relations.replace("+ de", "").replace(/\s*relations/i, "").trim();

            let followers = document.querySelector(".body-xsmall.text-color-text-low-emphasis.-mt-1\\.5")?.innerText || "0";
            followers = followers.replace(/\s*abonnés/i, "").trim();

            console.log("Voici le nom de la personne :", fullname);
            console.log("Voici le poste de la personne :", actual_post);
            console.log("Voici les relations :", relations);
            console.log("Voici les abonnés :", followers);

            // Expériences
            const expProfile = document.querySelector("section.experience-container");
            const elementsE = expProfile?.getElementsByClassName("pb-1.5 flex-1 self-center") || [];

            const posts = [];
            for (let i = 0; i < elementsE.length; i++) {
                const exp = elementsE[i]?.children[0]?.innerText.trim() || "";
                const place = elementsE[i]?.children[1]?.innerText.trim() || "";
                if (exp) posts.push(`${exp}${place ? " (" + place + ")" : ""}`);
            }

            if (posts.length > 0) {
                console.log("Voici les postes :\n" + posts.join("\n"));
            }

            // Formations
            const trainProfile = document.querySelector("section.education-container");
            const elementsT = trainProfile?.getElementsByClassName("pb-1.5 flex-1 self-center") || [];

            const trainings = [];
            for (let i = 0; i < elementsT.length; i++) {
                const school = elementsT[i]?.children[0]?.innerText.trim() || "";
                const train = elementsT[i]?.children[1]?.innerText.trim() || "";
                if (school || train) trainings.push(`${train} (${school})`);
            }

            if (trainings.length > 0) {
                console.log("Voici les formations :\n" + trainings.join("\n"));
            }

            // Compétences
            const skills = document.getElementsByClassName("skill-item") || [];
            const skillsN = skills.length;

            if (skillsN > 0) {
                console.log("Voici le nombre de compétences :", skillsN);
            }

            const profileData = {
                fullname,
                actual_post,
                relations: parseInt(relations.replace(/\s/g, ""), 10) || 0,
                followers: parseInt(followers.replace(/\s/g, ""), 10) || 0,
                experiences: posts, 
                trainings: trainings,
                skills_number: skillsN,
            };

            console.log("📤 Données préparées pour Supabase :", profileData);


        } catch (err) {
            console.error("Erreur lors du scraping du profil :", err);
        }
    }
});
