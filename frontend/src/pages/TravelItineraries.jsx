import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { useApp } from '../context/AppContext';
import { Compass, Plus, X, Eye, Trash2, Mail, FileText, CheckCircle, Phone, MapPin, User, Calendar, ShieldCheck, Printer } from 'lucide-react';
import { createPortal } from 'react-dom';

const TravelItineraries = () => {
  const { addNotification, activeRole } = useApp();
  const [itineraries, setItineraries] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [viewItinerary, setViewItinerary] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [previewMode, setPreviewMode] = useState(false);

  // Form State
  const [customerId, setCustomerId] = useState('');
  const [bookingId, setBookingId] = useState('');
  const [packageName, setPackageName] = useState('');
  const [destination, setDestination] = useState('');
  const [travelDates, setTravelDates] = useState('');
  const [travelersCount, setTravelersCount] = useState('');
  const [isDomestic, setIsDomestic] = useState(false);

  // Flight Details
  const [flightAirline, setFlightAirline] = useState('');
  const [flightNumber, setFlightNumber] = useState('');
  const [flightDeparture, setFlightDeparture] = useState('');
  const [flightArrival, setFlightArrival] = useState('');
  const [flightTravelDate, setFlightTravelDate] = useState('');
  const [flightPnr, setFlightPnr] = useState('');

  // Hotel Details
  const [hotelName, setHotelName] = useState('');
  const [hotelRoomType, setHotelRoomType] = useState('');
  const [hotelCheckIn, setHotelCheckIn] = useState('');
  const [hotelCheckOut, setHotelCheckOut] = useState('');
  const [hotelMealPlan, setHotelMealPlan] = useState('Breakfast Included');

  // Airport Transfers & Sightseeing
  const [servicesList, setServicesList] = useState([]);
  const [newService, setNewService] = useState('');

  // Day-by-Day Schedule
  const [dailySchedule, setDailySchedule] = useState('');

  // Local Support
  const [emergencyContact, setEmergencyContact] = useState('');
  const [tourCoordinator, setTourCoordinator] = useState('');
  const [supportEmail, setSupportEmail] = useState('');

  // Attached Documents
  const [attachedDocs, setAttachedDocs] = useState({});

  const isBookingSupport = activeRole === 'SUPPORT_EXECUTIVE' || activeRole === 'COMPANY_ADMIN' || activeRole === 'SUPER_ADMIN';

  const loadData = async () => {
    setLoading(true);
    try {
      const leadRes = await apiService.getLeads();
      setLeads(leadRes);

      const stored = localStorage.getItem('travel_itineraries');
      if (stored) {
        setItineraries(JSON.parse(stored));
      } else {
        const seedItineraries = [
          {
            id: 'ITN-290123',
            customerName: 'Arjun Kumar',
            customerId: leadRes[0]?.id || '1',
            destination: 'Dubai',
            travelDates: '2026-06-30 to 2026-07-05',
            packageName: 'Dubai Explorer Deluxe',
            status: 'Generated',
            flightDetails: 'Emirates EK-503 (DEL -> DXB) PNR: EK90123',
            hotelDetails: 'Atlantis The Palm - Deluxe Sea View Room',
            airportTransfers: 'Airport Pick & Drop, Desert Safari, Burj Khalifa Tour',
            dailySchedule: 'Day 1: Arrival & Transfer to Atlantis. Leisure Day.\nDay 2: Morning City Tour. Afternoon Desert Safari.\nDay 3: Burj Khalifa Observatory tour.\nDay 4: Checkout Atlantis & Return Flight.',
            emergencyContact: '+971 50 1234567',
            tourCoordinator: 'Ahmed Khan',
            supportEmail: 'support@travelagency.com'
          }
        ];
        setItineraries(seedItineraries);
        localStorage.setItem('travel_itineraries', JSON.stringify(seedItineraries));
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

  // Filter Leads where reservations and visa docs are fully confirmed
  const confirmedLeads = leads.filter(l => {
    const flightBookings = JSON.parse(localStorage.getItem('flight_reservations') || '[]');
    const hotelBookings = JSON.parse(localStorage.getItem('hotel_reservations') || '[]');
    const visaRecords = JSON.parse(localStorage.getItem('travel_visas') || '[]');
    const docRecords = JSON.parse(localStorage.getItem('travel_docs') || '[]');

    const matchedFlight = flightBookings.find(f => f.customerId === l.id && (f.status === 'Confirmed' || f.status === 'Reserved' || f.status === 'Ticket Issued'));
    const matchedHotel = hotelBookings.find(h => h.customerId === l.id && (h.status === 'Confirmed' || h.status === 'Reserved'));
    
    const dest = (l.requirements?.destination || '').toLowerCase();
    const isDom = dest.includes('india') || dest.includes('domestic') || dest.includes('local');
    const matchedVisa = isDom || visaRecords.find(v => v.customerId === l.id && (v.status === 'Approved' || v.status === 'NOT_REQUIRED'));
    const matchedDocs = docRecords.find(d => d.customerId === l.id && d.status === 'Verified');

    return matchedFlight && matchedHotel && matchedVisa && matchedDocs;
  });

  const handleSelectCustomer = (id) => {
    setCustomerId(id);
    const selected = leads.find(l => l.id === id);
    if (!selected) return;

    const reqs = selected.requirements || {};
    const bookId = reqs.booking_id || "TRV-" + Math.floor(100000 + Math.random() * 900000);
    setBookingId(bookId);
    
    const dest = reqs.destination || '';
    setDestination(dest);
    
    const isDom = dest.toLowerCase().includes('india') || dest.toLowerCase().includes('domestic') || dest.toLowerCase().includes('local');
    setIsDomestic(isDom);

    const dates = `${reqs.start_date || ''} to ${reqs.return_date || reqs.end_date || ''}`;
    setTravelDates(dates);
    setTravelersCount(reqs.travelers_count || '2');
    setPackageName(reqs.recommended_package?.project_name || reqs.recommended_package?.name || 'Custom Package');

    // Fetch Flight details
    const flightBookings = JSON.parse(localStorage.getItem('flight_reservations') || '[]');
    const matchedFlight = flightBookings.find(f => f.customerId === id);
    if (matchedFlight) {
      setFlightAirline(matchedFlight.airline || '');
      setFlightNumber(matchedFlight.flightNumber || '');
      setFlightDeparture(matchedFlight.departure || 'DEL (New Delhi)');
      setFlightArrival(matchedFlight.arrival || dest);
      setFlightTravelDate(matchedFlight.travelDate || reqs.start_date || '');
      setFlightPnr('PNR-' + Math.floor(100000 + Math.random() * 900000));
    }

    // Fetch Hotel details
    const hotelBookings = JSON.parse(localStorage.getItem('hotel_reservations') || '[]');
    const matchedHotel = hotelBookings.find(h => h.customerId === id);
    if (matchedHotel) {
      setHotelName(matchedHotel.hotelName || '');
      setHotelRoomType(matchedHotel.roomType || 'Deluxe Room');
      setHotelCheckIn(matchedHotel.checkIn || reqs.start_date || '');
      setHotelCheckOut(matchedHotel.checkOut || '');
      setHotelMealPlan('Breakfast Included');
    }

    // Transfers & Inclusions
    const services = ['Airport Pickup (Private Car)', 'Airport Drop (Private Car)'];
    if (!isDom) {
      services.push('Local SIM Card (Unlimited 4G)', 'Sightseeing Day Tour');
    } else {
      services.push('Welcome Drinks', 'Sightseeing Transfers');
    }
    setServicesList(services);

    // Precalculate day-by-day
    const start = reqs.start_date ? new Date(reqs.start_date) : new Date();
    const durationDays = parseInt(reqs.duration) || 5;
    let scheduleText = '';
    for (let day = 1; day <= durationDays; day++) {
      const currentDate = new Date(start);
      currentDate.setDate(start.getDate() + day - 1);
      const dateStr = currentDate.toISOString().split('T')[0];
      
      scheduleText += `Day ${day} (${dateStr})\n`;
      if (day === 1) {
        scheduleText += `- Arrival & meet our coordinator\n- Private transfer to hotel\n- Hotel check-in & free evening\n\n`;
      } else if (day === durationDays) {
        scheduleText += `- Breakfast at resort\n- checkout hotel and transfer to airport\n- Board return flight home\n\n`;
      } else {
        scheduleText += `- Morning breakfast buffet\n- Guided full-day sightseeing tour\n- Return to hotel and leisure evening\n\n`;
      }
    }
    setDailySchedule(scheduleText);

    // Support info
    setEmergencyContact('+91 98765 43210');
    setTourCoordinator('Ahmed Khan');
    setSupportEmail('support@travelagency.com');

    // Attach documents
    const docRecords = JSON.parse(localStorage.getItem('travel_docs') || '[]');
    const matchedDocs = docRecords.find(d => d.customerId === id) || {};
    setAttachedDocs({
      flightTicket: matchedDocs.flightTicket || 'Verified',
      hotelVoucher: matchedDocs.hotelVoucher || 'Verified',
      visaCopy: isDom ? 'Not Required' : (matchedDocs.visa || 'Verified'),
      travelInsurance: matchedDocs.travelInsurance || 'Verified',
      tourVoucher: 'Verified'
    });
  };

  const handleAddService = () => {
    if (!newService.trim()) return;
    setServicesList([...servicesList, newService.trim()]);
    setNewService('');
  };

  const handleRemoveService = (index) => {
    setServicesList(servicesList.filter((_, idx) => idx !== index));
  };

  const handleCreateItinerary = async (e) => {
    if (e) e.preventDefault();
    
    if (!isBookingSupport) {
      addNotification("Access Denied: Only Booking Support can generate itineraries.", "danger");
      return;
    }
    if (!customerId || !destination) {
      addNotification("Please select a customer and load details.", "warning");
      return;
    }

    const selectedLead = leads.find(l => l.id === customerId);

    const newItin = {
      id: 'ITN-' + Math.floor(100000 + Math.random() * 900000),
      customerName: selectedLead ? selectedLead.name : 'Unknown Client',
      customerId,
      destination,
      travelDates,
      packageName,
      status: 'Generated',
      flightDetails: `${flightAirline} ${flightNumber} (${flightDeparture} -> ${flightArrival}) PNR: ${flightPnr}`,
      hotelDetails: `${hotelName} (${hotelRoomType}) - Meal: ${hotelMealPlan}`,
      airportTransfers: servicesList.join(', '),
      dailySchedule,
      emergencyContact,
      tourCoordinator,
      supportEmail
    };

    try {
      // Advance Lead stage to complete workflow!
      await apiService.updateLead(customerId, {
        status: 'TRAVEL_TRIP_COMPLETED',
        requirements: {
          ...selectedLead.requirements,
          itinerary_status: 'Generated',
          itinerary_id: newItin.id,
          final_itinerary: dailySchedule
        }
      });

      const updated = [newItin, ...itineraries];
      setItineraries(updated);
      localStorage.setItem('travel_itineraries', JSON.stringify(updated));
      setShowModal(false);
      setPreviewMode(false);
      
      addNotification("Itinerary generated and emailed to client successfully!", "success");
      loadData();
    } catch (err) {
      console.error(err);
      addNotification("Failed to update lead workflow stage.", "danger");
    }
  };

  const filteredItin = itineraries.filter(i => {
    const q = searchQuery.toLowerCase();
    return (
      i.id.toLowerCase().includes(q) ||
      i.customerName.toLowerCase().includes(q) ||
      i.destination.toLowerCase().includes(q) ||
      i.packageName.toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Client Travel Itineraries</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Construct and issue detailed day-by-day travel schedules for confirmed bookings.</p>
        </div>
        {isBookingSupport && (
          <button 
            onClick={() => {
              setCustomerId('');
              setBookingId('');
              setDestination('');
              setTravelDates('');
              setTravelersCount('');
              setFlightAirline('');
              setFlightNumber('');
              setDailySchedule('');
              setServicesList([]);
              setShowModal(true);
            }} 
            className="btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Compass size={16} />
            <span>Build Final Itinerary</span>
          </button>
        )}
      </div>

      {/* Search Bar */}
      <div style={{ position: 'relative', maxWidth: '380px' }}>
        <span style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-secondary)' }}>🔍</span>
        <input
          type="text"
          placeholder="Search by Itinerary ID, Customer, Package..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="form-input"
          style={{ paddingLeft: '34px', width: '100%', height: '36px', fontSize: '0.85rem' }}
        />
      </div>

      {/* Itineraries Directory */}
      <div className="glass-panel" style={{ overflowX: 'auto', borderRadius: '16px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
              <th style={{ padding: '16px 20px' }}>Itinerary ID</th>
              <th style={{ padding: '16px 20px' }}>Customer</th>
              <th style={{ padding: '16px 20px' }}>Destination</th>
              <th style={{ padding: '16px 20px' }}>Travel Dates</th>
              <th style={{ padding: '16px 20px' }}>Package</th>
              <th style={{ padding: '16px 20px' }}>Status</th>
              <th style={{ padding: '16px 20px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredItin.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>No itineraries created yet.</td>
              </tr>
            ) : filteredItin.map((i) => (
              <tr key={i.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '16px 20px', fontWeight: 600 }}>{i.id}</td>
                <td style={{ padding: '16px 20px' }}>{i.customerName}</td>
                <td style={{ padding: '16px 20px' }}>{i.destination}</td>
                <td style={{ padding: '16px 20px' }}>{i.travelDates}</td>
                <td style={{ padding: '16px 20px' }}>{i.packageName}</td>
                <td style={{ padding: '16px 20px' }}>
                  <span className="badge badge-won" style={{ fontSize: '0.78rem', padding: '4px 10px' }}>
                    {i.status}
                  </span>
                </td>
                <td style={{ padding: '16px 20px' }}>
                  <button
                    onClick={() => setViewItinerary(i)}
                    className="btn-secondary"
                    style={{ padding: '4px 10px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    <Eye size={12} /> View Summary
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* View Itinerary modal */}
      {viewItinerary && createPortal(
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.65)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '650px', padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px', borderRadius: '20px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '14px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--accent-primary)' }}>✈️ Client Travel Itinerary Summary</h3>
              <button onClick={() => setViewItinerary(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '0.88rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                <div><strong>Client Name:</strong> {viewItinerary.customerName}</div>
                <div><strong>Destination:</strong> {viewItinerary.destination}</div>
                <div><strong>Travel Dates:</strong> {viewItinerary.travelDates}</div>
                <div><strong>Package:</strong> {viewItinerary.packageName}</div>
              </div>

              <div>
                <h4 style={{ fontWeight: 600, color: 'var(--accent-primary)', marginBottom: '6px' }}>Flight Route Information</h4>
                <div className="glass-panel" style={{ padding: '12px' }}>{viewItinerary.flightDetails}</div>
              </div>

              <div>
                <h4 style={{ fontWeight: 600, color: 'var(--accent-primary)', marginBottom: '6px' }}>Hotel Accommodation</h4>
                <div className="glass-panel" style={{ padding: '12px' }}>{viewItinerary.hotelDetails}</div>
              </div>

              <div>
                <h4 style={{ fontWeight: 600, color: 'var(--accent-primary)', marginBottom: '6px' }}>Inclusions & Transfers</h4>
                <div className="glass-panel" style={{ padding: '12px' }}>{viewItinerary.airportTransfers || 'N/A'}</div>
              </div>

              <div>
                <h4 style={{ fontWeight: 600, color: 'var(--accent-primary)', marginBottom: '6px' }}>Day-by-Day Schedule</h4>
                <div className="glass-panel" style={{ padding: '14px', whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '0.8rem', lineHeight: '1.4' }}>{viewItinerary.dailySchedule}</div>
              </div>

              <div style={{ background: 'rgba(239,68,68,0.04)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.15)' }}>
                <h4 style={{ fontWeight: 600, color: 'var(--accent-danger)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>🚨 Local Support Contacts</h4>
                <div>Coordinator: {viewItinerary.tourCoordinator || 'Ahmed Khan'}</div>
                <div>Phone: {viewItinerary.emergencyContact}</div>
                <div>Support Email: {viewItinerary.supportEmail}</div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
              <button onClick={() => {
                window.print();
              }} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Printer size={14} /> Print / Save PDF
              </button>
              <button onClick={() => setViewItinerary(null)} className="btn-secondary">Close</button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Build Final Itinerary Overhauled Modal */}
      {showModal && createPortal(
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.65)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '850px', padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px', borderRadius: '24px', maxHeight: '92vh', overflowY: 'auto' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '14px' }}>
              <div>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-primary)' }}>
                  <Compass size={24} /> Redesign: Build Final Travel Itinerary
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', margin: '4px 0 0' }}>Compile verified bookings, flights, and hotels into the client's master travel plan.</p>
              </div>
              <button onClick={() => setShowModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            {!previewMode ? (
              <form onSubmit={(e) => { e.preventDefault(); setPreviewMode(true); }} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                
                {/* 1. Customer Selection */}
                <div className="glass-panel" style={{ padding: '20px', border: '1px solid var(--border-color)' }}>
                  <h4 style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '12px', color: 'var(--text-primary)' }}>1. Customer & Booking Identification</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Customer Dropdown (Confirmed Bookings Only) *</label>
                      <select required value={customerId} onChange={(e) => handleSelectCustomer(e.target.value)} className="form-input" style={{ width: '100%' }}>
                        <option value="">-- Choose Confirmed Booking --</option>
                        {confirmedLeads.map(l => (
                          <option key={l.id} value={l.id}>{l.name} ({l.requirements?.destination || 'Tour'})</option>
                        ))}
                      </select>
                    </div>
                    {customerId && (
                      <div style={{ fontSize: '0.82rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '4px', paddingLeft: '8px' }}>
                        <div><strong>Booking ID:</strong> {bookingId}</div>
                        <div><strong>Selected Package:</strong> {packageName}</div>
                        <div><strong>Destination:</strong> {destination} ({isDomestic ? 'Domestic Trip' : 'International Trip'})</div>
                        <div><strong>Travel Dates:</strong> {travelDates}</div>
                        <div><strong>Travelers Count:</strong> {travelersCount}</div>
                      </div>
                    )}
                  </div>
                </div>

                {customerId ? (
                  <>
                    {/* 2. Flight Details */}
                    <div className="glass-panel" style={{ padding: '20px', border: '1px solid var(--border-color)' }}>
                      <h4 style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '12px', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        ✈️ Flight Details (Auto-filled)
                      </h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Airline</label>
                          <input type="text" value={flightAirline} onChange={(e) => setFlightAirline(e.target.value)} className="form-input" style={{ width: '100%' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Flight Number</label>
                          <input type="text" value={flightNumber} onChange={(e) => setFlightNumber(e.target.value)} className="form-input" style={{ width: '100%' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>PNR Number</label>
                          <input type="text" value={flightPnr} onChange={(e) => setFlightPnr(e.target.value)} className="form-input" style={{ width: '100%' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Departure Airport</label>
                          <input type="text" value={flightDeparture} onChange={(e) => setFlightDeparture(e.target.value)} className="form-input" style={{ width: '100%' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Arrival Airport</label>
                          <input type="text" value={flightArrival} onChange={(e) => setFlightArrival(e.target.value)} className="form-input" style={{ width: '100%' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Departure Date</label>
                          <input type="text" value={flightTravelDate} onChange={(e) => setFlightTravelDate(e.target.value)} className="form-input" style={{ width: '100%' }} />
                        </div>
                      </div>
                    </div>

                    {/* 3. Hotel Details */}
                    <div className="glass-panel" style={{ padding: '20px', border: '1px solid var(--border-color)' }}>
                      <h4 style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '12px', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        🏨 Hotel Details (Auto-filled)
                      </h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Hotel Name</label>
                          <input type="text" value={hotelName} onChange={(e) => setHotelName(e.target.value)} className="form-input" style={{ width: '100%' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Room Type</label>
                          <input type="text" value={hotelRoomType} onChange={(e) => setHotelRoomType(e.target.value)} className="form-input" style={{ width: '100%' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Meal Plan</label>
                          <input type="text" value={hotelMealPlan} onChange={(e) => setHotelMealPlan(e.target.value)} className="form-input" style={{ width: '100%' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Check-in Date</label>
                          <input type="text" value={hotelCheckIn} onChange={(e) => setHotelCheckIn(e.target.value)} className="form-input" style={{ width: '100%' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Check-out Date</label>
                          <input type="text" value={hotelCheckOut} onChange={(e) => setHotelCheckOut(e.target.value)} className="form-input" style={{ width: '100%' }} />
                        </div>
                      </div>
                    </div>

                    {/* 4. Airport Transfers & Sightseeing */}
                    <div className="glass-panel" style={{ padding: '20px', border: '1px solid var(--border-color)' }}>
                      <h4 style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '8px', color: 'var(--accent-primary)' }}>🚖 Airport Transfers & Sightseeing Services</h4>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                        {servicesList.map((service, idx) => (
                          <div key={idx} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '4px 12px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span>{service}</span>
                            <button type="button" onClick={() => handleRemoveService(idx)} style={{ background: 'transparent', border: 'none', color: 'var(--accent-danger)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <input 
                          type="text" 
                          placeholder="Add custom transfer or activity inclusion..." 
                          value={newService} 
                          onChange={(e) => setNewService(e.target.value)} 
                          className="form-input" 
                          style={{ flex: 1 }} 
                        />
                        <button type="button" onClick={handleAddService} className="btn-secondary" style={{ padding: '0 16px' }}>Add Service</button>
                      </div>
                    </div>

                    {/* 5. Day-by-Day Schedule */}
                    <div className="glass-panel" style={{ padding: '20px', border: '1px solid var(--border-color)' }}>
                      <h4 style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '8px', color: 'var(--text-primary)' }}>📅 Day-by-Day Travel Plan Schedule</h4>
                      <textarea 
                        required
                        rows={6} 
                        value={dailySchedule} 
                        onChange={(e) => setDailySchedule(e.target.value)} 
                        className="form-input" 
                        style={{ width: '100%', fontFamily: 'monospace', fontSize: '0.8rem', lineHeight: '1.4' }}
                      />
                    </div>

                    {/* 6. Support Information */}
                    <div className="glass-panel" style={{ padding: '20px', border: '1px solid var(--border-color)' }}>
                      <h4 style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '12px', color: 'var(--accent-danger)' }}>🚨 Emergency Support Details</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Emergency Phone *</label>
                          <input type="text" required value={emergencyContact} onChange={(e) => setEmergencyContact(e.target.value)} className="form-input" style={{ width: '100%' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Tour Coordinator *</label>
                          <input type="text" required value={tourCoordinator} onChange={(e) => setTourCoordinator(e.target.value)} className="form-input" style={{ width: '100%' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Support Email *</label>
                          <input type="email" required value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} className="form-input" style={{ width: '100%' }} />
                        </div>
                      </div>
                    </div>

                    {/* 7. Included Documents (Read-only) */}
                    <div className="glass-panel" style={{ padding: '20px', border: '1px solid var(--border-color)' }}>
                      <h4 style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '12px', color: 'var(--text-primary)' }}>📎 Associated Travel Vouchers & Attachments</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', fontSize: '0.82rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <ShieldCheck size={16} style={{ color: 'var(--accent-success)' }} />
                          <span>Transport Ticket: {attachedDocs.flightTicket}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <ShieldCheck size={16} style={{ color: 'var(--accent-success)' }} />
                          <span>Hotel Voucher: {attachedDocs.hotelVoucher}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <ShieldCheck size={16} style={{ color: isDomestic ? 'var(--text-muted)' : 'var(--accent-success)' }} />
                          <span>Visa Copy: {attachedDocs.visaCopy}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <ShieldCheck size={16} style={{ color: 'var(--accent-success)' }} />
                          <span>Travel Insurance: {attachedDocs.travelInsurance}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <ShieldCheck size={16} style={{ color: 'var(--accent-success)' }} />
                          <span>Tour Voucher: {attachedDocs.tourVoucher}</span>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    Please select a confirmed customer booking from the dropdown to load and compile reservation files.
                  </div>
                )}

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '16px', marginTop: '10px' }}>
                  <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                  {customerId && (
                    <button type="submit" className="btn-primary">Preview Itinerary</button>
                  )}
                </div>
              </form>
            ) : (
              /* Preview Mode */
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ border: '1px solid var(--border-color)', padding: '24px', borderRadius: '16px', background: 'rgba(255,255,255,0.01)', display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '0.88rem' }}>
                  <h4 style={{ fontWeight: 700, fontSize: '1.2rem', textAlign: 'center', margin: '0 0 10px', color: 'var(--accent-primary)' }}>CLIENT TRAVEL ITINERARY PREVIEW</h4>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                    <div><strong>Booking ID:</strong> {bookingId}</div>
                    <div><strong>Selected Package:</strong> {packageName}</div>
                    <div><strong>Destination:</strong> {destination}</div>
                    <div><strong>Dates:</strong> {travelDates}</div>
                    <div><strong>Travelers:</strong> {travelersCount} Guests</div>
                  </div>

                  <div>
                    <h5 style={{ fontWeight: 600, color: 'var(--accent-primary)', marginBottom: '4px' }}>✈️ Flight Information</h5>
                    <p style={{ margin: 0, paddingLeft: '8px' }}>{flightAirline} {flightNumber} ({flightDeparture} ➔ {flightArrival}) | PNR: {flightPnr}</p>
                  </div>

                  <div>
                    <h5 style={{ fontWeight: 600, color: 'var(--accent-primary)', marginBottom: '4px' }}>🏨 Accommodation</h5>
                    <p style={{ margin: 0, paddingLeft: '8px' }}>{hotelName} ({hotelRoomType}) - {hotelMealPlan}</p>
                  </div>

                  <div>
                    <h5 style={{ fontWeight: 600, color: 'var(--accent-primary)', marginBottom: '4px' }}>🚖 Airport Transfers & Services</h5>
                    <p style={{ margin: 0, paddingLeft: '8px' }}>{servicesList.join(', ')}</p>
                  </div>

                  <div>
                    <h5 style={{ fontWeight: 600, color: 'var(--accent-primary)', marginBottom: '4px' }}>📅 Detailed Daily Schedule</h5>
                    <pre style={{ margin: 0, padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-color)', whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '0.8rem' }}>{dailySchedule}</pre>
                  </div>

                  <div style={{ background: 'rgba(239,68,68,0.05)', padding: '10px', borderRadius: '8px' }}>
                    <h5 style={{ fontWeight: 600, color: 'var(--accent-danger)', margin: '0 0 4px' }}>🚨 Support & Emergency Contacts</h5>
                    <div>Coordinator: {tourCoordinator} | Phone: {emergencyContact} | Email: {supportEmail}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                  <button type="button" onClick={() => setPreviewMode(false)} className="btn-secondary">Go Back & Edit</button>
                  <button type="button" onClick={() => handleCreateItinerary()} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Mail size={14} /> Generate & Send Itinerary
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default TravelItineraries;
