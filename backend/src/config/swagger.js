const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Fire Extinguisher ne : Mukundwa Aurore',
      version: '1.0.0',
      description: 'RESTful Microservices-Based Fire Extinguisher Management System for TZW LTD',
      contact: {
        name: 'TZW LTD',
        email: 'support@tzwltd.com',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development server',
      },
    ],
    tags: [
      { name: 'Authentication', description: 'Register, login, OTP, password reset' },
      { name: 'Users', description: 'Profile and admin user management' },
      { name: 'Fire Extinguishers', description: 'Asset registry (Admin creates/updates)' },
      { name: 'Inspections', description: 'Scheduling and field completion' },
      { name: 'Maintenance', description: 'Maintenance logs' },
      { name: 'Reports', description: 'Dashboards and exports' },
      { name: 'Notifications', description: 'In-app notifications' },
      { name: 'Orders', description: 'Catalog and orders' },
      { name: 'Cart', description: 'Shopping cart (USER)' },
      { name: 'Activity Logs', description: 'Audit trail (Admin)' },
      { name: 'System', description: 'Health and status' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/app.js', './src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
