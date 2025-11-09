import mongoose, { Schema, Document } from 'mongoose';

export interface IFlight extends Document {
  flightNumber: string;
  airline: string;
  origin: string;
  destination: string;
  scheduledDeparture: Date;
  actualDeparture?: Date;
  status: 'Scheduled' | 'Delayed' | 'Cancelled' | 'In-flight' | 'Landed';
  flightType: 'Commercial' | 'Military' | 'Private';
  createdAt: Date;
  updatedAt: Date;
}

const FlightSchema: Schema = new Schema({
  flightNumber: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  airline: {
    type: String,
    required: true,
  },
  origin: {
    type: String,
    required: true,
    index: true,
  },
  destination: {
    type: String,
    required: true,
    index: true,
  },
  scheduledDeparture: {
    type: Date,
    required: true,
  },
  actualDeparture: {
    type: Date,
  },
  status: {
    type: String,
    enum: ['Scheduled', 'Delayed', 'Cancelled', 'In-flight', 'Landed'],
    default: 'Scheduled',
    required: true,
  },
  flightType: {
    type: String,
    enum: ['Commercial', 'Military', 'Private'],
    required: true,
  },
}, {
  timestamps: true,
});

// Compound index for efficient filtering
FlightSchema.index({ status: 1, flightType: 1 });
FlightSchema.index({ scheduledDeparture: 1 });

export default mongoose.models.Flight || mongoose.model<IFlight>('Flight', FlightSchema);
