import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authConfig } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import Flight from '@/models/Flight';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authConfig);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status');
    const flightType = searchParams.get('flightType');

    const query: Record<string, unknown> = {};

    if (search) {
      query.$or = [
        { flightNumber: { $regex: search, $options: 'i' } },
        { origin: { $regex: search, $options: 'i' } },
        { destination: { $regex: search, $options: 'i' } },
      ];
    }

    if (status) {
      query.status = status;
    }

    if (flightType) {
      query.flightType = flightType;
    }

    const skip = (page - 1) * limit;

    const flights = await Flight.find(query)
      .sort({ scheduledDeparture: 1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Flight.countDocuments(query);

    console.log('Flights found:', flights.length, 'Total:', total);

    return NextResponse.json({
      flights,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching flights:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authConfig);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const body = await request.json();
    const { flightNumber, airline, origin, destination, scheduledDeparture, flightType } = body;

    if (!flightNumber || !airline || !origin || !destination || !scheduledDeparture || !flightType) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const flight = await Flight.create({
      flightNumber,
      airline,
      origin,
      destination,
      scheduledDeparture: new Date(scheduledDeparture),
      flightType,
    });

    return NextResponse.json(flight, { status: 201 });
  } catch (error) {
    console.error('Error creating flight:', error);
    if (error && typeof error === 'object' && 'code' in error && error.code === 11000) {
      return NextResponse.json({ error: 'Flight number already exists' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
