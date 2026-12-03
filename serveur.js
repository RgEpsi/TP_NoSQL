const path = require("path");
const { MongoClient } = require("mongodb");
const client = new MongoClient("mongodb://localhost:27017");

const db = client.db("noel_solidaire");
const lettres = db.collection("lettres");
const dons = db.collection("dons");


async function demarrer() {
    await client.connect();
    console.log("MongoDB connecté");

    app.listen(3000, () => {
        console.log("Serveur : http://localhost:3000");
    });
}

const express = require("express");
const { getEnabledCategories } = require("trace_events");
const app = express();

app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));


app.get("/api/test", (req, res) => {
    res.json({ message: "Serveur disponible" });
});

app.get(["/api/lettres/nombre", "/api/lettres/nombres"], async (req, res) => {
    const totalLettres = await lettres.countDocuments();
    res.json({ totalLettres });
});

app.get("/api/tableau-de-bord", async (req, res) => {
    const resultats = await lettres.aggregate([
        { $unwind: "$souhaits" },
        { $count: "totalSouhaits" }
    ]).toArray();

    const totalSouhaits = resultats[0]?.totalSouhaits ?? 0;

    const totaux = await dons.aggregate([
        {
            $group: {
                _id: null,
                quantiteCollectee: { $sum: "$quantite" }
            }
        }
    ]).toArray();

    const quantiteCollectee = totaux[0]?.quantiteCollectee ?? 0;
    res.json({ totalSouhaits, quantiteCollectee });
});

app.get("/api/besoin/produits", async (req, res) => {
    const classement_produits = await lettres.aggregate([
        { $unwind: "$souhaits" },
        { $group: { _id: "$souhaits.produit", total: { $sum: 1 } } },
        { $sort: { total: -1, _id: 1 } },
        { $limit: 10 },
        { $project: { _id: 0, produit: "$_id", total: 1 } }
    ]).toArray();

    res.json(classement_produits);
});
app.get("/api/besoin/categories", async (req, res) => {
    const classement_categories = await lettres.aggregate([
        { $unwind: "$souhaits" },
        { $group: { _id: "$souhaits.categorie", total: { $sum: 1 } } },
        { $sort: { total: -1, _id: 1 } },
        { $project: { _id: 0, categorie: "$_id", total: 1 } }
    ]).toArray();
    res.json(classement_categories);
});

app.get("/api/dons", async (req, res) => {
    const resultats = await dons.aggregate([
        { $group: { _id: null, totalDons: { $sum: "$montant" } } }
    ]).toArray();

    const totalDons = resultats[0]?.totalDons ?? 0;
    res.json({ totalDons });
});

app.post("/api/dons", async (req, res) => {
    const { donneur, produit, categorie, quantite } = req.body || {};

    if (typeof donneur !== "string" || typeof produit !== "string" ||
        typeof categorie !== "string") {
        return res.status(400).json({ erreur: "Les champs texte sont obligatoires." });
    }

    const don = {
        donneur: donneur.trim(),
        produit: produit.trim(),
        categorie: categorie.trim(),
        quantite,
        dateReception: new Date()
    };

    if (!don.donneur || !don.produit || !don.categorie) {
        return res.status(400).json({ erreur: "Remplis le donneur, le produit et la catégorie." });
    }

    // La validation MongoDB attend un entier BSON de type int (32 bits).
    if (!Number.isInteger(quantite) || quantite < 1 || quantite > 10000) {
        return res.status(400).json({ erreur: "La quantité doit être un entier entre 1 et 10 000." });
    }

    try {
        const resultat = await dons.insertOne(don);
        res.status(201).json({ ...don, _id: resultat.insertedId });
    } catch (erreur) {
        if (erreur.code === 121) {
            return res.status(400).json({ erreur: "Le don ne respecte pas la validation MongoDB." });
        }
        console.error(erreur);
        res.status(500).json({ erreur: "Impossible d'enregistrer le don." });
    }
});

demarrer().catch(console.error)

