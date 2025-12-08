import swaggerJsdoc from "swagger-jsdoc";

const isProduction = process.env.NODE_ENV;

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Notes API",
      version: "1.0.0",
      description:
        "A simple Notes API with JWT authentication and per-user note management",
    },
    servers: isProduction
      ? [
          {
            url: "https://notes-app-cx49.onrender.com",
            description: "Production server",
          },
        ]
      : [{ url: "http://localhost:8000", description: "Development server" }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "JWT access token",
        },
      },
      schemas: {
        User: {
          type: "object",
          properties: {
            id: { type: "string", example: "507f1f77bcf86cd799439011" },
            name: { type: "string", example: "John Doe" },
            email: { type: "string", example: "user@example.com" },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        Note: {
          type: "object",
          properties: {
            id: { type: "string", example: "507f1f77bcf86cd799439012" },
            content: { type: "string", example: "Buy milk" },
            userId: { type: "string", example: "507f1f77bcf86cd799439011" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        Error: {
          type: "object",
          properties: {
            error: { type: "string", example: "Bad request" },
          },
        },
      },
    },
  },
  apis: ["./src/routes/*.js"],
};

export const swaggerSpec = swaggerJsdoc(options);
