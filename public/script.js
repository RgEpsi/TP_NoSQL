async function chargerTableauDeBord() {
    // Demander les données à notre route Express
    const reponse = await fetch("/api/tableau-de-bord");
    // Convertir la réponse JSON en objet JavaScript
    const donnees = await reponse.json();
    // Afficher dans la page le nombre de souhaits retourné par MongoDB
    document.getElementById("total-souhaits").textContent =
        donnees.totalSouhaits;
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
    const categories = await reponse.json();
    const liste = document.getElementById("classement-categories");
    liste.textContent = "";

    for (const categorie of categories) {
        const ligne = document.createElement("li");
        ligne.textContent = categorie.categorie + " : " + categorie.total + " souhaits";
        liste.appendChild(ligne);
    }
}

chargerProduits();
chargerCategories();
