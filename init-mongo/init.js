// MongoDB initialization script
// This script runs when the MongoDB container starts for the first time

// Switch to the flight-dashboard database
db = db.getSiblingDB("flight-dashboard");

// Create users collection and insert initial users
db.users.insertMany([
  {
    email: "admin@example.com",
    name: "Admin User",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    email: "operator@example.com",
    name: "Flight Operator",
    role: "operator",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
]);

// Create indexes
db.users.createIndex({ email: 1 }, { unique: true });
db.flights.createIndex({ flightNumber: 1 }, { unique: true });
db.flights.createIndex({ scheduledDeparture: 1 });
db.flights.createIndex({ status: 1 });
db.flights.createIndex({ flightType: 1 });

print("Database initialized with users collection and indexes");
