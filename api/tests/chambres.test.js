import request from "supertest";
import app from "../src/app.js";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const chambresCreees = [];
let chambreId;
const numeroChambre = `test-${Date.now()}`;
const donneesChambre = {
  numero: numeroChambre,
  categorie: "simple",
  capacite: 2,
  prixNuit: 100,
  description: "test",
};

afterAll(async () => {
  if (chambresCreees.length > 0) {
    await prisma.chambres.deleteMany({
      where: { id: { in: chambresCreees } },
    });
  }
  await prisma.$disconnect();
});

describe("GET /chambres", () => {
  it("/chambres -> code: 200; json: chambres", async () => {
    const res = await request(app).get("/chambres");
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it("/chambres?prixMax=100 -> code: 200; json: chambre", async () => {
    const res = await request(app).get("/chambres?prixMax=100");
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.every((chambre) => chambre.prixNuit <= 100)).toBe(true);
  });

  it("/chambres?hotel=a -> code: 400; json: valeurs invalides", async () => {
    const res = await request(app).get("/chambres?hotel=a");
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty("erreur");
  });
});

describe("GET /chambres/:id", () => {
  it("/chambres/1-> code: 200; json: chambre", async () => {
    const res = await request(app).get("/chambres/1");
    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(1);
  });

  it("/chambres/999 -> code: 404; json: chambre non trouvée", async () => {
    const res = await request(app).get("/chambres/999");
    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty("erreur");
  });
});

describe("POST /chambres", () => {
  it("POST /chambres sans token -> code: 401; json: non autorisé", async () => {
    const res = await request(app)
      .post("/chambres")
      .send(donneesChambre);
    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty("erreur");
  });

  it("POST /chambres token voyageur -> code: 403; json: accès refusé", async () => {
    const token = (
      await request(app).post("/auth/login").send({ email: "a.morel@mail.example", mdp: "Voyage-2026!" })
    ).body.token;
    const res = await request(app)
      .post("/chambres")
      .send(donneesChambre)
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(403);
    expect(res.body).toHaveProperty("erreur");
  });

  it("/chambres token hotelier -> code: 201; json: chambre créée", async () => {
    const token = (
      await request(app).post("/auth/login").send({ email: "ravel@amor.example", mdp: "Amor-2026!" })
    ).body.token;
    const creation = await request(app)
      .post("/chambres")
      .send(donneesChambre)
      .set("Authorization", `Bearer ${token}`);
    if (creation.body.id) chambresCreees.push(creation.body.id);
    expect(creation.statusCode).toBe(201);
    expect(creation.body).toHaveProperty("id");
    chambreId = creation.body.id;
  });

  it("/chambres numéro déjà créé -> code: 409; json: erreur", async () => {
    const token = (
      await request(app).post("/auth/login").send({ email: "ravel@amor.example", mdp: "Amor-2026!" })
    ).body.token;
    const res = await request(app)
      .post("/chambres")
      .send(donneesChambre)
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(409);
    expect(res.body).toHaveProperty("erreur");
  });

  it("/chambres données invalides -> code: 400; json: valeurs invalides", async () => {
    const token = (
      await request(app).post("/auth/login").send({ email: "ravel@amor.example", mdp: "Amor-2026!" })
    ).body.token;
    const res = await request(app)
      .post("/chambres")
      .send({ ...donneesChambre, categorie: "inconnue" })
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty("erreur");
  });

  it("POST /chambres rejects query parameters without a JSON body", async () => {
    const token = (
      await request(app).post("/auth/login").send({ email: "ravel@amor.example", mdp: "Amor-2026!" })
    ).body.token;
    const res = await request(app)
      .post("/chambres")
      .query(donneesChambre)
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty("erreur");
  });
});

describe("PATCH /chambres/:id", () => {
  it("/chambres/id token hotelier -> code: 200; json: chambre modifiée", async () => {
    const token = (
      await request(app).post("/auth/login").send({ email: "ravel@amor.example", mdp: "Amor-2026!" })
    ).body.token;
    const res = await request(app)
      .patch(`/chambres/${chambreId}`)
      .send({ prixNuit: 150 })
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(chambreId);
    expect(res.body.prixNuit).toBe(150);
  });

  it("PATCH /chambres/13 chambre d'un autre hôtel -> code: 403; json: accès refusé", async () => {
    const token = (
      await request(app).post("/auth/login").send({ email: "ravel@amor.example", mdp: "Amor-2026!" })
    ).body.token;
    const res = await request(app)
      .patch("/chambres/13")
      .send({ prixNuit: 150 })
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(403);
  });

  it("PATCH /chambres/a token hôtelier -> code: 400; json: valeur invalide", async () => {
    const token = (
      await request(app).post("/auth/login").send({ email: "ravel@amor.example", mdp: "Amor-2026!" })
    ).body.token;
    const res = await request(app)
      .patch("/chambres/a")
      .send({ prixNuit: 150 })
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(400);
  });

  it("PATCH /chambres/a sans token -> code: 401; json: il faut être connecté", async () => {
    const res = await request(app).patch("/chambres/a");
    expect(res.statusCode).toBe(401);
  });
});

describe("DELETE /chambres/:id", () => {
  it("/chambres/id token voyageur -> code: 403; json: acces refusé", async () => {
    const token = (
      await request(app).post("/auth/login").send({ email: "a.morel@mail.example", mdp: "Voyage-2026!" })
    ).body.token;
    const res = await request(app)
      .delete("/chambres/1")
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(403);
  });

  it("/chambres/id token hotelier, chambre d'un autre hotelier -> code: 403; json: acces refusé", async () => {
    const token = (
      await request(app).post("/auth/login").send({ email: "ravel@amor.example", mdp: "Amor-2026!" })
    ).body.token;
    const res = await request(app)
      .delete(`/chambres/13`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(403);
  });

  it("/chambres/id sans token -> code: 401; json: il faut etre connecté", async () => {
    const res = await request(app).delete("/chambres/1");
    expect(res.statusCode).toBe(401);
  });

  it("/chambres/id token hotelier -> code: 204; chambre supprimée", async () => {
    const token = (
      await request(app).post("/auth/login").send({ email: "ravel@amor.example", mdp: "Amor-2026!" })
    ).body.token;
    const res = await request(app)
      .delete(`/chambres/${chambreId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(204);

    const lecture = await request(app)
      .get(`/chambres/${chambreId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(lecture.statusCode).toBe(404);
  });
});
