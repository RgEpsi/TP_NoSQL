async function chargerTableauDeBord() {
    // Demander les données à notre route Express
    const reponse = await fetch("/api/tableau-de-bord");
    // Convertir la réponse JSON en objet JavaScript
    const donnees = await reponse.json();
    // Afficher dans la page le nombre de souhaits retourné par MongoDB
    document.getElementById("total-souhaits").textContent =
        donnees.totalSouhaits;
    document.getElementById("quantite-collectee").textContent =
        donnees.quantiteCollectee;
}
chargerTableauDeBord(); // Charger les données à l'ouverture de la page

async function chargerProduits() {
    const reponse = await fetch("/api/besoin/produits");
    const produits = await reponse.json();
    const liste = document.getElementById("classement-produits");
    liste.textContent = "";

    for (const produit of produits) {
        const ligne = document.createElement("li");
        ligne.textContent = produit.produit + " : " + produit.total + " souhaits";
        liste.appendChild(ligne);
    }
}

async function chargerCategories() {
    const reponse = await fetch("/api/besoin/categories");
    if (!reponse.ok) {
        throw new Error("Impossible de charger les catégories.");
    }
    const categories = await reponse.json();
    const liste = document.getElementById("classement-categories");
    const selection = document.getElementById("categorie");
    const categorieChoisie = selection.value;
    liste.textContent = "";
    selection.options.length = 1;

    for (const categorie of categories) {
        const ligne = document.createElement("li");
        ligne.textContent = categorie.categorie + " : " + categorie.total + " souhaits";
        liste.appendChild(ligne);

        const option = document.createElement("option");
        option.value = categorie.categorie;
        option.textContent = categorie.categorie;
        selection.appendChild(option);
    }
    selection.value = categorieChoisie;
}

chargerProduits();
chargerCategories().then(() => {
    document.getElementById("enregistrer-don").disabled = false;
}).catch(() => {
    document.getElementById("message-don").textContent = "Impossible de charger les catégories. Actualise la page pour réessayer.";
});


async function enregistrerDon(evenement) {
    evenement.preventDefault();
    const formulaire = document.getElementById("formulaire-don");
    const bouton = document.getElementById("enregistrer-don");
    const message = document.getElementById("message-don");
    const don = {
        donneur: document.getElementById("donneur").value.trim(),
        produit: document.getElementById("produit").value.trim(),
        categorie: document.getElementById("categorie").value,
        quantite: Number(document.getElementById("quantite").value)
    };

    bouton.disabled = true;
    message.textContent = "Enregistrement en cours…";

    try {
        const reponse = await fetch("/api/dons", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(don)
        });
        const resultat = await reponse.json();

        if (!reponse.ok) {
            message.textContent = resultat.erreur;
            return;
        }

        formulaire.reset();
        message.textContent = "Don enregistré avec succès.";

        // Actualiser les données de la page après l'enregistrement.
        try {
            await chargerTableauDeBord();
            await chargerProduits();
            await chargerCategories();
        } catch (erreur) {
            message.textContent = "Le don est enregistré, mais l'actualisation a échoué.";
        }
    } catch (erreur) {
        message.textContent = "Impossible de communiquer avec le serveur.";
    } finally {
        bouton.disabled = false;
    }
}

document.getElementById("formulaire-don").addEventListener("submit", enregistrerDon);
