import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { useApp } from '../context/AppContext';
import { Plus, X, Search, Plane, Clock, Award, Shield } from 'lucide-react';
import { createPortal } from 'react-dom';

const FlightReservations = () => {
  const { addNotification, activeRole } = useApp();
  const [flights, setFlights] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Form State
  const [customerId, setCustomerId] = useState('');
  const [transportType, setTransportType] = useState('Flight');
  const [airline, setAirline] = useState('');
  const [flightNumber, setFlightNumber] = useState('');
  const [departure, setDeparture] = useState('');
  const [arrival, setArrival] = useState('');
  const [travelDate, setTravelDate] = useState(new Date().toISOString().split('T')[0]);

  const isBookingSupport = activeRole === 'SUPPORT_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';

  const loadData = async () => {
    setLoading(true);
    try {
      const custRes = await apiService.getCustomers();
      const leadRes = await apiService.getLeads();
      
      const list = [
        ...custRes.map(c => ({ id: `CUSTOMER:${c.id}`, name: `${c.name} (Customer)` })),
        ...leadRes.filter(l => l.status === 'TRAVEL_RESERVATIONS').map(l => ({ id: `LEAD:${l.id}`, name: `${l.name} (Lead - Reservations Stage)` }))
      ];
      setCustomers(list);
      
      const stored = localStorage.getItem('flight_reservations');
      if (stored) {
        setFlights(JSON.parse(stored));
      } else {
        const seedFlights = [
          {
            id: 'TR-908123',
            customerName: custRes[0]?.name || 'Arjun Kumar',
            customerId: custRes[0]?.id || '',
            transportType: 'Flight',
            airline: 'Emirates',
            flightNumber: 'EK-503',
            departure: 'DEL (New Delhi)',
            arrival: 'DXB (Dubai)',
            travelDate: '2026-06-30',
            status: 'Reserved'
          }
        ];
        setFlights(seedFlights);
        localStorage.setItem('flight_reservations', JSON.stringify(seedFlights));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleReserveFlight = (e) => {
    e.preventDefault();
    if (!isBookingSupport) {
      addNotification("Access Denied: Only Booking Support can manage reservations.", "danger");
      return;
    }
    if (!customerId || !airline || !flightNumber || !departure || !arrival) {
      addNotification("Please fill in all required fields.", "warning");
      return;
    }

    const selectedCust = customers.find(c => c.id === customerId);
    const cleanId = customerId.includes(':') ? customerId.split(':')[1] : customerId;
    const prefix = transportType === 'Flight' ? 'FL-' : transportType === 'Train' ? 'TR-' : transportType === 'Bus' ? 'BS-' : 'TS-';

    const newFlight = {
      id: prefix + Math.floor(100000 + Math.random() * 900000),
      customerName: selectedCust ? selectedCust.name.replace(/ \(Lead.*?\)| \(Customer\)/, '') : 'Unknown Client',
      customerId: cleanId,
      transportType,
      airline,
      flightNumber,
      departure,
      arrival,
      travelDate,
      status: 'Reserved'
    };

    const updated = [newFlight, ...flights];
    setFlights(updated);
    localStorage.setItem('flight_reservations', JSON.stringify(updated));
    setShowModal(false);
    addNotification("Transport reservation logged successfully!", "success");

    // Reset Form
    setCustomerId('');
    setTransportType('Flight');
    setAirline('');
    setFlightNumber('');
    setDeparture('');
    setArrival('');
  };

  const handleUpdateStatus = (flightId, nextStatus) => {
    if (!isBookingSupport) {
      addNotification("Access Denied: Only Booking Support can update reservation status.", "danger");
      return;
    }
    const updated = flights.map(f => f.id === flightId ? { ...f, status: nextStatus } : f);
    setFlights(updated);
    localStorage.setItem('flight_reservations', JSON.stringify(updated));
    addNotification(`Reservation status updated to ${nextStatus}`, 'success');
  };

  const filteredFlights = flights.filter(f => {
    const q = searchQuery.toLowerCase();
    return (
      f.id.toLowerCase().includes(q) ||
      f.customerName.toLowerCase().includes(q) ||
      f.airline.toLowerCase().includes(q) ||
      f.flightNumber.toLowerCase().includes(q) ||
      (f.transportType || 'Flight').toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Transport Reservations</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Coordinate and issue ticket booking records for flights, trains, buses, and cruise lines.</p>
        </div>
        {isBookingSupport && (
          <button 
            onClick={() => setShowModal(true)} 
            className="btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Plus size={16} />
            <span>Book Transport Route</span>
          </button>
        )}
      </div>

      {/* Search Bar */}
      <div style={{ position: 'relative', maxWidth: '380px' }}>
        <span style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-secondary)' }}>🔍</span>
        <input
          type="text"
          placeholder="Search by Reservation ID, Customer, Carrier, Type..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="form-input"
          style={{ paddingLeft: '34px', width: '100%', height: '36px', fontSize: '0.85rem' }}
        />
      </div>

      {/* Flight Bookings Directory */}
      <div className="glass-panel" style={{ overflowX: 'auto', borderRadius: '16px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
              <th style={{ padding: '16px 20px' }}>Reservation ID</th>
              <th style={{ padding: '16px 20px' }}>Customer</th>
              <th style={{ padding: '16px 20px' }}>Type</th>
              <th style={{ padding: '16px 20px' }}>Carrier/Operator</th>
              <th style={{ padding: '16px 20px' }}>Route / ID</th>
              <th style={{ padding: '16px 20px' }}>Departure</th>
              <th style={{ padding: '16px 20px' }}>Arrival</th>
              <th style={{ padding: '16px 20px' }}>Travel Date</th>
              <th style={{ padding: '16px 20px' }}>Ticket Status</th>
              <th style={{ padding: '16px 20px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredFlights.length === 0 ? (
              <tr>
                <td colSpan="10" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>No transport reservations logged.</td>
              </tr>
            ) : filteredFlights.map((f) => (
              <tr key={f.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '16px 20px', fontWeight: 600 }}>{f.id}</td>
                <td style={{ padding: '16px 20px' }}>{f.customerName}</td>
                <td style={{ padding: '16px 20px' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, padding: '2px 8px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)' }}>
                    {f.transportType || 'Flight'}
                  </span>
                </td>
                <td style={{ padding: '16px 20px' }}>{f.airline}</td>
                <td style={{ padding: '16px 20px', fontFamily: 'monospace' }}>{f.flightNumber}</td>
                <td style={{ padding: '16px 20px' }}>{f.departure}</td>
                <td style={{ padding: '16px 20px' }}>{f.arrival}</td>
                <td style={{ padding: '16px 20px' }}>{f.travelDate}</td>
                <td style={{ padding: '16px 20px' }}>
                  <span className={`badge badge-${
                    f.status === 'Ticket Issued' ? 'won' : 
                    f.status === 'Cancelled' ? 'lost' : 'new'
                  }`}>
                    {f.status}
                  </span>
                </td>
                <td style={{ padding: '16px 20px' }}>
                  {isBookingSupport ? (
                    <select
                      value={f.status}
                      onChange={(e) => handleUpdateStatus(f.id, e.target.value)}
                      className="form-input"
                      style={{ padding: '4px 8px', fontSize: '0.8rem', height: 'auto', width: 'auto' }}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Reserved">Reserved</option>
                      <option value="Ticket Issued">Ticket Issued</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  ) : (
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>View Only</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Reserve Transport Modal */}
      {showModal && createPortal(
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.65)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '500px', padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px', borderRadius: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '14px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Book Transport Route</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleReserveFlight} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Customer *</label>
                <select required value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="form-input" style={{ width: '100%' }}>
                  <option value="">-- Select Customer --</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Transport Type *</label>
                <select required value={transportType} onChange={(e) => setTransportType(e.target.value)} className="form-input" style={{ width: '100%' }}>
                  <option value="Flight">✈️ Flight</option>
                  <option value="Train">🚆 Train</option>
                  <option value="Bus">🚌 Bus</option>
                  <option value="Cruise">🚢 Cruise</option>
                  <option value="Cab/Car">🚗 Cab / Car</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Carrier / Operator *</label>
                  <input type="text" required placeholder="e.g. Emirates, IRCTC, Greyhound" value={airline} onChange={(e) => setAirline(e.target.value)} className="form-input" style={{ width: '100%' }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Route / Trip Number *</label>
                  <input type="text" required placeholder="e.g. EK-503, Train 12626, Bus 40B" value={flightNumber} onChange={(e) => setFlightNumber(e.target.value)} className="form-input" style={{ width: '100%' }} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Departure Station / Point *</label>
                  <input type="text" required placeholder="e.g. Station, City or Airport" value={departure} onChange={(e) => setDeparture(e.target.value)} className="form-input" style={{ width: '100%' }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Arrival Station / Point *</label>
                  <input type="text" required placeholder="e.g. Station, City or Airport" value={arrival} onChange={(e) => setArrival(e.target.value)} className="form-input" style={{ width: '100%' }} />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Travel Date</label>
                <input type="date" value={travelDate} onChange={(e) => setTravelDate(e.target.value)} className="form-input" style={{ width: '100%' }} />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '14px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Reserve Transport</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default FlightReservations;
