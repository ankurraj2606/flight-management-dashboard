// Force use of local MongoDB for seeding
process.env.MONGODB_URI = 'mongodb://localhost:27017/flight-dashboard';

import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Flight from '@/models/Flight';

const airlines = ['American Airlines', 'Delta Air Lines', 'United Airlines', 'Southwest Airlines', 'JetBlue Airways'];
const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose'];

function generateFlightNumber(): string {
  const airlineCode = ['AA', 'DL', 'UA', 'WN', 'B6'][Math.floor(Math.random() * 5)];
  const number = Math.floor(Math.random() * 9000) + 1000;
  return `${airlineCode}${number}`;
}

function generateRandomDate(): Date {
  const now = new Date();
  const daysAhead = Math.floor(Math.random() * 7); // Next 7 days
  const hours = Math.floor(Math.random() * 24);
  const minutes = Math.floor(Math.random() * 60);
  const date = new Date(now);
  date.setDate(date.getDate() + daysAhead);
  date.setHours(hours, minutes, 0, 0);
  return date;
}

async function seedUsers() {
  console.log('Seeding users...');

  const users = [
    {
      email: 'admin@example.com',
      name: 'Admin User',
      role: 'admin' as const,
    },
    {
      email: 'operator@example.com',
      name: 'Flight Operator',
      role: 'operator' as const,
    },
  ];

  for (const userData of users) {
    const existingUser = await User.findOne({ email: userData.email });
    if (!existingUser) {
      await User.create(userData);
      console.log(`Created user: ${userData.email}`);
    } else {
      console.log(`User already exists: ${userData.email}`);
    }
  }
}

async function seedFlights() {
  console.log('Seeding flights...');

  // Clear existing flights
  await Flight.deleteMany({});
  console.log('Cleared existing flights');

  const flights = [];
  const usedFlightNumbers = new Set<string>();

  for (let i = 0; i < 200; i++) {
    // Generate unique flight number
    let flightNumber;
    do {
      flightNumber = generateFlightNumber();
    } while (usedFlightNumbers.has(flightNumber));

    usedFlightNumbers.add(flightNumber);

    const origin = cities[Math.floor(Math.random() * cities.length)];
    let destination = cities[Math.floor(Math.random() * cities.length)];
    while (destination === origin) {
      destination = cities[Math.floor(Math.random() * cities.length)];
    }

    const flightType = ['Commercial', 'Military', 'Private'][Math.floor(Math.random() * 3)] as 'Commercial' | 'Military' | 'Private';
    const status = ['Scheduled', 'Delayed', 'Cancelled', 'In-flight', 'Landed'][Math.floor(Math.random() * 5)] as 'Scheduled' | 'Delayed' | 'Cancelled' | 'In-flight' | 'Landed';

    flights.push({
      flightNumber,
      airline: airlines[Math.floor(Math.random() * airlines.length)],
      origin,
      destination,
      scheduledDeparture: generateRandomDate(),
      status,
      flightType,
    });
  }

  await Flight.insertMany(flights);
  console.log(`Created ${flights.length} flights`);
}

async function main() {
  try {
    await dbConnect();
    console.log('Connected to database');

    await seedUsers();
    await seedFlights();

    console.log('Seeding completed successfully');
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    process.exit(0);
  }
}

main();
