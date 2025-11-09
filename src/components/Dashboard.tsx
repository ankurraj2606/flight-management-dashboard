'use client';

import { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Search, Plus, LogOut, Plane } from 'lucide-react';

interface Flight {
  _id: string;
  flightNumber: string;
  airline: string;
  origin: string;
  destination: string;
  scheduledDeparture: string;
  actualDeparture?: string;
  status: 'Scheduled' | 'Delayed' | 'Cancelled' | 'In-flight' | 'Landed';
  flightType: 'Commercial' | 'Military' | 'Private';
  createdAt: string;
  updatedAt: string;
}

interface FlightsResponse {
  flights: Flight[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

const statusColors = {
  Scheduled: 'bg-blue-100 text-blue-800',
  Delayed: 'bg-yellow-100 text-yellow-800',
  Cancelled: 'bg-red-100 text-red-800',
  'In-flight': 'bg-green-100 text-green-800',
  Landed: 'bg-gray-100 text-gray-800',
};

export default function Dashboard() {
  const { data: session } = useSession();
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newFlight, setNewFlight] = useState<{
    flightNumber: string;
    airline: string;
    origin: string;
    destination: string;
    scheduledDeparture: string;
    flightType: 'Commercial' | 'Military' | 'Private';
  }>({
    flightNumber: '',
    airline: '',
    origin: '',
    destination: '',
    scheduledDeparture: '',
    flightType: 'Commercial',
  });

  const fetchFlights = async () => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '50',
        ...(search && { search }),
        ...(statusFilter && { status: statusFilter }),
        ...(typeFilter && { flightType: typeFilter }),
      });

      const response = await fetch(`/api/flights?${params}`);
      if (response.ok) {
        const data: FlightsResponse = await response.json();
        setFlights(data.flights);
        setTotalPages(data.pagination.pages);
      }
    } catch (error) {
      console.error('Error fetching flights:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlights();
  }, [page, search, statusFilter, typeFilter]);

  const handleStatusUpdate = async (flightId: string, newStatus: string) => {
    console.log('Updating flight', flightId, 'to status', newStatus);

    try {
      const response = await fetch(`/api/flights/${flightId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        console.log('Status update successful');
        fetchFlights(); // Refresh the list
      } else {
        const errorData = await response.json();
        console.error('Failed to update flight status:', response.status, errorData);
      }
    } catch (error) {
      console.error('Error updating flight status:', error);
    }
  };

  const handleCreateFlight = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/flights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newFlight),
      });

      if (response.ok) {
        setShowCreateDialog(false);
        setNewFlight({
          flightNumber: '',
          airline: '',
          origin: '',
          destination: '',
          scheduledDeparture: '',
          flightType: 'Commercial',
        });
        fetchFlights();
      }
    } catch (error) {
      console.error('Error creating flight:', error);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-2">
              <Plane className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Flight Management Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Welcome, {session?.user?.name}</span>
              <Button variant="outline" onClick={() => signOut()}>
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search flights..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value === "all" ? "" : value)}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="Scheduled">Scheduled</SelectItem>
                <SelectItem value="Delayed">Delayed</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
                <SelectItem value="In-flight">In-flight</SelectItem>
                <SelectItem value="Landed">Landed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={(value) => setTypeFilter(value === "all" ? "" : value)}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Commercial">Commercial</SelectItem>
                <SelectItem value="Military">Military</SelectItem>
                <SelectItem value="Private">Private</SelectItem>
              </SelectContent>
            </Select>
            {session?.user?.role === 'admin' && (
              <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Flight
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Flight</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleCreateFlight} className="space-y-4">
                    <div>
                      <Label htmlFor="flightNumber">Flight Number</Label>
                      <Input
                        id="flightNumber"
                        value={newFlight.flightNumber}
                        onChange={(e) => setNewFlight({ ...newFlight, flightNumber: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="airline">Airline</Label>
                      <Input
                        id="airline"
                        value={newFlight.airline}
                        onChange={(e) => setNewFlight({ ...newFlight, airline: e.target.value })}
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="origin">Origin</Label>
                        <Input
                          id="origin"
                          value={newFlight.origin}
                          onChange={(e) => setNewFlight({ ...newFlight, origin: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="destination">Destination</Label>
                        <Input
                          id="destination"
                          value={newFlight.destination}
                          onChange={(e) => setNewFlight({ ...newFlight, destination: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="scheduledDeparture">Scheduled Departure</Label>
                      <Input
                        id="scheduledDeparture"
                        type="datetime-local"
                        value={newFlight.scheduledDeparture}
                        onChange={(e) => setNewFlight({ ...newFlight, scheduledDeparture: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="flightType">Flight Type</Label>
                      <Select value={newFlight.flightType} onValueChange={(value) => setNewFlight({ ...newFlight, flightType: value as 'Commercial' | 'Military' | 'Private' })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Commercial">Commercial</SelectItem>
                          <SelectItem value="Military">Military</SelectItem>
                          <SelectItem value="Private">Private</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button type="submit" className="w-full">Create Flight</Button>
                  </form>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Flights ({flights.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Flight</TableHead>
                  <TableHead>Route</TableHead>
                  <TableHead>Departure</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {flights.map((flight) => (
                  <TableRow key={flight._id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{flight.flightNumber}</div>
                        <div className="text-sm text-gray-500">{flight.airline}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {flight.origin} → {flight.destination}
                    </TableCell>
                    <TableCell>
                      {new Date(flight.scheduledDeparture).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge className={statusColors[flight.status]}>
                        {flight.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{flight.flightType}</TableCell>
                    <TableCell>
                      <Select
                        defaultValue={flight.status}
                        onValueChange={(value) => {
                          if (value !== flight.status) {
                            handleStatusUpdate(flight._id, value);
                          }
                        }}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Scheduled">Scheduled</SelectItem>
                          <SelectItem value="Delayed">Delayed</SelectItem>
                          <SelectItem value="Cancelled">Cancelled</SelectItem>
                          <SelectItem value="In-flight">In-flight</SelectItem>
                          <SelectItem value="Landed">Landed</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {totalPages > 1 && (
          <div className="flex justify-center mt-8">
            <div className="flex space-x-2">
              <Button
                variant="outline"
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
              >
                Previous
              </Button>
              <span className="flex items-center px-4">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="outline"
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
