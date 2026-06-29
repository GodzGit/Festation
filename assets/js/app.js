/**
 * Festation Core Application Engine
 * Prototype Frontend State Manager - Community Event Collective Edition
 */

const FestationApp = {
  state: {
    currentUserRole: localStorage.getItem('festation_role') || 'visitor',
    events: [],
    tickets: [],
    orders: [],
    checkIns: [],
    sseLogs: []
  },

  init() {
    this.seedDummyData();
    this.setupRoleSwitcher();
    this.startSSESimulator();
    this.bindGlobalEvents();
    console.log("Festation Community App initialized in role:", this.state.currentUserRole);
  },

  seedDummyData() {
    if (!localStorage.getItem('festation_events')) {
      const defaultEvents = [
        {
          id: 1,
          organizer_id: 2,
          category: 'Konser Komunitas',
          title: 'Indie Sound Collective Fest 2026',
          slug: 'indie-sound-collective-2026',
          description: 'Gathering akbar dan panggung musik kolektif band indie terkemuka se-Indonesia yang diselenggarakan oleh Komunitas Musik Festation.',
          venue_name: 'Stadion Utama Gelora Bung Karno (Area Parkir Timur)',
          venue_address: 'Jl. Pintu Satu Senayan, Jakarta Pusat',
          latitude: -6.218335,
          longitude: 106.802216,
          checkin_radius_meters: 200,
          start_date: '2026-08-15 16:00',
          end_date: '2026-08-15 23:30',
          capacity: 15000,
          is_seat_map: true,
          status: 'verified',
          featured_image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80',
          price_start: 350000
        },
        {
          id: 2,
          organizer_id: 2,
          category: 'Pameran Seni',
          title: 'Cyberpunk Art & Web3 Digital Expo',
          slug: 'cyberpunk-art-web3-expo',
          description: 'Pameran karya seniman digital dan komik indie yang diprakarsai oleh Divisi Kreatif & Visual Komunitas Festation.',
          venue_name: 'Bandung Convention Center',
          venue_address: 'Jl. Soekarno-Hatta No. 354, Bandung',
          latitude: -6.938889,
          longitude: 107.608333,
          checkin_radius_meters: 150,
          start_date: '2026-09-10 09:00',
          end_date: '2026-09-11 17:00',
          capacity: 2500,
          is_seat_map: false,
          status: 'verified',
          featured_image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80',
          price_start: 150000
        },
        {
          id: 3,
          organizer_id: 3,
          category: 'Workshop GameDev',
          title: 'GameDev & Esports Community Jam',
          slug: 'gamedev-esports-community-jam',
          description: 'Workshop kolaboratif pembuatan game indie dan turnamen esports antar-subkomunitas Festation Bali Chapter.',
          venue_name: 'Workcentral Co-working Space Bali',
          venue_address: 'Jl. Sunset Road No. 88, Seminyak, Bali',
          latitude: -8.691389,
          longitude: 115.168333,
          checkin_radius_meters: 100,
          start_date: '2026-10-05 10:00',
          end_date: '2026-10-05 16:00',
          capacity: 100,
          is_seat_map: false,
          status: 'pending',
          featured_image: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80',
          price_start: 500000
        }
      ];
      localStorage.setItem('festation_events', JSON.stringify(defaultEvents));
    }

    if (!localStorage.getItem('festation_orders')) {
      const defaultOrders = [
        {
          id: 101,
          order_code: 'FEST-2026-8891',
          user_name: 'Budi Santoso',
          user_email: 'budi@gmail.com',
          event_id: 1,
          event_title: 'Indie Sound Collective Fest 2026',
          ticket_name: 'VIP Front Row Pass',
          qty: 1,
          seat_number: 'A-04',
          total_price: 750000,
          payment_status: 'paid',
          qr_code: 'QR-FEST-8891-A04',
          nfc_card_id: 'NFC-TAG-VIP-8891',
          is_used: false,
          checkin_method: null,
          created_at: '2026-06-25 14:20'
        }
      ];
      localStorage.setItem('festation_orders', JSON.stringify(defaultOrders));
    }

    this.state.events = JSON.parse(localStorage.getItem('festation_events'));
    this.state.orders = JSON.parse(localStorage.getItem('festation_orders'));
  },

  setupRoleSwitcher() {
    const roleBtns = document.querySelectorAll('.role-btn');
    roleBtns.forEach(btn => {
      if (btn.dataset.role === this.state.currentUserRole) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }

      btn.addEventListener('click', (e) => {
        const newRole = e.target.dataset.role;
        this.state.currentUserRole = newRole;
        localStorage.setItem('festation_role', newRole);
        
        roleBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        
        this.showToast(`Mode Peran Komunitas: ${newRole.toUpperCase()}`);
        
        if (newRole === 'organizer' && !window.location.pathname.includes('eo-dashboard.html')) {
          window.location.href = 'eo-dashboard.html';
        } else if (newRole === 'admin' && !window.location.pathname.includes('admin-dashboard.html')) {
          window.location.href = 'admin-dashboard.html';
        } else if ((newRole === 'customer' || newRole === 'visitor') && (window.location.pathname.includes('dashboard'))) {
          window.location.href = 'index.html';
        }
      });
    });
  },

  startSSESimulator() {
    setInterval(() => {
      const mockNames = ['Siti Nurhaliza', 'Rizky Febian', 'Amanda Manopo', 'Dewi Lestari', 'Andi Wijaya'];
      const mockTickets = ['VIP Front Row Pass', 'Pass Reguler Komunitas', 'General Access'];
      const randomName = mockNames[Math.floor(Math.random() * mockNames.length)];
      const randomTicket = mockTickets[Math.floor(Math.random() * mockTickets.length)];
      
      const eventMsg = {
        id: Date.now(),
        timestamp: new Date().toLocaleTimeString(),
        type: Math.random() > 0.5 ? 'purchase' : 'checkin',
        title: Math.random() > 0.5 ? 'Registrasi Tiket Anggota' : 'Check-In Peserta Komunitas',
        message: `${randomName} bergabung dalam event ${randomTicket}.`
      };

      this.state.sseLogs.unshift(eventMsg);
      if (this.state.sseLogs.length > 15) this.state.sseLogs.pop();

      window.dispatchEvent(new CustomEvent('festation_sse_update', { detail: eventMsg }));
    }, 8000);
  },

  bindGlobalEvents() {
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const menuWrapper = document.querySelector('.nav-links-wrapper');
    if (menuBtn && menuWrapper) {
      menuBtn.addEventListener('click', () => {
        menuWrapper.classList.toggle('active');
        const icon = menuBtn.querySelector('i');
        if (icon) {
          if (menuWrapper.classList.contains('active')) {
            icon.className = 'ri-close-line';
          } else {
            icon.className = 'ri-menu-4-line';
          }
        }
      });
    }

    document.querySelectorAll('[data-modal-target]').forEach(trigger => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = trigger.getAttribute('data-modal-target');
        const modal = document.getElementById(targetId);
        if (modal) modal.classList.add('active');
      });
    });

    document.querySelectorAll('.modal-close, .modal-overlay-close').forEach(closeBtn => {
      closeBtn.addEventListener('click', () => {
        const activeModal = closeBtn.closest('.modal-overlay');
        if (activeModal) activeModal.classList.remove('active');
      });
    });
  },

  showToast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast';
    const borderCol = type === 'danger' ? 'var(--primary)' : (type==='success'?'var(--accent-lime)':'var(--accent-cyan)');
    toast.style.borderColor = borderCol;
    toast.innerHTML = `
      <i class="ri-notification-3-fill" style="color: ${borderCol}; font-size: 1.2rem;"></i>
      <span>${message}</span>
    `;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(60px)';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  },

  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return Math.round(R * c);
  },

  generateQRCodeSVG(text) {
    return `
      <svg width="150" height="150" viewBox="0 0 100 100" style="background: #fff; padding: 10px; border-radius: 8px;">
        <rect width="100" height="100" fill="#ffffff"/>
        <rect x="5" y="5" width="25" height="25" fill="#06040a" rx="3"/>
        <rect x="9" y="9" width="17" height="17" fill="#ffffff" rx="2"/>
        <rect x="13" y="13" width="9" height="9" fill="#06040a" rx="1"/>

        <rect x="70" y="5" width="25" height="25" fill="#06040a" rx="3"/>
        <rect x="74" y="9" width="17" height="17" fill="#ffffff" rx="2"/>
        <rect x="78" y="13" width="9" height="9" fill="#06040a" rx="1"/>

        <rect x="5" y="70" width="25" height="25" fill="#06040a" rx="3"/>
        <rect x="9" y="74" width="17" height="17" fill="#ffffff" rx="2"/>
        <rect x="13" y="78" width="9" height="9" fill="#06040a" rx="1"/>

        <rect x="35" y="10" width="8" height="8" fill="#06040a"/>
        <rect x="48" y="10" width="8" height="8" fill="#06040a"/>
        <rect x="35" y="25" width="8" height="8" fill="#06040a"/>
        <rect x="55" y="35" width="12" height="12" fill="#06040a"/>
        <rect x="10" y="35" width="8" height="8" fill="#06040a"/>
        <rect x="22" y="45" width="10" height="10" fill="#06040a"/>
        <rect x="75" y="38" width="8" height="18" fill="#06040a"/>
        <rect x="40" y="55" width="18" height="8" fill="#06040a"/>
        <rect x="70" y="70" width="12" height="12" fill="#06040a"/>
        <rect x="40" y="75" width="8" height="15" fill="#06040a"/>
      </svg>
    `;
  }
};

document.addEventListener('DOMContentLoaded', () => {
  FestationApp.init();
});
