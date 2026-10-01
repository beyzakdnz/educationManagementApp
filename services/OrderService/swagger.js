const swaggerAutogen = require("swagger-autogen")({ openapi: "3.0.0" });

const doc = {
  info: { title: "Order API" },
  servers: [{ url: "/" }],
  // authorize butonu için
  components: {
    securitySchemes: { bearerAuth: { type: "http", scheme: "bearer" } },
  },
  security: [{ bearerAuth: [] }],
};

// index.ts'ten başlayıp bağlı bütün route'ları tarar sonucu JSON dosyasına yazar
swaggerAutogen("./src/swagger-output.json", ["./src/index.ts"], doc);