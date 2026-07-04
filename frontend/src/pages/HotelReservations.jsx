import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { useApp } from '../context/AppContext';
import { Plus, X, Search, Hotel, BedDouble, ShieldCheck } from 'lucide-react';
import { createPortal } from 'react-dom';

const HotelReservations = () => {
  const { addNotification, activeRole } = useApp();
  const [hotels, setHotels] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Form State
  const [customerId, setCustomerId] = useState('');
  const [hotelName, setHotelName] = useState('');
  const [destination, setDestination] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [roomType, setRoomType] = useState('Deluxe Room');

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

      const stored = localStorage.getItem('hotel_reservations');
      if (stored) {
        setHotels(JSON.parse(stored));
      } else {
        const seedHotels = [
          {
            id: 'HT-482910',
            customerName: custRes[0]?.name || 'Arjun Kumar',
            customerId: custRes[0]?.id || '',
            hotelName: 'Atlantis The Palm',
            destination: 'Dubai',
            checkIn: '2026-06-30',
            checkOut: '2026-07-05',
            roomType: 'Deluxe Sea View Room',
            status: 'Confirmed'
          }
        ];
        setHotels(seedHotels);
        localStorage.setItem('hotel_reservations', JSON.stringify(seedHotels));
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

  const handleReserveHotel = (e) => {
    e.preventDefault();
    if (!isBookingSupport) {
      addNotification("Access Denied: Only Booking Support can manage hotel bookings.", "danger");
      return;
    }
    if (!customerId || !hotelName || !destination || !checkIn || !checkOut) {
      addNotification("Please fill in all required fields.", "warning");
      return;
    }

    const selectedCust = customers.find(c => c.id === customerId);
    const cleanId = customerId.includes(':') ? customerId.split(':')[1] : customerId;

    const newHotel = {
      id: 'HT-' + Math.floor(100000 + Math.random() * 900000),
      customerName: selectedCust ? selectedCust.name.replace(/ \(Lead.*?\)| \(Customer\)/, '') : 'Unknown Client',
      customerId: cleanId,
      hotelName,
      destination,
      checkIn,
      checkOut,
      roomType,
      status: 'Confirmed'
    };

    const updated = [newHotel, ...hotels];
    setHotels(updated);
    localStorage.setItem('hotel_reservations', JSON.stringify(updated));
    setShowModal(false);
    addNotification("Hotel room reserved successfully!", "success");

    // Reset Form
    setCustomerId('');
    setHotelName('');
    setDestination('');
    setCheckIn('');
    setCheckOut('');
  };

  const handleUpdateStatus = (hotelId, nextStatus) => {
    if (!isBookingSupport) {
      addNotification("Access Denied: Only Booking Support can update booking status.", "danger");
      return;
    }
    const updated = hotels.map(h => h.id === hotelId ? { ...h, status: nextStatus } : h);
    setHotels(updated);
    localStorage.setItem('hotel_reservations', JSON.stringify(updated));
    addNotification(`Hotel reservation status updated to ${nextStatus}`, 'success');
  };

  const filteredHotels = hotels.filter(h => {
    const q = searchQuery.toLowerCase();
    return (
      h.id.toLowerCase().includes(q) ||
      h.customerName.toLowerCase().includes(q) ||
      h.hotelName.toLowerCase().includes(q) ||
      h.destination.toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Hotel Reservations</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Track and manage partner hotel accommodations and check-in confirmation vouchers.</p>
        </div>
        {isBookingSupport && (
          <button 
            onClick={() => setShowModal(true)} 
            className="btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Plus size={16} />
            <span>Reserve Hotel</span>
          </button>
        )}
      </div>

      {/* Search Bar */}
      <div style={{ position: 'relative', maxWidth: '380px' }}>
        <span style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-secondary)' }}>🔍</span>
        <input
          type="text"
          placeholder="Search by Reservation ID, Customer, Hotel Name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="form-input"
          style={{ paddingLeft: '34px', width: '100%', height: '36px', fontSize: '0.85rem' }}
        />
      </div>

      {/* Hotel Directory */}
      <div className="glass-panel" style={{ overflowX: 'auto', borderRadius: '16px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
              <th style={{ padding: '16px 20px' }}>Reservation ID</th>
              <th style={{ padding: '16px 20px' }}>Customer</th>
              <th style={{ padding: '16px 20px' }}>Hotel Name</th>
              <th style={{ padding: '16px 20px' }}>Destination</th>
              <th style={{ padding: '16px 20px' }}>Check-in</th>
              <th style={{ padding: '16px 20px' }}>Check-out</th>
              <th style={{ padding: '16px 20px' }}>Room Type</th>
              <th style={{ padding: '16px 20px' }}>Status</th>
              <th style={{ padding: '16px 20px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredHotels.length === 0 ? (
              <tr>
                <td colSpan="9" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>No hotel bookings found.</td>
              </tr>
            ) : filteredHotels.map((h) => (
              <tr key={h.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '16px 20px', fontWeight: 600 }}>{h.id}</td>
                <td style={{ padding: '16px 20px' }}>{h.customerName}</td>
                <td style={{ padding: '16px 20px', fontWeight: 500 }}>{h.hotelName}</td>
                <td style={{ padding: '16px 20px' }}>{h.destination}</td>
                <td style={{ padding: '16px 20px' }}>{h.checkIn}</td>
                <td style={{ padding: '16px 20px' }}>{h.checkOut}</td>
                <td style={{ padding: '16px 20px' }}>{h.roomType}</td>
                <td style={{ padding: '16px 20px' }}>
                  <span className={`badge badge-${
                    h.status === 'Confirmed' ? 'won' : 
                    h.status === 'Cancelled' ? 'lost' : 'new'
                  }`}>
                    {h.status}
                  </span>
                </td>
                <td style={{ padding: '16px 20px' }}>
                  {isBookingSupport ? (
                    <select
                      value={h.status}
                      onChange={(e) => handleUpdateStatus(h.id, e.target.value)}
                      className="form-input"
                      style={{ padding: '4px 8px', fontSize: '0.8rem', height: 'auto', width: 'auto' }}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Reserved">Reserved</option>
                      <option value="Confirmed">Confirmed</option>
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

      {/* Reserve Hotel Modal */}
      {showModal && createPortal(
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.65)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '500px', padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px', borderRadius: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '14px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Reserve Hotel Stay</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleReserveHotel} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Hotel Name *</label>
                <input type="text" required placeholder="e.g. Atlantis The Palm" value={hotelName} onChange={(e) => setHotelName(e.target.value)} className="form-input" style={{ width: '100%' }} />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Destination *</label>
                <input type="text" required placeholder="e.g. Dubai" value={destination} onChange={(e) => setDestination(e.target.value)} className="form-input" style={{ width: '100%' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Check-in Date *</label>
                  <input type="date" required value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="form-input" style={{ width: '100%' }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Check-out Date *</label>
                  <input type="date" required value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="form-input" style={{ width: '100%' }} />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Room Type / Category</label>
                <input type="text" placeholder="e.g. Deluxe Suite / Beachfront View" value={roomType} onChange={(e) => setRoomType(e.target.value)} className="form-input" style={{ width: '100%' }} />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '14px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Reserve Hotel</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default HotelReservations;
