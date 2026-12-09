(() => {
  'use strict';

  // =========================================================================
  // CONSTANTS & WORLD CONFIG (100.0 km x 100.0 km)
  // =========================================================================
  const BLOCK_SIZE = 600;
  const GRID_COUNT = 1667; // 1667 x 1667 blocks = 100.02 km x 100.02 km
  const WORLD_SIZE = GRID_COUNT * BLOCK_SIZE;
  const START_BX = 833;
  const START_BY = 833;
  const ROAD_W = 160;
  const SIDEWALK = 28;
  const LANE_OFFSET = 38;
  const METER_PX = 10;
  const ASCII_STEP = 16;

  const DISTRICTS = {
    DOWNTOWN: { name: 'MadDown (Pusat Kota)', color: '#a3e635', accent: '#00f5d4', glyph: ':' },
    METRO:    { name: 'Nomi',                 color: '#facc15', accent: '#3a86ff', glyph: '.' },
    OLDTOWN:  { name: 'Mabu',                 color: '#fb923c', accent: '#ffbe0b', glyph: ';' },
    HARBOR:   { name: 'Runder',               color: '#2dd4bf', accent: '#00bbf9', glyph: ',' },
    SUBURBS:  { name: 'Yumi',                 color: '#f472b6', accent: '#ffbe0b', glyph: '\'' },
    INDUSTRY: { name: 'Yumi',                 color: '#c084fc', accent: '#f43f5e', glyph: '%' },
    PARK:     { name: 'CENTRAL PARK',    color: '#4ade80', accent: '#a3e635', glyph: '^' },
    LAKE:     { name: 'DANAU EMERALD',   color: '#0ea5e9', accent: '#38bdf8', glyph: '≈' },
    FOREST:   { name: 'HUTAN PINUS',     color: '#16a34a', accent: '#4ade80', glyph: '▲' },
    BEACH:    { name: 'PANTAI EMAS',     color: '#fde047', accent: '#fb923c', glyph: '.' },
    OCEAN:    { name: 'EASTERN OCEAN',   color: '#38bdf8', accent: '#00f5d4', glyph: '~' }
  };

  const ASCII_SIGNS = [
    '[STUDIO]', '{TOWER}', '(PLAZA*)', '[OFFICE]', '(LOFT)',
    '[GALLERY]', '{ARCHIVE}', '[DEPOT#]', '(CLUB*)', '[TECH!]'
  ];

  const VEHICLE_TYPES = [
    { type: 'SPORTS', label: '[#==#]',   w: 46, h: 24, maxSpd: 440, accel: 290, turn: 2.35, price: 900, colors: ['#ff2a85', '#00f5d4', '#ffbe0b'] },
    { type: 'SEDAN',  label: '{*||*}',   w: 44, h: 24, maxSpd: 350, accel: 240, turn: 2.15, price: 300, colors: ['#3a86ff', '#38ef7d', '#e2e8f0'] },
    { type: 'TAXI',   label: '{TAXI$}',  w: 44, h: 24, maxSpd: 365, accel: 250, turn: 2.25, price: 350, colors: ['#ffbe0b'] },
    { type: 'MUSCLE', label: '(O==O)',   w: 48, h: 26, maxSpd: 410, accel: 275, turn: 2.15, price: 600, colors: ['#f43f5e', '#a855f7', '#ff7b00'] },
    { type: 'TRUCK',  label: '[CARGO#]', w: 58, h: 28, maxSpd: 290, accel: 190, turn: 1.85, price: 500, colors: ['#fb923c', '#22c55e', '#94a3b8'] },
    { type: 'POLICE',    label: '<#911!>',    w: 46, h: 24, maxSpd: 430, accel: 285, turn: 2.30, price: 0, colors: ['#e2e8f0'] },
    { type: 'FIRETRUCK', label: '[DAMKAR#]',   w: 56, h: 28, maxSpd: 360, accel: 230, turn: 1.95, price: 0, colors: ['#ef4444'] },
    { type: 'AMBULANCE', label: '[AMBULAN+]',  w: 50, h: 26, maxSpd: 400, accel: 265, turn: 2.20, price: 0, colors: ['#f8fafc'] }
  ];

  const WEAPONS = {
    FIST:    { id: 'FIST',    name: 'Tangan Kosong', dmg: 25, cd: 0.35, range: 42,   speed: 0,    spread: 0,    pellets: 1, char: '*', col: '#ffbe0b', price: 0 },
    PISTOL:  { id: 'PISTOL',  name: 'Pistol 1933',   dmg: 35, cd: 0.28, range: 580,  speed: 900,  spread: 0.04, pellets: 1, char: '•', col: '#facc15', price: 150, ammoPack: 36 },
    SHOTGUN: { id: 'SHOTGUN', name: 'Shotgun',       dmg: 22, cd: 0.65, range: 360,  speed: 820,  spread: 0.24, pellets: 5, char: '*', col: '#fb923c', price: 350, ammoPack: 24 },
    AK47:    { id: 'AK47',    name: 'AK-47',         dmg: 28, cd: 0.11, range: 680,  speed: 1050, spread: 0.07, pellets: 1, char: '-', col: '#00f5d4', price: 550, ammoPack: 90 },
    SNIPER:  { id: 'SNIPER',  name: 'Sniper Rifle',  dmg: 95, cd: 0.90, range: 1250, speed: 1650, spread: 0.00, pellets: 1, char: '>', col: '#ff2a85', price: 800, ammoPack: 15 }
  };
  const WEAPON_ORDER = ['FIST', 'PISTOL', 'SHOTGUN', 'AK47', 'SNIPER'];

  const NPC_ROLES = [
    { role: 'Pebisnis',   ascii: '👨‍💼', color: '#38bdf8' },
    { role: 'Eksekutif',  ascii: '👩‍💼', color: '#38bdf8' },
    { role: 'Ilmuwan',    ascii: '👨‍🔬', color: '#00f5d4' },
    { role: 'Peneliti',   ascii: '👩‍🔬', color: '#00f5d4' },
    { role: 'Programmer', ascii: '👨‍💻', color: '#a3e635' },
    { role: 'Hacker',     ascii: '👩‍💻', color: '#a3e635' },
    { role: 'Petani',     ascii: '👨‍🌾', color: '#4ade80' },
    { role: 'Pekebun',    ascii: '👩‍🌾', color: '#4ade80' },
    { role: 'Guru',       ascii: '👨‍🏫', color: '#facc15' },
    { role: 'Dosen',      ascii: '👩‍🏫', color: '#facc15' },
    { role: 'Hakim',      ascii: '👨‍⚖️', color: '#e2e8f0' },
    { role: 'Jaksa',      ascii: '👩‍⚖️', color: '#e2e8f0' },
    { role: 'Mahasiswa',  ascii: '👨‍🎓', color: '#60a5fa' },
    { role: 'Mahasiswi',  ascii: '👩‍🎓', color: '#60a5fa' },
    { role: 'Pekerja',    ascii: '👨‍🏭', color: '#fb923c' },
    { role: 'Teknisi',    ascii: '👩‍🏭', color: '#fb923c' },
    { role: 'Montir',     ascii: '👨‍🔧', color: '#f97316' },
    { role: 'Mekanik',    ascii: '👩‍🔧', color: '#f97316' },
    { role: 'Dokter',     ascii: '👨‍⚕️', color: '#f43f5e' },
    { role: 'Perawat',    ascii: '👩‍⚕️', color: '#f43f5e' },
    { role: 'Koki',       ascii: '👨‍🍳', color: '#fbbf24' },
    { role: 'Chef',       ascii: '👩‍🍳', color: '#fbbf24' },
    { role: 'Penyanyi',   ascii: '👨‍🎤', color: '#c084fc' },
    { role: 'Musisi',     ascii: '👩‍🎤', color: '#c084fc' },
    { role: 'Detektif',   ascii: '🕵️‍♂️', color: '#94a3b8' },
    { role: 'Agen',       ascii: '🕵️‍♀️', color: '#94a3b8' },
    { role: 'Penjaga',    ascii: '💂‍♂️', color: '#ef4444' },
    { role: 'Satpam',     ascii: '💂‍♀️', color: '#ef4444' },
    { role: 'Konstruksi', ascii: '👷', color: '#f59e0b' },
    { role: 'Arsitek',    ascii: '👷‍♀️', color: '#f59e0b' },
    { role: 'Pilot',      ascii: '👨‍✈️', color: '#38bdf8' },
    { role: 'Kapten',     ascii: '👩‍✈️', color: '#38bdf8' },
    { role: 'Warga',      ascii: '🧑‍🍼', color: '#4ade80' },
    { role: 'Ibu',        ascii: '🤱', color: '#f472b6' },
    { role: 'Warga',      ascii: '🤰', color: '#f472b6' },
    { role: 'Warga',      ascii: '🧕', color: '#a78bfa' },
    { role: 'Polisi',     ascii: '👮‍♂️', color: '#ff2a85' },
    { role: 'Polwan',     ascii: '👮‍♀️', color: '#ff2a85' }
  ];

  const FIRST_NAMES = [
    'Adi', 'Budi', 'Citra', 'Dian', 'Eko', 'Fajar', 'Gita', 'Hadi', 'Indra', 'Joko',
    'Kira', 'Lina', 'Maya', 'Nadia', 'Oka', 'Putra', 'Qori', 'Raka', 'Siti', 'Tono',
    'Umar', 'Vina', 'Wawan', 'Xena', 'Yudi', 'Zaki', 'Arif', 'Bagas', 'Clara', 'Darma',
    'Elena', 'Farhan', 'Galih', 'Hendra', 'Intan', 'Johan'
  ];
  const LAST_NAMES = [
    'Pratama', 'Wijaya', 'Santoso', 'Kusuma', 'Saputra', 'Permata', 'Nugroho', 'Hidayat', 'Maulana', 'Putri',
    'Setiawan', 'Rahayu', 'Gunawan', 'Lestari', 'Susanto', 'Hartono', 'Purnama', 'Surya', 'Kurnia', 'Utama',
    'Firmansyah', 'Anggara', 'Wibowo', 'Kartika', 'Ningsih', 'Ramadhan', 'Salim', 'Tanjung', 'Siregar', 'Halim',
    'Baskara', 'Cahyono', 'Damayanti', 'Effendi', 'Fauzan', 'Ginting'
  ];

  const FOOD_ITEMS = [
    { name: 'Nasi Goreng Spesial', price: 15, hp: 35, hunger: 45, stamina: 15 },
    { name: 'Burger Klasik 1933',  price: 25, hp: 50, hunger: 65, stamina: 20 },
    { name: 'Kopi Tubruk Hangat',  price: 12, hp: 10, hunger: 15, stamina: 70 },
    { name: 'Sate Madura Mantap',  price: 20, hp: 40, hunger: 50, stamina: 25 }
  ];

  const WEATHERS = [
    { id: 'CLEAR', label: '☀ CERAH',       tint: null },
    { id: 'WINDY', label: '💨 BERANGIN',   tint: 'rgba(200, 220, 255, 0.04)' },
    { id: 'RAIN',  label: '🌧 HUJAN',      tint: 'rgba(10, 25, 55, 0.22)' },
    { id: 'STORM', label: '⛈ BADAI PETIR', tint: 'rgba(6, 12, 32, 0.36)' },
    { id: 'FOG',   label: '🌫 KABUT',      tint: 'rgba(180, 195, 215, 0.16)' }
  ];

  const VENUE_TEMPLATES = [
    { kind: 'FOOD',    label: 'WARUNG (*)',     sign: '[WARUNG*]', keeper: '👨‍🍳 Pak Slamet',  color: '#facc15', ascii: '[*]' },
    { kind: 'CAFE',    label: 'CAFE 1933 (!)',  sign: '[CAFE!]',   keeper: '👩‍🍳 Nona Clara',  color: '#fb923c', ascii: '[!]' },
    { kind: 'MART',    label: 'TOKO 24H ($)',   sign: '[MART$]',   keeper: '👨‍💼 Koh Hendra',  color: '#4ade80', ascii: '[$]' },
    { kind: 'BANK',    label: 'BANK KOTA {B}',  sign: '{BANK$}',   keeper: '👩‍💼 Teller Budi', color: '#38bdf8', ascii: '{B}' },
    { kind: 'HOTEL',   label: 'HOTEL [H]',      sign: '[HOTEL]',   keeper: '👩‍💼 Resepsionis', color: '#c084fc', ascii: '[H]' },
    { kind: 'CLINIC',  label: 'KLINIK (+)',     sign: '(KLINIK)',  keeper: '👨‍⚕️ Dokter Surya',color: '#ff2a85', ascii: '(+)' },
    { kind: 'GARAGE',  label: 'BENGKEL {#}',    sign: '{BENGKEL}', keeper: '👨‍🔧 Montir Jaya', color: '#00f5d4', ascii: '{#}' },
    { kind: 'GUNSHOP', label: 'TOKO SENJATA',   sign: '[SENJATA]', keeper: '💂‍♂️ Armorer Bram',color: '#f43f5e', ascii: '[W]' },
    { kind: 'DEALER',  label: 'TOKO MOBIL',     sign: '{DEALER}',  keeper: '👨‍💼 Bos Reyhan',  color: '#38bdf8', ascii: '[M]' },
    { kind: 'CAREER',     label: 'KANTOR PROFESI',   sign: '[PROFESI]', keeper: '👩‍💼 Bu Rina HRD',   color: '#f3d678', ascii: '[P]' },
    { kind: 'OFFICE_BIZ', label: 'KANTOR KORPORAT',  sign: '[KORPORAT]',keeper: '👨‍💼 Dir. Hartono',  color: '#38bdf8', ascii: '[K]' },
    { kind: 'OFFICE_TECH',label: 'PUSAT RISET & IT', sign: '[LAB-IT]',  keeper: '👩‍🔬 Prof. Nadia',   color: '#00f5d4', ascii: '[T]' },
    { kind: 'OFFICE_LAW', label: 'BALAI HUKUM & POS',sign: '[HUKUM]',   keeper: '👨‍⚖️ Hakim Wijaya',  color: '#e2e8f0', ascii: '[H]' },
    { kind: 'OFFICE_ART', label: 'STUDIO KREATIF',   sign: '[STUDIO]',  keeper: '👩‍🎤 Diva Laras',    color: '#c084fc', ascii: '[S]' },
    { kind: 'TAXI_HQ',    label: 'KANTOR TAKSI',     sign: '[TAXI-HQ]', keeper: '👨‍✈️ Pak Anton Taksi',color: '#ffbe0b', ascii: '[TX]' },
    { kind: 'POLICE_HQ',  label: 'KANTOR POLISI',    sign: '[POLISI]',  keeper: '👮‍♂️ Komandan Budi', color: '#3a86ff', ascii: '[911]' },
    { kind: 'FIRE_HQ',    label: 'KANTOR DAMKAR',    sign: '[DAMKAR]',  keeper: '👨‍🚒 Kapten Damkar', color: '#ef4444', ascii: '[🔥]' },
    { kind: 'MEDIC_HQ',   label: 'KANTOR AMBULAN',   sign: '[AMBULAN]', keeper: '👩‍⚕️ Dr. Sari UGD',  color: '#f43f5e', ascii: '[+]' },
    { kind: 'HOUSE',      label: 'RUMAH HUNIAN',     sign: '[RUMAH]',   keeper: '🏡 Properti Pribadi', color: '#4ade80', ascii: '[🏠]', price: 650 }
  ];

  const PROFESSIONS = [
    { id: 1,  title: 'Pebisnis',           salary: 120, m: '👨‍💼', f: '👩‍💼' },
    { id: 2,  title: 'Dokter Umum',        salary: 150, m: '👨‍⚕️', f: '👩‍⚕️' },
    { id: 3,  title: 'Polisi Patroli',     salary: 130, m: '👮‍♂️', f: '👮‍♀️' },
    { id: 4,  title: 'Koki Restoran',      salary: 95,  m: '👨‍🍳', f: '👩‍🍳' },
    { id: 5,  title: 'Ilmuwan Kota',       salary: 145, m: '👨‍🔬', f: '👩‍🔬' },
    { id: 6,  title: 'Programmer',         salary: 140, m: '👨‍💻', f: '👩‍💻' },
    { id: 7,  title: 'Guru Sekolah',       salary: 90,  m: '👨‍🏫', f: '👩‍🏫' },
    { id: 8,  title: 'Hakim Agung',        salary: 165, m: '👨‍⚖️', f: '👩‍⚖️' },
    { id: 9,  title: 'Petani Modern',      salary: 80,  m: '👨‍🌾', f: '👩‍🌾' },
    { id: 10, title: 'Montir Bengkel',     salary: 95,  m: '👨‍🔧', f: '👩‍🔧' },
    { id: 11, title: 'Pekerja Pabrik',     salary: 85,  m: '👨‍🏭', f: '👩‍🏭' },
    { id: 12, title: 'Penyanyi Jazz',      salary: 115, m: '👨‍🎤', f: '👩‍🎤' },
    { id: 13, title: 'Detektif Swasta',    salary: 135, m: '🕵️‍♂️', f: '🕵️‍♀️' },
    { id: 14, title: 'Penjaga Keamanan',   salary: 90,  m: '💂‍♂️', f: '💂‍♀️' },
    { id: 15, title: 'Arsitek Gedung',     salary: 130, m: '👷',  f: '👷‍♀️' },
    { id: 16, title: 'Pilot Udara',        salary: 160, m: '👨‍✈️', f: '👩‍✈️' },
    { id: 17, title: 'Seniman Lukis',      salary: 100, m: '👨‍🎨', f: '👩‍🎨' },
    { id: 18, title: 'Astronot Riset',     salary: 180, m: '👨‍🚀', f: '👩‍🚀' },
    { id: 19, title: 'Pemadam Kebakaran',  salary: 125, m: '👨‍🚒', f: '👩‍🚒' },
    { id: 20, title: 'Peneliti Kampus',    salary: 105, m: '👨‍🎓', f: '👩‍🎓' },
    { id: 21, title: 'Pengacara',          salary: 155, m: '👨‍⚖️', f: '👩‍⚖️' },
    { id: 22, title: 'Akuntan Bank',       salary: 125, m: '👨‍💼', f: '👩‍💼' },
    { id: 23, title: 'Barista Cafe 1933',  salary: 85,  m: '👨‍🍳', f: '👩‍🍳' },
    { id: 24, title: 'Jurnalis Gazette',   salary: 110, m: '🕵️‍♂️', f: '🕵️‍♀️' },
    { id: 25, title: 'Perawat Klinik',     salary: 105, m: '👨‍⚕️', f: '👩‍⚕️' },
    { id: 26, title: 'Apoteker',           salary: 120, m: '👨‍🔬', f: '👩‍🔬' },
    { id: 27, title: 'Insinyur Sipil',     salary: 135, m: '👷',  f: '👷‍♀️' },
    { id: 28, title: 'Teknisi Listrik',    salary: 105, m: '👨‍🔧', f: '👩‍🔧' },
    { id: 29, title: 'Sopir Taksi',        salary: 90,  m: '👨‍✈️', f: '👩‍✈️' },
    { id: 30, title: 'Kurir Ekspres',      salary: 85,  m: '👨‍🏭', f: '👩‍🏭' },
    { id: 31, title: 'Direktur Bank',      salary: 175, m: '👨‍💼', f: '👩‍💼' },
    { id: 32, title: 'Kasir Toko 24H',     salary: 80,  m: '👨‍💻', f: '👩‍💻' },
    { id: 33, title: 'Musisi Orkestra',    salary: 120, m: '👨‍🎤', f: '👩‍🎤' },
    { id: 34, title: 'Pelatih Atletik',    salary: 100, m: '🏃‍♂️', f: '🏃‍♀️' },
    { id: 35, title: 'Penyelam Pelabuhan', salary: 115, m: '🏊‍♂️', f: '🏊‍♀️' },
    { id: 36, title: 'Nahkoda Kapal',      salary: 150, m: '👨‍✈️', f: '👩‍✈️' },
    { id: 37, title: 'Tukang Kebun',       salary: 75,  m: '👨‍🌾', f: '👩‍🌾' },
    { id: 38, title: 'Penjaga Mercusuar',  salary: 95,  m: '💂‍♂️', f: '💂‍♀️' },
    { id: 39, title: 'Dosen Senior',       salary: 135, m: '👨‍🏫', f: '👩‍🏫' },
    { id: 40, title: 'Fotografer Kota',    salary: 105, m: '👨‍🎨', f: '👩‍🎨' },
    { id: 41, title: 'Ahli Meteorologi',   salary: 130, m: '👨‍🔬', f: '👩‍🔬' },
    { id: 42, title: 'Spesialis Cyber',    salary: 155, m: '👨‍💻', f: '👩‍💻' },
    { id: 43, title: 'Agen Rahasia',       salary: 170, m: '🕵️‍♂️', f: '🕵️‍♀️' },
    { id: 44, title: 'Kepala Stasiun',     salary: 130, m: '👨‍✈️', f: '👩‍✈️' },
    { id: 45, title: 'Pedagang Pasar',     salary: 90,  m: '👨‍🌾', f: '👩‍🌾' },
    { id: 46, title: 'Desainer Busana',    salary: 125, m: '👨‍🎨', f: '👩‍🎨' },
    { id: 47, title: 'Ahli Bedah',         salary: 185, m: '👨‍⚕️', f: '👩‍⚕️' },
    { id: 48, title: 'Rektor Akademi',     salary: 165, m: '👨‍🏫', f: '👩‍🏫' },
    { id: 49, title: 'Master Chef',        salary: 140, m: '👨‍🍳', f: '👩‍🍳' },
    { id: 50, title: 'Taipan Properti',    salary: 200, m: '👨‍💼', f: '👩‍💼' }
  ];

  // =========================================================================
  // 1,000-CHOICE DYNAMIC DIALOGUE ENGINE (25 Topics x 10 Tones x 4 Contexts)
  // =========================================================================
  const D_TOPICS = [
    'cuaca hari ini', 'lalu lintas kota', 'warung nasi goreng', 'toko senjata baru', 'dealer mobil klasik',
    'berita koran 1933', 'patroli polisi', 'proyek gedung tinggi', 'musik jazz malam', 'pelabuhan timur',
    'kopi tubruk hangat', 'pasar kota tua', 'harga bensin', 'lampu neon distrik', 'balapan liar',
    'keamanan lingkungan', 'peluang kerja sampingan', 'sejarah MadGrandcity', 'taman pusat kota', 'klinik 24 jam',
    'bengkel cat ulang', 'hotel klasik', 'bank sentral', 'angin malam', 'reputasi jalanan'
  ];
  const D_TONES = [
    { tag: 'Ramah',    prefix: 'Tanya baik-baik soal',     rep: 2,  cash: 0,  mood: 'FRIENDLY', reply: 'Wah, senang sekali ada yang menanyakan' },
    { tag: 'Bercanda', prefix: 'Lempar lelucon tentang',   rep: 4,  cash: 12, mood: 'FRIENDLY', reply: 'Haha! Kamu lucu juga ya bahas' },
    { tag: 'Serius',   prefix: 'Diskusi serius mengenai',  rep: 3,  cash: 0,  mood: 'NEUTRAL',  reply: 'Hmm, menurut pengamatanku tentang' },
    { tag: 'Penasaran',prefix: 'Korek informasi rahasia',  rep: 1,  cash: 18, mood: 'FRIENDLY', reply: 'Ssst, jangan bilang siapa-siapa soal' },
    { tag: 'Memuji',   prefix: 'Puji keahliannya terkait', rep: 5,  cash: 22, mood: 'FRIENDLY', reply: 'Terima kasih banyak! Soal' },
    { tag: 'Mengeluh', prefix: 'Curhat panjang soal',      rep: 2,  cash: 5,  mood: 'NEUTRAL',  reply: 'Iya sih, aku juga merasakan hal sama soal' },
    { tag: 'Menawar',  prefix: 'Tawarkan kerja sama soal', rep: 3,  cash: 30, mood: 'FRIENDLY', reply: 'Menarik! Ini sedikit uang muka buat urusan' },
    { tag: 'Sombong',  prefix: 'Pamer pengalaman tentang', rep: -1, cash: 0,  mood: 'NEUTRAL',  reply: 'Halah, jangan sok tahu soal' },
    { tag: 'Tantang',  prefix: 'Tantang debat panas soal', rep: -2, cash: 0,  mood: 'ANGRY',    reply: 'Hei! Jaga bicaramu kalau menyangkut' },
    { tag: 'Sindir',   prefix: 'Sindir tajam mengenai',    rep: -3, cash: 0,  mood: 'ANGRY',    reply: 'Apa maksudmu menyindir diriku soal' }
  ];
  const D_CONTEXTS = [
    'di sekitar distrik ini',
    'untuk warga MadGrandcity',
    'yang sedang ramai dibicarakan',
    'sebelum hari berubah malam'
  ];

  function getDialogueChoice(id) {
    const idx = ((id % 1000) + 1000) % 1000;
    const topicIdx = idx % 25;
    const toneIdx = Math.floor(idx / 25) % 10;
    const ctxIdx = Math.floor(idx / 250) % 4;

    const topic = D_TOPICS[topicIdx];
    const tone = D_TONES[toneIdx];
    const ctxStr = D_CONTEXTS[ctxIdx];

    return {
      id: idx,
      prompt: `${tone.prefix} ${topic} ${ctxStr}`,
      reply: `"${tone.reply} ${topic} ${ctxStr}. Sebagai ${'{ROLE}'}, aku tahu betul situasinya!"`,
      rep: tone.rep,
      cash: tone.cash,
      mood: tone.mood
    };
  }

  // =========================================================================
  // SEEDED PRNG
  // =========================================================================
  function mulberry32(a) {
    return function () {
      let t = a += 0x6D2B79F5;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hash2D(x, y) {
    let h = (x * 374761393 + y * 668265263) ^ 0x5bf03635;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }

  // Security & Anti-Exploit Utilities (GitHub-Safe Static Hardening)
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeName(raw) {
    const cleaned = String(raw || '').replace(/[^a-zA-Z0-9 _.-]/g, '').trim().slice(0, 18);
    return cleaned || 'Bintang';
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, Number.isFinite(v) ? v : lo));
  }

  function fnv1a(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16);
  }

  Object.freeze(DISTRICTS);
  Object.freeze(WEAPONS);
  Object.freeze(VEHICLE_TYPES);
  Object.freeze(FOOD_ITEMS);
  Object.freeze(VENUE_TEMPLATES);
  Object.freeze(PROFESSIONS);

  // =========================================================================
  // WEB AUDIO SYNTHESIZER
  // =========================================================================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.engineOsc = null;
      this.engineGain = null;
      this.lastStep = 0;
      this.lastSiren = 0;
    }

    unlock() {
      if (!this.enabled) return;
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          this.ctx = new AC();
        }
        if (this.ctx.state === 'suspended') this.ctx.resume();
        if (!this.engineOsc && this.ctx) {
          this.engineOsc = this.ctx.createOscillator();
          this.engineGain = this.ctx.createGain();
          this.engineOsc.type = 'sawtooth';
          this.engineOsc.frequency.value = 55;
          this.engineGain.gain.value = 0;
          this.engineOsc.connect(this.engineGain);
          this.engineGain.connect(this.ctx.destination);
          this.engineOsc.start();
        }
      } catch (_) {}
    }

    toggle() {
      this.enabled = !this.enabled;
      if (!this.enabled && this.engineGain && this.ctx) {
        this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      }
      return this.enabled;
    }

    tone(freq, dur, type = 'sine', vol = 0.12, slideTo = null) {
      if (!this.enabled || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + dur);
      } catch (_) {}
    }

    playStep() {
      const now = performance.now();
      if (now - this.lastStep < 260) return;
      this.lastStep = now;
      this.tone(110 + Math.random() * 25, 0.05, 'triangle', 0.04, 60);
    }

    playHorn() {
      this.tone(330, 0.22, 'sawtooth', 0.12);
      this.tone(415, 0.22, 'sawtooth', 0.10);
    }

    playDoor() {
      this.tone(240, 0.08, 'square', 0.09, 140);
      setTimeout(() => this.tone(360, 0.07, 'triangle', 0.08, 480), 60);
    }

    playEat() {
      this.tone(420, 0.08, 'triangle', 0.12, 580);
      setTimeout(() => this.tone(620, 0.12, 'sine', 0.12, 880), 80);
    }

    playCash() {
      this.tone(784, 0.09, 'sine', 0.12);
      setTimeout(() => this.tone(1046, 0.16, 'sine', 0.13), 80);
    }

    playCrash(intensity = 1) {
      const v = Math.min(0.22, 0.07 + intensity * 0.12);
      this.tone(130, 0.18, 'sawtooth', v, 38);
      this.tone(90, 0.22, 'square', v * 0.8, 30);
    }

    playThunder() {
      this.tone(75, 0.65, 'sawtooth', 0.16, 26);
      setTimeout(() => this.tone(55, 0.8, 'triangle', 0.14, 22), 120);
    }

    playShoot(wId) {
      if (wId === 'FIST') { this.tone(190, 0.1, 'sawtooth', 0.12, 65); return; }
      if (wId === 'PISTOL') this.tone(420, 0.10, 'square', 0.14, 90);
      else if (wId === 'SHOTGUN') { this.tone(180, 0.22, 'sawtooth', 0.18, 40); this.tone(120, 0.25, 'square', 0.14, 32); }
      else if (wId === 'AK47') this.tone(340, 0.08, 'sawtooth', 0.13, 80);
      else if (wId === 'SNIPER') this.tone(620, 0.26, 'sawtooth', 0.18, 45);
    }

    playSocialGood() {
      this.tone(523, 0.08, 'sine', 0.1);
      setTimeout(() => this.tone(659, 0.12, 'sine', 0.1), 70);
    }

    playSocialBad() {
      this.tone(260, 0.12, 'sawtooth', 0.1, 150);
    }

    updateEngine(driving, speedRatio) {
      if (!this.ctx || !this.engineGain || !this.engineOsc) return;
      try {
        const now = this.ctx.currentTime;
        if (!this.enabled || !driving) {
          this.engineGain.gain.setTargetAtTime(0, now, 0.06);
        } else {
          const freq = 48 + Math.min(1.4, Math.abs(speedRatio)) * 115;
          const vol = 0.025 + Math.min(1, Math.abs(speedRatio)) * 0.035;
          this.engineOsc.frequency.setTargetAtTime(freq, now, 0.05);
          this.engineGain.gain.setTargetAtTime(vol, now, 0.05);
        }
      } catch (_) {}
    }

    updateSiren(wantedLevel) {
      if (!this.enabled || wantedLevel <= 0 || !this.ctx) return;
      const now = performance.now();
      if (now - this.lastSiren < 900) return;
      this.lastSiren = now;
      this.tone(620, 0.35, 'sine', 0.05, 860);
      setTimeout(() => this.tone(860, 0.35, 'sine', 0.05, 620), 360);
    }
  }

  const sfx = new SoundEngine();

  // =========================================================================
  // WORLD GENERATION (Doors Synced Directly to Real Buildings!)
  // =========================================================================
  const blockCache = new Map();
  let policeStationDoor = { x: START_BX * BLOCK_SIZE + 140, y: (START_BY - 1) * BLOCK_SIZE + 100 };

  function getDistrictType(bx, by) {
    const nx = bx / GRID_COUNT;
    const ny = by / GRID_COUNT;
    if (nx >= 0.94 || ny >= 0.94) return 'OCEAN';
    if (nx >= 0.90 || ny >= 0.90) return 'BEACH';
    if (nx >= 0.28 && nx <= 0.36 && ny >= 0.42 && ny <= 0.52) return 'LAKE';
    if (nx >= 0.04 && nx <= 0.18 && ny >= 0.06 && ny <= 0.28) return 'FOREST';
    if ((nx >= 0.44 && nx <= 0.47 && ny >= 0.44 && ny <= 0.47) || (nx >= 0.56 && nx <= 0.62 && ny >= 0.20 && ny <= 0.26)) return 'PARK';
    if (nx >= 0.36 && nx <= 0.64 && ny >= 0.36 && ny <= 0.64) return 'DOWNTOWN';
    if (nx >= 0.24 && nx <= 0.76 && ny >= 0.08 && ny <= 0.36) return 'METRO';
    if (nx >= 0.06 && nx <= 0.36 && ny >= 0.30 && ny <= 0.72) return 'OLDTOWN';
    if (nx >= 0.64 && nx <= 0.90 && ny >= 0.40 && ny <= 0.90) return 'HARBOR';
    if (nx >= 0.08 && nx <= 0.64 && ny >= 0.64 && ny <= 0.90) return 'SUBURBS';
    return 'INDUSTRY';
  }

  function getBlock(bx, by) {
    if (bx < 0 || by < 0 || bx >= GRID_COUNT || by >= GRID_COUNT) return null;
    const key = `${bx},${by}`;
    const cached = blockCache.get(key);
    if (cached) return cached;

    const distKey = getDistrictType(bx, by);
    const dist = DISTRICTS[distKey];
    const rng = mulberry32(hash2D(bx + 17, by + 31));
    const x = bx * BLOCK_SIZE;
    const y = by * BLOCK_SIZE;
    const innerX = x + ROAD_W / 2 + SIDEWALK;
    const innerY = y + ROAD_W / 2 + SIDEWALK;
    const innerW = BLOCK_SIZE - ROAD_W - SIDEWALK * 2;
    const innerH = BLOCK_SIZE - ROAD_W - SIDEWALK * 2;
    const buildings = [];
    const blockVenues = [];

    if (distKey !== 'OCEAN' && distKey !== 'PARK' && distKey !== 'LAKE' && distKey !== 'FOREST' && distKey !== 'BEACH') {
      const isStartBlock = ((bx === START_BX && (by === START_BY || by === START_BY - 1)) || (bx === START_BX - 1 && by === START_BY));
      const splitX = isStartBlock ? true : rng() > 0.35;
      const splitY = isStartBlock ? true : rng() > 0.35;
      const pad = 16;

      const rects = [];
      if (splitX && splitY) {
        const hw = (innerW - pad) / 2;
        const hh = (innerH - pad) / 2;
        rects.push(
          { x: innerX, y: innerY, w: hw, h: hh },
          { x: innerX + hw + pad, y: innerY, w: hw, h: hh },
          { x: innerX, y: innerY + hh + pad, w: hw, h: hh },
          { x: innerX + hw + pad, y: innerY + hh + pad, w: hw, h: hh }
        );
      } else if (splitX) {
        const hw = (innerW - pad) / 2;
        rects.push(
          { x: innerX, y: innerY, w: hw, h: innerH },
          { x: innerX + hw + pad, y: innerY, w: hw, h: innerH }
        );
      } else {
        rects.push({ x: innerX + 10, y: innerY + 10, w: innerW - 20, h: innerH - 20 });
      }

      const palette = [dist.color, dist.accent, '#a3e635', '#facc15', '#fb923c', '#38bdf8', '#c084fc'];
      for (let i = 0; i < rects.length; i++) {
        const r = rects[i];
        if (!isStartBlock && rng() < 0.12 && buildings.length > 0) continue;
        const bCol = palette[Math.floor(rng() * palette.length)];
        const sign = ASCII_SIGNS[Math.floor(rng() * ASCII_SIGNS.length)];
        const height = distKey === 'DOWNTOWN' ? (0.14 + rng() * 0.16) : (0.06 + rng() * 0.10);
        const heightPx = distKey === 'DOWNTOWN' ? (160 + rng() * 140) : (95 + rng() * 90);
        buildings.push({
          x: r.x, y: r.y, w: r.w, h: r.h,
          color: bCol, sign, height, heightPx,
          seed: Math.floor(rng() * 9999)
        });
      }

      const getDoorPos = (b) => {
        if (b.y + b.h >= innerY + innerH - 4) return { x: b.x + b.w / 2, y: b.y + b.h + 14 };
        if (b.y <= innerY + 4) return { x: b.x + b.w / 2, y: b.y - 14 };
        if (b.x <= innerX + 4) return { x: b.x - 14, y: b.y + b.h / 2 };
        return { x: b.x + b.w + 14, y: b.y + b.h / 2 };
      };

      if (bx === START_BX && by === START_BY && buildings.length >= 4) {
        const startKinds = ['GUNSHOP', 'DEALER', 'CAREER', 'FOOD'];
        startKinds.forEach((kind, idx) => {
          const b = buildings[idx];
          const tmpl = VENUE_TEMPLATES.find(t => t.kind === kind);
          b.sign = tmpl.sign; b.color = tmpl.color;
          const dp = getDoorPos(b);
          blockVenues.push({ id: `v_start_${kind}`, ...tmpl, x: dp.x, y: dp.y });
        });
      } else if (bx === START_BX && by === START_BY - 1 && buildings.length >= 4) {
        const hqKinds = ['TAXI_HQ', 'POLICE_HQ', 'FIRE_HQ', 'MEDIC_HQ'];
        hqKinds.forEach((kind, idx) => {
          const b = buildings[idx];
          const tmpl = VENUE_TEMPLATES.find(t => t.kind === kind);
          b.sign = tmpl.sign; b.color = tmpl.color;
          const dp = getDoorPos(b);
          blockVenues.push({ id: `v_hq_${kind}`, ...tmpl, x: dp.x, y: dp.y });
          if (kind === 'POLICE_HQ') policeStationDoor = { x: dp.x, y: dp.y };
        });
      } else if (bx === START_BX - 1 && by === START_BY && buildings.length >= 2) {
        const houseTmpl = VENUE_TEMPLATES.find(t => t.kind === 'HOUSE');
        const b = buildings[0];
        b.sign = houseTmpl.sign; b.color = houseTmpl.color;
        const dp = getDoorPos(b);
        blockVenues.push({ id: 'v_house_start', ...houseTmpl, x: dp.x, y: dp.y });
      } else {
        const count = Math.min(buildings.length, rng() < 0.65 ? 2 : 1);
        for (let vi = 0; vi < count; vi++) {
          const b = buildings[vi];
          const tmpl = VENUE_TEMPLATES[Math.floor(rng() * VENUE_TEMPLATES.length)];
          b.sign = tmpl.sign;
          b.color = tmpl.color;
          const dp = getDoorPos(b);
          blockVenues.push({
            id: `v_${bx}_${by}_${vi}`,
            ...tmpl,
            x: dp.x,
            y: dp.y
          });
        }
      }
    }

    const blk = { bx, by, x, y, distKey, dist, buildings, venues: blockVenues };
    if (blockCache.size > 1200) {
      for (const [k, v] of blockCache) {
        if (!v.buildings.some(b => b.onFire)) { blockCache.delete(k); break; }
      }
    }
    blockCache.set(key, blk);
    return blk;
  }

  function getVenuesNear(px, py, radius = 1400) {
    const minBx = Math.max(0, Math.floor((px - radius) / BLOCK_SIZE));
    const maxBx = Math.min(GRID_COUNT - 1, Math.floor((px + radius) / BLOCK_SIZE));
    const minBy = Math.max(0, Math.floor((py - radius) / BLOCK_SIZE));
    const maxBy = Math.min(GRID_COUNT - 1, Math.floor((py + radius) / BLOCK_SIZE));
    const out = [];
    for (let by = minBy; by <= maxBy; by++) {
      for (let bx = minBx; bx <= maxBx; bx++) {
        const blk = getBlock(bx, by);
        if (blk && blk.venues.length) out.push(...blk.venues);
      }
    }
    return out;
  }

  function initWorld() {
    blockCache.clear();
    getBlock(START_BX, START_BY);
    getBlock(START_BX, START_BY - 1);
    getBlock(START_BX - 1, START_BY);
  }

  // =========================================================================
  // COLLISION & RAYCASTING HELPERS
  // =========================================================================
  function isWater(x, y) {
    const bx = Math.floor(x / BLOCK_SIZE);
    const by = Math.floor(y / BLOCK_SIZE);
    if (bx < 0 || by < 0 || bx >= GRID_COUNT || by >= GRID_COUNT) return true;
    const dk = getDistrictType(bx, by);
    return dk === 'OCEAN' || dk === 'LAKE';
  }

  function circleIntersectsRect(cx, cy, cr, rx, ry, rw, rh) {
    const nx = Math.max(rx, Math.min(cx, rx + rw));
    const ny = Math.max(ry, Math.min(cy, ry + rh));
    const dx = cx - nx;
    const dy = cy - ny;
    return dx * dx + dy * dy < cr * cr;
  }

  function collidesWithWorld(x, y, radius) {
    if (currentInterior) {
      if (x < -235 + radius || x > 235 - radius || y < -155 + radius || y > 155 - radius) return true;
      if (circleIntersectsRect(x, y, radius, -120, -110, 240, 35)) return true;
      return false;
    }

    if (x < radius || y < radius || x > WORLD_SIZE - radius || y > WORLD_SIZE - radius) return true;
    if (isWater(x, y)) return true;

    const minBx = Math.max(0, Math.floor((x - radius - 20) / BLOCK_SIZE));
    const maxBx = Math.min(GRID_COUNT - 1, Math.floor((x + radius + 20) / BLOCK_SIZE));
    const minBy = Math.max(0, Math.floor((y - radius - 20) / BLOCK_SIZE));
    const maxBy = Math.min(GRID_COUNT - 1, Math.floor((y + radius + 20) / BLOCK_SIZE));

    for (let by = minBy; by <= maxBy; by++) {
      for (let bx = minBx; bx <= maxBx; bx++) {
        const blds = getBlock(bx, by).buildings;
        for (let i = 0; i < blds.length; i++) {
          const b = blds[i];
          if (circleIntersectsRect(x, y, radius, b.x, b.y, b.w, b.h)) return true;
        }
      }
    }
    return false;
  }

  function moveWithSlide(entity, dx, dy, radius) {
    let hit = false;
    if (!collidesWithWorld(entity.x + dx, entity.y, radius)) entity.x += dx;
    else hit = true;
    if (!collidesWithWorld(entity.x, entity.y + dy, radius)) entity.y += dy;
    else hit = true;
    return hit;
  }

  // =========================================================================
  // GAME STATE
  // =========================================================================
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const miniCanvas = document.getElementById('minimap-canvas');
  const miniCtx = miniCanvas.getContext('2d');
  const fullCanvas = document.getElementById('fullmap-canvas');
  const fullCtx = fullCanvas.getContext('2d');

  const keys = {};
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let running = false;
  let paused = false;

  let cameraMode = 'TOP';
  let lang = 'id';
  let controlMode = ('ontouchstart' in window || navigator.maxTouchPoints > 0) ? 'TOUCH' : 'PC';

  const I18N = {
    id: {
      edition: 'TAHUN 1933',
      nameLabel: 'NAMA KARAKTER:',
      namePh: 'Nama Kamu...',
      male: '👨 Cowok',
      female: '👩 Cewek',
      play: '▶ MULAI PETUALANGAN',
      cont: '↻ LANJUTKAN',
      soundOn: '🔊 SUARA: ON',
      soundOff: '🔇 SUARA: OFF',
      full: '⛶ FULLSCREEN',
      c1: 'Gerak / Stir', c2: 'Curi / Naik Mobil', c3: 'Masuk Kantor / Kerja',
      c4: 'Senjata & Tembak', c5: 'Waktu & Cuaca', c6: 'Peta 100km / Klakson',
      stamina: 'STAMINA', hunger: 'KENYANG',
      exploreTitle: 'JELAJAHI MADGRANDCITY',
      exploreDesc: 'Masuk Kantor Profesi [E] untuk melamar & bekerja, atau kendarai mobil [F].',
      mapTitle: 'PETA MADGRANDCITY (100 KM × 100 KM)',
      mapClose: 'Tutup [M]',
      mapLegend: 'Klik peta untuk pasang/hapus Denah (Waypoint) | Cyan: Kamu | Pink: Misi | Emas: Denah',
      onFoot: 'Mode: Jalan Kaki (Top-Down)',
      freeCit: 'Warga Bebas',
      jobPrefix: 'Profesi',
      weaponPrefix: 'Senjata [1-5]',
      resignBtn: '🚪 Keluar Pekerjaan',
      resignMsg: 'Kamu keluar dari pekerjaan dan kembali menjadi Warga Bebas!',
      gpHint: '🎮 [L-Stick] Gerak/Stir | [R-Stick] Aim | [RT] Tembak/Gas | [LT] Rem | [A] Interaksi | [X] Mobil | [LB/RB] Senjata',
      gpModalHint: '🎮 [L-Stick / D-Pad] Pilih | [R-Stick] Scroll | [A] Tekan | [B] Tutup'
    },
    en: {
      edition: 'YEAR 1933',
      nameLabel: 'CHARACTER NAME:',
      namePh: 'Your Name...',
      male: '👨 Male',
      female: '👩 Female',
      play: '▶ START ADVENTURE',
      cont: '↻ CONTINUE',
      soundOn: '🔊 SOUND: ON',
      soundOff: '🔇 SOUND: OFF',
      full: '⛶ FULLSCREEN',
      c1: 'Move / Steer', c2: 'Steal / Drive Car', c3: 'Enter Office / Work',
      c4: 'Weapons & Shoot', c5: 'Time & Weather', c6: '100km Map / Horn',
      stamina: 'STAMINA', hunger: 'HUNGER',
      exploreTitle: 'EXPLORE MADGRANDCITY',
      exploreDesc: 'Enter Career Office [E] to apply & work, or drive any car [F].',
      mapTitle: 'MADGRANDCITY MAP (100 KM × 100 KM)',
      mapClose: 'Close [M]',
      mapLegend: 'Click map to set/clear Waypoint | Cyan: You | Pink: Mission | Gold: Waypoint',
      onFoot: 'Mode: On Foot (Top-Down)',
      freeCit: 'Freelancer',
      jobPrefix: 'Job',
      weaponPrefix: 'Weapon [1-5]',
      resignBtn: '🚪 Resign Job',
      resignMsg: 'You resigned from your job and are now a Freelancer!',
      gpHint: '🎮 [L-Stick] Move/Steer | [R-Stick] Aim | [RT] Shoot/Gas | [LT] Brake | [A] Interact | [X] Car | [LB/RB] Weapon',
      gpModalHint: '🎮 [L-Stick / D-Pad] Select | [R-Stick] Scroll | [A] Confirm | [B] Close'
    }
  };
  const T = (k) => (I18N[lang] && I18N[lang][k]) || I18N.id[k] || k;

  function applyLanguage() {
    document.getElementById('i18n-edition').textContent = T('edition');
    document.getElementById('i18n-name-label').textContent = T('nameLabel');
    document.getElementById('input-player-name').placeholder = T('namePh');
    document.getElementById('btn-gender-m').textContent = T('male');
    document.getElementById('btn-gender-f').textContent = T('female');
    document.getElementById('btn-play').textContent = T('play');
    document.getElementById('btn-continue').textContent = T('cont');
    document.getElementById('btn-menu-full').textContent = T('full');
    document.getElementById('i18n-c1').textContent = T('c1');
    document.getElementById('i18n-c2').textContent = T('c2');
    document.getElementById('i18n-c3').textContent = T('c3');
    document.getElementById('i18n-c4').textContent = T('c4');
    document.getElementById('i18n-c5').textContent = T('c5');
    document.getElementById('i18n-c6').textContent = T('c6');
    document.getElementById('i18n-stamina').textContent = T('stamina');
    document.getElementById('i18n-hunger').textContent = T('hunger');
    document.getElementById('i18n-map-title').textContent = T('mapTitle');
    document.getElementById('worldmap-close').textContent = T('mapClose');
    document.getElementById('i18n-map-legend').textContent = T('mapLegend');
    document.getElementById('gamepad-hint-bar').textContent = T('gpHint');
    document.getElementById('modal-gp-hint').textContent = T('gpModalHint');
    const lbl = lang === 'en' ? '🌐 EN' : '🌐 ID';
    document.getElementById('btn-menu-lang').textContent = lbl;
    document.getElementById('btn-lang').textContent = lbl;
    updateSoundButtons();
    updateMissionHUD();
  }
  let prevGpButtons = [];
  let gpFocusIdx = 0;
  let gpNavCd = 0;
  let timeMode = 'AUTO';
  let autoMinutes = 8 * 60;
  let trafficTimer = 0;
  let shakeTimer = 0;
  let shakeIntensity = 0;
  let jailTimer = 0;
  let escapeTimer = 0;
  let weatherIdx = 0;
  let weatherTimer = 50;
  let lightningAlpha = 0;
  let weatherParticles = [];
  let currentInterior = null;

  const player = {
    x: START_BX * BLOCK_SIZE + LANE_OFFSET,
    y: START_BY * BLOCK_SIZE + LANE_OFFSET,
    angle: 0,
    radius: 13,
    name: 'Bintang',
    avatar: '👨',
    gender: 'Cowok',
    job: null,
    shiftCd: 0,
    bankCd: 0,
    hp: 100,
    maxHp: 100,
    stamina: 100,
    hunger: 100,
    cash: 1200,
    rep: 0,
    wanted: 0,
    wantedTimer: 0,
    wantedCd: 0,
    violationCd: 0,
    inCar: null,
    walkAnim: 0,
    attackCd: 0,
    weapon: 'FIST',
    ownedWeapons: { FIST: true, PISTOL: false, SHOTGUN: false, AK47: false, SNIPER: false },
    ammo: { FIST: 999, PISTOL: 0, SHOTGUN: 0, AK47: 0, SNIPER: 0 },
    ownedHouses: []
  };

  let npcs = [];
  let cars = [];
  let bullets = [];
  let enemyBullets = [];
  let particles = [];
  let floatTexts = [];
  let activeMission = null;
  let waypoint = null;
  const usedNpcNames = new Set();

  // =========================================================================
  // TIME & WEATHER
  // =========================================================================
  function getCurrentTimeInfo() {
    if (timeMode === 'REALTIME') {
      const d = new Date();
      const h = d.getHours(), m = d.getMinutes(), s = d.getSeconds();
      return { h, m, s, totalMin: h * 60 + m + s / 60, str: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` };
    } else {
      const totalMin = autoMinutes % (24 * 60);
      const h = Math.floor(totalMin / 60), m = Math.floor(totalMin % 60);
      return { h, m, s: 0, totalMin, str: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}` };
    }
  }

  function getDayPhase(h) {
    if (h >= 5 && h < 11) return { id: 'PAGI', icon: '🌅', label: 'Pagi', skyTop: '#16284c', skyBot: '#ff9e64', sunChar: '((O))', sunCol: '#fde047' };
    if (h >= 11 && h < 16) return { id: 'SIANG', icon: '☀', label: 'Siang', skyTop: '#0b2b52', skyBot: '#38bdf8', sunChar: '(*O*)', sunCol: '#fef08a' };
    if (h >= 16 && h < 19) return { id: 'SORE', icon: '🌇', label: 'Sore', skyTop: '#24113b', skyBot: '#fb7185', sunChar: '(o)', sunCol: '#fb923c' };
    return { id: 'MALAM', icon: '🌙', label: 'Malam', skyTop: '#02040a', skyBot: '#0f172a', sunChar: '( )', sunCol: '#e2e8f0' };
  }

  function cycleDayPhase() {
    timeMode = 'AUTO';
    const cur = getCurrentTimeInfo().h;
    if (cur >= 5 && cur < 11) autoMinutes = 12 * 60;
    else if (cur >= 11 && cur < 16) autoMinutes = 17 * 60;
    else if (cur >= 16 && cur < 19) autoMinutes = 21 * 60;
    else autoMinutes = 7 * 60;
    const p = getDayPhase(Math.floor(autoMinutes / 60));
    showToast(`Waktu diubah ke: ${p.icon} ${p.label}`);
  }

  function cycleWeather(manual = false) {
    weatherIdx = (weatherIdx + 1) % WEATHERS.length;
    weatherTimer = 45 + Math.random() * 35;
    weatherParticles = [];
    if (manual) showToast(`Cuaca berubah: ${WEATHERS[weatherIdx].label}`);
  }

  function updateWeather(dt) {
    weatherTimer -= dt;
    if (weatherTimer <= 0) cycleWeather(false);

    const wId = WEATHERS[weatherIdx].id;
    const cw = canvas.width, ch = canvas.height;
    if (lightningAlpha > 0) lightningAlpha = Math.max(0, lightningAlpha - dt * 2.2);
    if (wId === 'STORM' && Math.random() < dt * 0.18) {
      lightningAlpha = 0.85;
      sfx.playThunder();
    }
    if (currentInterior) return;

    const targetCount = wId === 'STORM' ? 140 : wId === 'RAIN' ? 95 : wId === 'WINDY' ? 35 : wId === 'FOG' ? 28 : 0;
    while (weatherParticles.length < targetCount) {
      weatherParticles.push({
        x: Math.random() * cw, y: Math.random() * ch,
        spd: wId === 'STORM' ? 700 : wId === 'RAIN' ? 520 : wId === 'WINDY' ? 180 : 40,
        char: wId === 'RAIN' || wId === 'STORM' ? (Math.random() > 0.5 ? '/' : '|') : wId === 'WINDY' ? (Math.random() > 0.5 ? '~' : '*') : (Math.random() > 0.5 ? '≈' : '.')
      });
    }
    if (weatherParticles.length > targetCount) weatherParticles.length = targetCount;

    for (const wp of weatherParticles) {
      if (wId === 'RAIN' || wId === 'STORM') {
        wp.x -= wp.spd * 0.25 * dt;
        wp.y += wp.spd * dt;
        if (wp.y > ch) { wp.y = -10; wp.x = Math.random() * (cw + 120); }
      } else {
        wp.x += wp.spd * dt;
        wp.y += Math.sin(wp.x * 0.02) * 20 * dt;
        if (wp.x > cw + 20) { wp.x = -20; wp.y = Math.random() * ch; }
      }
    }
  }

  function spawnParticles(x, y, count, color, chars = ['*', '+', '#'], speed = 110, life = 0.7) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.7) * speed;
      particles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, color, char: chars[Math.floor(Math.random() * chars.length)], life, maxLife: life, size: 11 + Math.floor(Math.random() * 4) });
    }
    if (particles.length > 350) particles.splice(0, particles.length - 350);
  }

  function spawnFloatText(x, y, text, color = '#00f5d4') {
    floatTexts.push({ x, y, text, color, life: 1.4, maxLife: 1.4 });
  }

  function showToast(msg) {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 2800);
  }

  // =========================================================================
  // UNIQUE NPC NAMES & LANE-ALIGNED TRAFFIC
  // =========================================================================
  function getUniqueNpcName() {
    for (let i = 0; i < 40; i++) {
      const fn = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
      const ln = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
      const full = `${fn} ${ln}`;
      if (!usedNpcNames.has(full)) {
        usedNpcNames.add(full);
        return full;
      }
    }
    return `Warga-${Math.floor(1000 + Math.random() * 8999)}`;
  }

  function getIntersectionLight(bx, by) {
    const offset = ((bx + by) & 1) * 7.0;
    const t = (trafficTimer + offset) % 14.0;
    if (t < 5.0)  return { ew: 'GREEN',  ns: 'RED',    ewRem: Math.max(1, Math.ceil(5.0 - t)),  nsRem: Math.max(1, Math.ceil(6.5 - t)) };
    if (t < 6.5)  return { ew: 'YELLOW', ns: 'RED',    ewRem: Math.max(1, Math.ceil(6.5 - t)),  nsRem: Math.max(1, Math.ceil(6.5 - t)) };
    if (t < 11.5) return { ew: 'RED',    ns: 'GREEN',  ewRem: Math.max(1, Math.ceil(14.0 - t)), nsRem: Math.max(1, Math.ceil(11.5 - t)) };
    return               { ew: 'RED',    ns: 'YELLOW', ewRem: Math.max(1, Math.ceil(14.0 - t)), nsRem: Math.max(1, Math.ceil(14.0 - t)) };
  }

  function hasTrafficLight(bx, by) {
    return (bx % 3 === 0) && (by % 3 === 0);
  }

  function isRoadAsphalt(x, y) {
    const lx = ((x % BLOCK_SIZE) + BLOCK_SIZE) % BLOCK_SIZE;
    const ly = ((y % BLOCK_SIZE) + BLOCK_SIZE) % BLOCK_SIZE;
    return lx < ROAD_W / 2 || lx > BLOCK_SIZE - ROAD_W / 2 || ly < ROAD_W / 2 || ly > BLOCK_SIZE - ROAD_W / 2;
  }

  function getZebraCrossingInfo(x, y) {
    const bx = Math.round(x / BLOCK_SIZE);
    const by = Math.round(y / BLOCK_SIZE);
    if (!hasTrafficLight(bx, by)) return null;
    const ix = bx * BLOCK_SIZE;
    const iy = by * BLOCK_SIZE;
    const dx = x - ix;
    const dy = y - iy;
    const light = getIntersectionLight(bx, by);
    // North/South crosswalks (pedestrians cross East-West across NS road -> safe when NS is RED)
    if (Math.abs(dx) <= 82 && Math.abs(Math.abs(dy) - 96) <= 18) {
      return { axis: 'EW_CROSS', bx, by, safe: light.ns === 'RED' };
    }
    // West/East crosswalks (pedestrians cross North-South across EW road -> safe when EW is RED)
    if (Math.abs(dy) <= 82 && Math.abs(Math.abs(dx) - 96) <= 18) {
      return { axis: 'NS_CROSS', bx, by, safe: light.ew === 'RED' };
    }
    return null;
  }

  function randomSidewalkPosNear(px, py, minDist, maxDist) {
    for (let tries = 0; tries < 25; tries++) {
      const ang = Math.random() * Math.PI * 2;
      const d = minDist + Math.random() * (maxDist - minDist);
      const rx = Math.max(BLOCK_SIZE, Math.min((GRID_COUNT - 4) * BLOCK_SIZE, px + Math.cos(ang) * d));
      const ry = Math.max(BLOCK_SIZE, Math.min((GRID_COUNT - 4) * BLOCK_SIZE, py + Math.sin(ang) * d));
      const bx = Math.floor(rx / BLOCK_SIZE);
      const by = Math.floor(ry / BLOCK_SIZE);
      const x0 = bx * BLOCK_SIZE;
      const y0 = by * BLOCK_SIZE;
      const side = Math.floor(Math.random() * 4);
      let sx, sy;
      if (side === 0) { sx = x0 + ROAD_W / 2 + 20 + Math.random() * (BLOCK_SIZE - ROAD_W - 40); sy = y0 + ROAD_W / 2 + 12; }
      else if (side === 1) { sx = x0 + ROAD_W / 2 + 20 + Math.random() * (BLOCK_SIZE - ROAD_W - 40); sy = y0 + BLOCK_SIZE - ROAD_W / 2 - 12; }
      else if (side === 2) { sx = x0 + ROAD_W / 2 + 12; sy = y0 + ROAD_W / 2 + 20 + Math.random() * (BLOCK_SIZE - ROAD_W - 40); }
      else { sx = x0 + BLOCK_SIZE - ROAD_W / 2 - 12; sy = y0 + ROAD_W / 2 + 20 + Math.random() * (BLOCK_SIZE - ROAD_W - 40); }
      if (!isRoadAsphalt(sx, sy) && !collidesWithWorld(sx, sy, 14)) return { x: sx, y: sy };
    }
    return null;
  }

  function randomLanePosNear(px, py, minDist, maxDist) {
    for (let tries = 0; tries < 20; tries++) {
      const ang = Math.random() * Math.PI * 2;
      const d = minDist + Math.random() * (maxDist - minDist);
      const rx = Math.max(BLOCK_SIZE, Math.min((GRID_COUNT - 4) * BLOCK_SIZE, px + Math.cos(ang) * d));
      const ry = Math.max(BLOCK_SIZE, Math.min((GRID_COUNT - 4) * BLOCK_SIZE, py + Math.sin(ang) * d));
      const bx = Math.round(rx / BLOCK_SIZE);
      const by = Math.round(ry / BLOCK_SIZE);
      const dir = Math.floor(Math.random() * 4);
      let sx, sy, angle;
      if (dir === 0) { sx = bx * BLOCK_SIZE + 120 + Math.random() * 320; sy = by * BLOCK_SIZE + LANE_OFFSET; angle = 0; }
      else if (dir === 2) { sx = bx * BLOCK_SIZE + 120 + Math.random() * 320; sy = by * BLOCK_SIZE - LANE_OFFSET; angle = Math.PI; }
      else if (dir === 1) { sx = bx * BLOCK_SIZE - LANE_OFFSET; sy = by * BLOCK_SIZE + 120 + Math.random() * 320; angle = Math.PI / 2; }
      else { sx = bx * BLOCK_SIZE + LANE_OFFSET; sy = by * BLOCK_SIZE + 120 + Math.random() * 320; angle = -Math.PI / 2; }
      if (!collidesWithWorld(sx, sy, 22)) return { x: sx, y: sy, angle, dir };
    }
    return null;
  }

  function spawnCar(x, y, angle, forcePolice = false, parked = false, dir = 0, specOverride = null) {
    const civVehicles = VEHICLE_TYPES.filter(v => v.price > 0);
    const spec = specOverride || (forcePolice
      ? VEHICLE_TYPES.find(v => v.type === 'POLICE')
      : civVehicles[Math.floor(Math.random() * civVehicles.length)]);
    const color = spec.colors[Math.floor(Math.random() * spec.colors.length)];
    cars.push({
      id: Math.random().toString(36).slice(2, 9),
      spec, color, x, y, angle, dir,
      speed: 0,
      driver: parked ? null : (forcePolice ? 'POLICE' : 'NPC'),
      lastTurnNode: '',
      hp: 100
    });
  }

  function spawnNPC(x, y, forcePolice = false) {
    const policePool = NPC_ROLES.slice(-2);
    const civPool = NPC_ROLES.slice(0, -2);
    const tmpl = forcePolice
      ? policePool[Math.floor(Math.random() * policePool.length)]
      : civPool[Math.floor(Math.random() * civPool.length)];
    const uniqueName = getUniqueNpcName();
    npcs.push({
      id: Math.random().toString(36).slice(2, 9),
      name: uniqueName,
      role: tmpl.role,
      ascii: tmpl.ascii,
      color: tmpl.color,
      x, y,
      angle: Math.random() * Math.PI * 2,
      speed: 45 + Math.random() * 35,
      radius: 12,
      hp: 60,
      mood: 'NEUTRAL',
      timer: 1 + Math.random() * 3,
      chatLine: '',
      chatTimer: 0
    });
  }

  function maintainEntities() {
    if (currentInterior) return;
    cars = cars.filter(c => c === player.inCar || c.purchased || Math.hypot(c.x - player.x, c.y - player.y) < 2300);
    const keptNpcs = [];
    for (const n of npcs) {
      if (Math.hypot(n.x - player.x, n.y - player.y) < 1900 && n.hp > 0) keptNpcs.push(n);
      else usedNpcNames.delete(n.name);
    }
    npcs = keptNpcs;

    let safety = 0;
    while (cars.length < 22 && safety < 15) {
      safety++;
      const pos = randomLanePosNear(player.x, player.y, 420, 1750);
      if (pos) {
        const isCop = player.wanted > 0 && Math.random() < 0.35;
        const parked = !isCop && Math.random() < 0.25;
        spawnCar(pos.x, pos.y, pos.angle, isCop, parked, pos.dir);
      }
    }

    const policeCount = npcs.filter(n => n.role === 'Polisi' || n.role === 'Polwan').length;
    const minPolice = player.wanted > 0 ? 11 : 7;
    safety = 0;
    while (npcs.length < 38 && safety < 28) {
      safety++;
      const pos = randomSidewalkPosNear(player.x, player.y, 220, 1250);
      if (pos) {
        const needCop = policeCount + (safety - 1) < minPolice || (player.wanted > 0 && Math.random() < 0.25);
        spawnNPC(pos.x, pos.y, needCop);
      }
    }
  }

  // =========================================================================
  // ENTERABLE BUILDINGS (FOOD, CAFE, MART, BANK, HOTEL, CLINIC, GARAGE, GUNSHOP, DEALER)
  // =========================================================================
  const modalOverlay = document.getElementById('modal-overlay');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalOptions = document.getElementById('modal-options');

  function openModal(title, bodyHtml, buttons) {
    paused = true;
    modalTitle.textContent = title;
    modalBody.innerHTML = bodyHtml;
    modalOptions.innerHTML = '';
    buttons.forEach(b => {
      const btn = document.createElement('button');
      btn.className = `btn ${b.cls || ''}`;
      btn.textContent = b.label;
      btn.addEventListener('click', () => { sfx.unlock(); b.onClick(); });
      modalOptions.appendChild(btn);
    });
    gpFocusIdx = 0;
    gpNavCd = 0.2;
    modalOverlay.classList.remove('hidden');
  }

  function closeModal() {
    modalOverlay.classList.add('hidden');
    paused = false;
  }

  document.getElementById('modal-close').addEventListener('click', closeModal);

  function spawnCarSafeNear(refX, refY, spec) {
    const baseBx = Math.round(refX / BLOCK_SIZE);
    const baseBy = Math.round(refY / BLOCK_SIZE);
    const candidates = [];
    for (const r of [65, 95, 130, 175, 220]) {
      candidates.push(
        { x: refX + r, y: refY, ang: Math.PI / 2, dir: 1 },
        { x: refX - r, y: refY, ang: -Math.PI / 2, dir: 3 },
        { x: refX, y: refY - r, ang: 0, dir: 0 },
        { x: refX, y: refY + r, ang: Math.PI, dir: 2 },
        { x: refX + r, y: refY + r, ang: 0, dir: 0 },
        { x: refX - r, y: refY - r, ang: Math.PI, dir: 2 }
      );
    }
    candidates.push(
      { x: baseBx * BLOCK_SIZE + LANE_OFFSET, y: refY, ang: Math.PI / 2, dir: 1 },
      { x: baseBx * BLOCK_SIZE - LANE_OFFSET, y: refY, ang: -Math.PI / 2, dir: 3 },
      { x: refX, y: baseBy * BLOCK_SIZE + LANE_OFFSET, ang: 0, dir: 0 },
      { x: refX, y: baseBy * BLOCK_SIZE - LANE_OFFSET, ang: Math.PI, dir: 2 }
    );
    candidates.sort((a, b) => Math.hypot(a.x - refX, a.y - refY) - Math.hypot(b.x - refX, b.y - refY));
    const isFree = (pt) => isRoadAsphalt(pt.x, pt.y) && !isWater(pt.x, pt.y) && !collidesWithWorld(pt.x, pt.y, 24) && cars.every(c => Math.hypot(c.x - pt.x, c.y - pt.y) > 42);
    let chosen = candidates.find(isFree);
    if (!chosen) {
      chosen = candidates.find(pt => isRoadAsphalt(pt.x, pt.y) && !isWater(pt.x, pt.y) && !collidesWithWorld(pt.x, pt.y, 24));
      if (chosen) {
        cars = cars.filter(c => c === player.inCar || c.purchased || c.serviceVeh || Math.hypot(c.x - chosen.x, c.y - chosen.y) > 45);
      }
    }
    if (!chosen) chosen = candidates.find(pt => !isWater(pt.x, pt.y) && !collidesWithWorld(pt.x, pt.y, 24));
    if (!chosen) {
      const lp = randomLanePosNear(refX, refY, 60, 260);
      chosen = lp ? { x: lp.x, y: lp.y, ang: lp.angle, dir: lp.dir } : { x: START_BX * BLOCK_SIZE + LANE_OFFSET, y: START_BY * BLOCK_SIZE + LANE_OFFSET, ang: 0, dir: 0 };
    }
    spawnCar(chosen.x, chosen.y, chosen.ang, false, true, chosen.dir, spec);
    return cars[cars.length - 1];
  }

  function enterVenue(v) {
    if (v.kind === 'HOUSE' && !player.ownedHouses.includes(v.id)) {
      const price = v.price || 650;
      openModal(`${v.label} — ${v.keeper}`, `<p>Properti Hunian Pribadi di MadGrandcity! Harga: <b>$${price}</b>.</p><p style="margin-top:6px;color:#94a3b8;">Miliki rumah untuk tidur gratis, memulihkan HP/Stamina/Lapar, dan menyimpan progres kapan saja.</p>`, [
        {
          label: `🏠 Beli Rumah ($${price})`,
          cls: 'btn-primary',
          onClick: () => {
            if (player.cash < price) { sfx.playSocialBad(); showToast('Uang tidak cukup!'); return; }
            player.cash -= price;
            player.ownedHouses.push(v.id);
            player.rep += 20;
            sfx.playCash();
            saveGame();
            showToast('Selamat! Rumah berhasil dibeli. Tekan [E] untuk masuk!');
            closeModal();
          }
        },
        { label: 'Tutup', onClick: closeModal }
      ]);
      return;
    }
    sfx.playDoor();
    if (player.inCar && v.kind !== 'GARAGE') {
      player.inCar.driver = null;
      player.inCar.speed = 0;
      player.inCar = null;
    }
    currentInterior = { venue: v, returnX: player.x, returnY: player.y };
    player.x = 0;
    player.y = 105;
    player.angle = -Math.PI / 2;
    showToast(`Masuk ke dalam ${v.label}! Dekati kasir lalu tekan [E].`);
  }

  function exitVenue() {
    if (!currentInterior) return;
    sfx.playDoor();
    player.x = currentInterior.returnX;
    player.y = currentInterior.returnY;
    const label = currentInterior.venue.label;
    currentInterior = null;
    showToast(`Keluar dari ${label}.`);
  }

  function openShopCounterModal(v) {
    if (v.kind === 'FOOD' || v.kind === 'CAFE') {
      const opts = FOOD_ITEMS.map(item => ({
        label: `${item.name} ($${item.price})`,
        cls: 'btn-primary',
        onClick: () => {
          if (player.cash < item.price) { sfx.playSocialBad(); showToast('Uang tidak cukup!'); return; }
          player.cash -= item.price;
          player.hp = Math.min(player.maxHp, player.hp + item.hp);
          player.hunger = Math.min(100, player.hunger + item.hunger);
          player.stamina = Math.min(100, player.stamina + item.stamina);
          sfx.playEat();
          showToast(`Menikmati ${item.name}! +${item.hp} HP`);
          closeModal();
        }
      }));
      opts.push({ label: 'Tutup', onClick: closeModal });
      openModal(`${v.label} — ${v.keeper}`, '<p>"Selamat datang! Silakan pesan makanan & minuman hangat kami."</p>', opts);
    } else if (v.kind === 'GUNSHOP') {
      const buyWeapon = (wKey) => {
        const w = WEAPONS[wKey];
        if (player.cash < w.price) { sfx.playSocialBad(); showToast('Uang tidak cukup!'); return; }
        player.cash -= w.price;
        player.ownedWeapons[wKey] = true;
        player.ammo[wKey] += w.ammoPack;
        player.weapon = wKey;
        sfx.playCash();
        showToast(`Beli ${w.name} (+${w.ammoPack} peluru)! Klik Kanan untuk menembak.`);
        closeModal();
      };
      openModal(`${v.label} — ${v.keeper}`, '<p>Pilih senjata api untuk pertahanan diri. Gunakan <b>Mouse Aim + Klik Kanan</b> untuk menembak!</p>', [
        { label: `🔫 Pistol 1933 ($150)`, cls: 'btn-primary', onClick: () => buyWeapon('PISTOL') },
        { label: `💥 Shotgun ($350)`, cls: 'btn-primary', onClick: () => buyWeapon('SHOTGUN') },
        { label: `🔥 AK-47 ($550)`, cls: 'btn-primary', onClick: () => buyWeapon('AK47') },
        { label: `🎯 Sniper Rifle ($800)`, cls: 'btn-primary', onClick: () => buyWeapon('SNIPER') },
        { label: 'Tutup', onClick: closeModal }
      ]);
    } else if (v.kind === 'DEALER') {
      const buyCar = (typeName) => {
        const spec = VEHICLE_TYPES.find(t => t.type === typeName);
        if (player.cash < spec.price) { sfx.playSocialBad(); showToast('Uang tidak cukup!'); return; }
        player.cash -= spec.price;
        const refX = currentInterior ? currentInterior.returnX : player.x;
        const refY = currentInterior ? currentInterior.returnY : player.y;
        const spawned = spawnCarSafeNear(refX, refY, spec);
        if (spawned) spawned.purchased = true;
        sfx.playCash();
        closeModal();
        if (currentInterior) exitVenue();
        if (spawned) {
          player.inCar = spawned;
          spawned.driver = 'PLAYER';
          spawned.speed = 0;
          player.x = spawned.x;
          player.y = spawned.y;
          player.angle = spawned.angle;
        }
        showToast(`Membeli ${spec.type} ($${spec.price})! Kamu langsung naik ke dalam mobil!`);
      };
      openModal(`${v.label} — ${v.keeper}`, '<p>Showroom Mobil MadGrandcity! Mobil yang dibeli langsung terparkir di depan pintu toko.</p>', [
        { label: '🚗 SEDAN ($300)', cls: 'btn-primary', onClick: () => buyCar('SEDAN') },
        { label: '🚕 TAXI ($350)', cls: 'btn-primary', onClick: () => buyCar('TAXI') },
        { label: '🚚 TRUCK ($500)', cls: 'btn-primary', onClick: () => buyCar('TRUCK') },
        { label: '🏎️ MUSCLE ($600)', cls: 'btn-primary', onClick: () => buyCar('MUSCLE') },
        { label: '⚡ SPORTS ($900)', cls: 'btn-primary', onClick: () => buyCar('SPORTS') },
        { label: 'Tutup', onClick: closeModal }
      ]);
    } else if (v.kind === 'MART') {
      openModal(`${v.label} — ${v.keeper}`, '<p>Toko Serba Ada 24 Jam. Beli perlengkapan atau kupon undian 1933!</p>', [
        {
          label: '⚡ Energy Pack ($20)', cls: 'btn-primary',
          onClick: () => {
            if (player.cash < 20) { sfx.playSocialBad(); showToast('Uang kurang!'); return; }
            player.cash -= 20; player.stamina = 100; player.hunger = Math.min(100, player.hunger + 35);
            sfx.playEat(); showToast('Stamina penuh 100%!'); closeModal();
          }
        },
        {
          label: '🩹 First Aid Kit ($35)',
          onClick: () => {
            if (player.cash < 35) { sfx.playSocialBad(); showToast('Uang kurang!'); return; }
            player.cash -= 35; player.hp = player.maxHp; sfx.playEat(); showToast('HP pulih 100%!'); closeModal();
          }
        },
        {
          label: '🎟️ Kupon Undian ($15)',
          onClick: () => {
            if (player.cash < 15) { sfx.playSocialBad(); showToast('Uang kurang!'); return; }
            player.cash -= 15;
            if (Math.random() < 0.45) {
              const win = 50 + Math.floor(Math.random() * 150);
              player.cash += win; sfx.playCash(); showToast(`MENANG UNDIAN! +$${win}!`);
            } else { sfx.playSocialBad(); showToast('Belum beruntung kali ini!'); }
            closeModal();
          }
        },
        { label: 'Tutup', onClick: closeModal }
      ]);
    } else if (v.kind === 'BANK') {
      openModal(`${v.label} — ${v.keeper}`, '<p>Bank Sentral MadGrandcity 1933. Klaim bunga tabungan atau ambil risiko besar!</p>', [
        {
          label: '💰 Klaim Bunga (+$100)', cls: 'btn-primary',
          onClick: () => {
            if (player.bankCd > 0) { sfx.playSocialBad(); showToast(`Tunggu ${Math.ceil(player.bankCd)}d sebelum klaim lagi!`); return; }
            player.bankCd = 8;
            player.cash += 100; player.rep += 3; sfx.playCash(); showToast('Klaim bunga +$100!'); closeModal();
          }
        },
        {
          label: '🚨 Rampok Bank (+$400)', cls: 'btn-pink',
          onClick: () => {
            if (player.bankCd > 0) { sfx.playSocialBad(); showToast(`Brankas terkunci! Tunggu ${Math.ceil(player.bankCd)}d.`); return; }
            player.bankCd = 15;
            player.cash += 400; addWanted(3, true); sfx.playCash(); showToast('PERAMPOKAN! +$400 | ★3 Polisi!'); closeModal();
          }
        },
        { label: 'Tutup', onClick: closeModal }
      ]);
    } else if (v.kind === 'HOTEL') {
      openModal(`${v.label} — ${v.keeper}`, '<p>Hotel Klasik 1933. Menginap seharga <b>$25</b> untuk memulihkan HP, Stamina, dan melompat ke Pagi hari.</p>', [
        {
          label: '🛏️ Tidur / Istirahat ($25)', cls: 'btn-primary',
          onClick: () => {
            if (player.cash < 25) { sfx.playSocialBad(); showToast('Uang kurang!'); return; }
            player.cash -= 25; player.hp = player.maxHp; player.stamina = 100;
            timeMode = 'AUTO'; autoMinutes = 7 * 60;
            sfx.playSocialGood(); showToast('Tidur nyenyak! HP penuh & hari kembali Pagi.'); closeModal();
          }
        },
        { label: 'Tutup', onClick: closeModal }
      ]);
    } else if (v.kind === 'HOUSE') {
      openModal(`${v.label} — Milik ${escapeHtml(player.name)}`, '<p>Selamat datang di rumah pribadimu! Istirahat gratis atau simpan progres game.</p>', [
        {
          label: '🛏️ Tidur & Pulihkan Semua (Gratis)', cls: 'btn-primary',
          onClick: () => {
            player.hp = player.maxHp; player.stamina = 100; player.hunger = 100;
            timeMode = 'AUTO'; autoMinutes = 7 * 60;
            sfx.playSocialGood();
            showToast('Tidur nyenyak di rumah! HP, Stamina & Kenyang 100%!');
            closeModal();
          }
        },
        {
          label: '💾 Simpan Progres',
          onClick: () => { saveGame(); sfx.playCash(); showToast('Progres tersimpan di rumah!'); closeModal(); }
        },
        { label: 'Tutup', onClick: closeModal }
      ]);
    } else if (v.kind === 'CLINIC') {
      openModal(`${v.label} — ${v.keeper}`, '<p>Klinik 24 Jam MadGrandcity. Pulihkan HP penuh seharga <b>$40</b>.</p>', [
        {
          label: '💊 Sembuhkan Full ($40)', cls: 'btn-primary',
          onClick: () => {
            if (player.cash < 40) { sfx.playSocialBad(); showToast('Uang kurang!'); return; }
            player.cash -= 40; player.hp = player.maxHp; sfx.playEat(); showToast('HP pulih 100%!'); closeModal();
          }
        },
        { label: 'Tutup', onClick: closeModal }
      ]);
    } else if (v.kind === 'GARAGE') {
      openModal(`${v.label} — ${v.keeper}`, '<p>Bengkel Pay-n-Spray! Perbaiki kondisi & hilangkan semua Bintang Polisi seharga <b>$80</b>.</p>', [
        {
          label: '🔧 Repair & Clear Wanted ($80)', cls: 'btn-primary',
          onClick: () => {
            if (player.cash < 80) { sfx.playSocialBad(); showToast('Uang kurang!'); return; }
            player.cash -= 80; player.wanted = 0;
            if (player.inCar) player.inCar.hp = 100;
            sfx.playCash(); showToast('Mobil mulus & Wanted Level bersih!'); closeModal();
          }
        },
        { label: 'Tutup', onClick: closeModal }
      ]);
    } else if (v.kind === 'CAREER') {
      const renderCareerModal = () => {
        const curJobText = player.job ? `Pekerjaan Saat Ini: <b>${player.avatar} ${player.job.title}</b> (Gaji $${player.job.salary}/shift)` : 'Status: <b>Pengangguran</b>';
        const buttons = [];
        if (player.job) {
          buttons.push({
            label: T('resignBtn'),
            cls: 'btn-pink',
            onClick: () => {
              player.job = null;
              player.avatar = player.gender === 'Cewek' ? '👩' : '👨';
              sfx.playSocialBad();
              showToast(T('resignMsg'));
              saveGame();
              closeModal();
            }
          });
          buttons.push({
            label: `💼 Bekerja Shift (+$${player.job.salary})`,
            cls: 'btn-primary',
            onClick: () => {
              if (player.shiftCd > 0) { sfx.playSocialBad(); showToast(`Istirahat sebentar (${Math.ceil(player.shiftCd)}d) sebelum shift berikutnya!`); return; }
              player.shiftCd = 5;
              player.cash += player.job.salary;
              player.rep += 4;
              player.stamina = Math.max(10, player.stamina - 16);
              sfx.playCash();
              showToast(`Kerja sebagai ${player.job.title} selesai! +$${player.job.salary}`);
              closeModal();
            }
          });
        }
        PROFESSIONS.forEach(job => {
          const emoji = player.gender === 'Cewek' ? job.f : job.m;
          buttons.push({
            label: `${emoji} ${job.title} ($${job.salary})`,
            cls: player.job && player.job.id === job.id ? 'btn-primary' : '',
            onClick: () => {
              player.job = job;
              player.avatar = emoji;
              player.rep += 5;
              sfx.playSocialGood();
              showToast(`Diterima sebagai ${job.title} (${emoji})! Baju otomatis berubah.`);
              saveGame();
              closeModal();
            }
          });
        });
        buttons.push({ label: 'Tutup', onClick: closeModal });
        openModal(`${v.label} — ${v.keeper}`, `<p>${curJobText}</p><p style="margin-top:6px;color:#94a3b8;">Pilih dari <b>50 Pekerjaan</b>. Bajumu otomatis berubah sesuai profesi &amp; gender (${player.gender})!</p>`, buttons);
      };
      renderCareerModal();
    } else if (v.kind.startsWith('OFFICE_')) {
      const officeRanges = {
        OFFICE_BIZ:  [1, 10, 21, 22, 31, 32, 45, 50],
        OFFICE_TECH: [2, 5, 6, 18, 20, 25, 26, 28, 41, 42, 47],
        OFFICE_LAW:  [3, 8, 13, 14, 16, 19, 29, 36, 38, 43, 44],
        OFFICE_ART:  [4, 7, 9, 11, 12, 15, 17, 23, 24, 27, 30, 33, 34, 35, 37, 39, 40, 46, 48, 49]
      };
      const jobIds = officeRanges[v.kind] || [];
      const matchingJobs = PROFESSIONS.filter(j => jobIds.includes(j.id));
      const buttons = [];
      if (player.job) {
        const isMatch = jobIds.includes(player.job.id);
        const pay = player.job.salary + (isMatch ? 30 : 0);
        buttons.push({
          label: T('resignBtn'),
          cls: 'btn-pink',
          onClick: () => {
            player.job = null;
            player.avatar = player.gender === 'Cewek' ? '👩' : '👨';
            sfx.playSocialBad();
            showToast(T('resignMsg'));
            saveGame();
            closeModal();
          }
        });
        buttons.push({
          label: `💼 Bekerja Shift (${isMatch ? '+Bonus ' : ''}$${pay})`,
          cls: 'btn-primary',
          onClick: () => {
            if (player.shiftCd > 0) { sfx.playSocialBad(); showToast(`Tunggu ${Math.ceil(player.shiftCd)}d sebelum shift berikutnya!`); return; }
            player.shiftCd = 5;
            player.cash += pay;
            player.rep += isMatch ? 6 : 3;
            player.stamina = Math.max(10, player.stamina - 16);
            sfx.playCash();
            showToast(`Shift ${player.job.title} di ${v.label} selesai! +$${pay}`);
            closeModal();
          }
        });
      }
      matchingJobs.forEach(job => {
        const emoji = player.gender === 'Cewek' ? job.f : job.m;
        buttons.push({
          label: `${emoji} Lamar: ${job.title} ($${job.salary})`,
          onClick: () => {
            player.job = job;
            player.avatar = emoji;
            player.rep += 5;
            sfx.playSocialGood();
            showToast(`Diterima sebagai ${job.title} (${emoji})! Baju otomatis berubah.`);
            saveGame();
            closeModal();
          }
        });
      });
      buttons.push({ label: 'Tutup', onClick: closeModal });
      const curStr = player.job ? `Profesi Kamu: <b>${escapeHtml(player.avatar)} ${escapeHtml(player.job.title)}</b>` : 'Belum bekerja';
      openModal(`${v.label} — ${v.keeper}`, `<p>${curStr}. Bekerja shift atau lamar profesi khusus kantor ini!</p>`, buttons);
    } else if (v.kind === 'TAXI_HQ' || v.kind === 'POLICE_HQ' || v.kind === 'FIRE_HQ' || v.kind === 'MEDIC_HQ') {
      const cfgMap = {
        TAXI_HQ:   { jobId: 29, vehType: 'TAXI',      mType: 'TAXI',   btnJob: '🚖 Jadi Sopir Taksi',       btnMission: '🚕 Mulai Misi Antar Penumpang ($140+)' },
        POLICE_HQ: { jobId: 3,  vehType: 'POLICE',    mType: 'POLICE', btnJob: '👮 Jadi Polisi Kota',       btnMission: '🚨 Mulai Misi Patroli Buronan ($180+)' },
        FIRE_HQ:   { jobId: 19, vehType: 'FIRETRUCK', mType: 'FIRE',   btnJob: '👨‍🚒 Jadi Pemadam Kebakaran', btnMission: '🔥 Mulai Misi Padamkan Api ($200+)' },
        MEDIC_HQ:  { jobId: 2,  vehType: 'AMBULANCE', mType: 'MEDIC',  btnJob: '👨‍⚕️ Jadi Pengendara Ambulans',btnMission: '🚑 Mulai Misi Jemput Pasien ($190+)' }
      };
      const cfg = cfgMap[v.kind];
      const job = PROFESSIONS.find(j => j.id === cfg.jobId);
      const emoji = player.gender === 'Cewek' ? job.f : job.m;

      const spawnServiceVehicle = () => {
        const spec = VEHICLE_TYPES.find(t => t.type === cfg.vehType);
        const refX = currentInterior ? currentInterior.returnX : player.x;
        const refY = currentInterior ? currentInterior.returnY : player.y;
        const spawned = spawnCarSafeNear(refX, refY, spec);
        if (spawned) {
          spawned.purchased = true;
          spawned.serviceVeh = true;
          spawnFloatText(spawned.x, spawned.y - 34, `▼ ${spec.type} DINAS SIAP!`, '#f3d678');
        }
        return spawned;
      };

      const boardServiceVehicle = (veh) => {
        if (!veh) return;
        if (currentInterior) exitVenue();
        player.inCar = veh;
        veh.driver = 'PLAYER';
        veh.speed = 0;
        player.x = veh.x;
        player.y = veh.y;
        player.angle = veh.angle;
      };

      const buttons = [
        {
          label: `${emoji} ${cfg.btnJob}`,
          cls: 'btn-primary',
          onClick: () => {
            player.job = job;
            player.avatar = emoji;
            player.rep += 5;
            const veh = spawnServiceVehicle();
            sfx.playSocialGood();
            saveGame();
            closeModal();
            boardServiceVehicle(veh);
            showToast(`Selamat! Kamu menjadi ${job.title} (${emoji}) & langsung naik ${veh ? veh.spec.type : 'kendaraan dinas'}!`);
          }
        },
        {
          label: cfg.btnMission,
          cls: 'btn-primary',
          onClick: () => {
            player.job = job;
            player.avatar = emoji;
            const veh = spawnServiceVehicle();
            startServiceMission(cfg.mType, v);
            closeModal();
            boardServiceVehicle(veh);
            if (veh) showToast(`${cfg.btnMission} — Kamu langsung naik ${veh.spec.type}!`);
          }
        }
      ];
      if (player.job) {
        buttons.push({
          label: `💼 Bekerja Shift (+$${player.job.salary})`,
          onClick: () => {
            if (player.shiftCd > 0) { sfx.playSocialBad(); showToast(`Tunggu ${Math.ceil(player.shiftCd)}d!`); return; }
            player.shiftCd = 5;
            player.cash += player.job.salary;
            player.rep += 4;
            sfx.playCash();
            showToast(`Shift ${player.job.title} selesai! +$${player.job.salary}`);
            closeModal();
          }
        });
        buttons.push({
          label: T('resignBtn'),
          cls: 'btn-pink',
          onClick: () => {
            player.job = null;
            player.avatar = player.gender === 'Cewek' ? '👩' : '👨';
            sfx.playSocialBad();
            showToast(T('resignMsg'));
            saveGame();
            closeModal();
          }
        });
      }
      buttons.push({ label: 'Tutup', onClick: closeModal });
      openModal(`${v.label} — ${v.keeper}`, `<p>Lamar profesi resmi &amp; ambil misi dinas beserta kendaraan operasional gratis di depan kantor!</p>`, buttons);
    }
  }

  function startServiceMission(mType, originVenue) {
    const refX = currentInterior ? currentInterior.returnX : player.x;
    const refY = currentInterior ? currentInterior.returnY : player.y;
    const p1 = randomLanePosNear(refX, refY, 450, 1800) || { x: (START_BX + 1) * BLOCK_SIZE, y: (START_BY + 1) * BLOCK_SIZE };
    const p2 = randomLanePosNear(p1.x, p1.y, 800, 2400) || { x: (START_BX - 2) * BLOCK_SIZE, y: START_BY * BLOCK_SIZE };

    if (mType === 'TAXI') {
      activeMission = {
        kind: 'TAXI', stage: 1,
        title: 'Misi Taksi: Jemput Penumpang',
        tx: p1.x, ty: p1.y, dropX: p2.x, dropY: p2.y,
        reward: 140 + Math.floor(Math.random() * 70),
        marker: '🧑 PENUMPANG'
      };
    } else if (mType === 'POLICE') {
      activeMission = {
        kind: 'POLICE', stage: 1,
        title: 'Misi Polisi: Tangkap Buronan',
        tx: p1.x, ty: p1.y,
        reward: 180 + Math.floor(Math.random() * 80),
        marker: '🚨 BURONAN'
      };
    } else if (mType === 'FIRE') {
      let fireBld = null;
      const bBx = Math.max(0, Math.min(GRID_COUNT - 1, Math.floor(p1.x / BLOCK_SIZE)));
      const bBy = Math.max(0, Math.min(GRID_COUNT - 1, Math.floor(p1.y / BLOCK_SIZE)));
      for (let dy = -2; dy <= 2 && !fireBld; dy++) {
        for (let dx = -2; dx <= 2 && !fireBld; dx++) {
          const cx = bBx + dx, cy = bBy + dy;
          const blkF = getBlock(cx, cy);
          if (blkF && blkF.buildings.length > 0) {
            fireBld = blkF.buildings[0];
          }
        }
      }
      if (fireBld) fireBld.onFire = true;
      const ftx = fireBld ? (fireBld.x + fireBld.w / 2) : p1.x;
      const fty = fireBld ? (fireBld.y + fireBld.h / 2) : p1.y;
      activeMission = {
        kind: 'FIRE', stage: 1,
        title: 'Misi Damkar: Padamkan Rumah Kebakaran',
        tx: ftx, ty: fty,
        fireBuilding: fireBld,
        reward: 200 + Math.floor(Math.random() * 80),
        marker: '🔥 KEBAKARAN'
      };
    } else if (mType === 'MEDIC') {
      activeMission = {
        kind: 'MEDIC', stage: 1,
        title: 'Misi Ambulan: Jemput Pasien',
        tx: p1.x, ty: p1.y,
        dropX: currentInterior ? currentInterior.returnX : originVenue.x,
        dropY: currentInterior ? currentInterior.returnY : originVenue.y,
        reward: 190 + Math.floor(Math.random() * 80),
        marker: '🤕 PASIEN'
      };
    }
    sfx.playCash();
    showToast(`Misi Baru: ${activeMission.title}!`);
    updateMissionHUD();
  }

  function startRandomMission(npc) {
    const targets = [
      { bx: 40, by: 34, label: 'Cyber Harbor Pier' },
      { bx: 10, by: 24, label: 'Old Town Bazaar' },
      { bx: 24, by: 10, label: 'Metro Heights Plaza' },
      { bx: 16, by: 40, label: 'Sunset Suburbs Mall' },
      { bx: 26, by: 26, label: 'Downtown Neon Tower' }
    ];
    const t = targets[Math.floor(Math.random() * targets.length)];
    const tx = t.bx * BLOCK_SIZE, ty = t.by * BLOCK_SIZE;
    const reward = 140 + Math.floor(Math.random() * 160);
    activeMission = { title: `Antar Paket ke ${t.label}`, tx, ty, reward, giver: npc.name };
    sfx.playCash();
    showToast(`Misi Baru: ${activeMission.title} ($${reward})`);
    updateMissionHUD();
    closeModal();
  }

  function updateMissionHUD() {
    const tEl = document.getElementById('mission-title');
    const dEl = document.getElementById('mission-desc');
    if (activeMission) {
      const distM = Math.round(Math.hypot(activeMission.tx - player.x, activeMission.ty - player.y) / METER_PX);
      tEl.textContent = `MISI: ${activeMission.title}`;
      dEl.textContent = `Jarak: ${distM}m | Hadiah: $${activeMission.reward}`;
    } else {
      tEl.textContent = T('exploreTitle');
      dEl.textContent = T('exploreDesc');
    }
  }

  function interactWithNPC(npc) {
    // Pick 4 unique random choices from the 1,000-choice dialogue pool!
    const pickedIds = new Set();
    while (pickedIds.size < 4) {
      pickedIds.add(Math.floor(Math.random() * 1000));
    }
    const choices = Array.from(pickedIds).map(id => getDialogueChoice(id));

    const renderNpcModal = (customBody) => {
      const buttons = choices.map(ch => ({
        label: `💬 ${ch.prompt}`,
        cls: ch.rep >= 0 ? 'btn-primary' : 'btn-pink',
        onClick: () => {
          npc.mood = ch.mood;
          player.rep = Math.max(0, player.rep + ch.rep);
          if (ch.cash > 0) { player.cash += ch.cash; sfx.playCash(); }
          if (ch.rep >= 0) sfx.playSocialGood();
          else {
            sfx.playSocialBad();
            if (npc.role === 'Polisi' || npc.role === 'Polwan' || Math.random() < 0.35) addWanted(1);
          }
          const replyText = ch.reply.replace('{ROLE}', npc.role);
          npc.chatLine = ch.cash > 0 ? `+$${ch.cash}!` : (ch.rep >= 0 ? '😊 Mantap!' : '😠 Awas!');
          npc.chatTimer = 2.5;
          const effectNote = `${ch.rep >= 0 ? '+' : ''}${ch.rep} REP${ch.cash > 0 ? ` | +$${ch.cash}` : ''}`;
          renderNpcModal(`<p>${replyText}</p><p style="margin-top:8px;color:#f3d678;">Efek: ${effectNote} | Status: ${npc.mood}</p>`);
        }
      }));
      buttons.push({ label: '📦 Tanya Misi ($)', onClick: () => startRandomMission(npc) });
      buttons.push({ label: 'Tutup', onClick: closeModal });
      openModal(`${npc.ascii} ${npc.name} (${npc.role})`, customBody, buttons);
    };

    renderNpcModal(`<p>"Halo! Aku <b>${npc.name}</b>, seorang ${npc.role}. Mau ngobrol tentang apa hari ini?"</p><p style="margin-top:8px;color:#94a3b8;">1.000 Pilihan Dialog Aktif | Status: ${npc.mood} | HP: ${npc.hp}</p>`);
  }

  function addWanted(amount, force = false) {
    if (!force && player.wantedCd > 0) return;
    player.wanted = Math.min(5, player.wanted + amount);
    player.wantedCd = 3.0;
    escapeTimer = 0;
  }

  function getSafeDoorExit(door) {
    const offsets = [[0, -10], [0, -24], [0, 14], [0, 26], [-22, 0], [22, 0], [0, 0]];
    for (const [ox, oy] of offsets) {
      const tx = door.x + ox, ty = door.y + oy;
      if (!collidesWithWorld(tx, ty, player.radius + 3)) return { x: tx, y: ty };
    }
    return { x: START_BX * BLOCK_SIZE + LANE_OFFSET, y: (START_BY - 1) * BLOCK_SIZE + LANE_OFFSET };
  }

  function triggerArrest() {
    jailTimer = 30.0;
    player.wanted = 0;
    player.inCar = null;
    currentInterior = null;
    player.cash = Math.max(0, player.cash - 50);
    const safePos = getSafeDoorExit(policeStationDoor);
    player.x = safePos.x;
    player.y = safePos.y;
    sfx.updateEngine(false, 0);
    sfx.playSocialBad();
    document.getElementById('jail-overlay').classList.remove('hidden');
    document.getElementById('jail-timer').textContent = '30s';
    showToast('🚓 Kamu ditangkap polisi! Menunggu 30 detik di Kantor Polisi...');
  }

  function destroyCar(c, byPlayer = true) {
    if (!c || c.destroyed) return;
    c.destroyed = true;
    c.hp = 0;
    sfx.playCrash(1.4);
    sfx.playThunder();
    spawnParticles(c.x, c.y, 26, '#ffbe0b', ['*', '#', '!', '@'], 230, 0.75);
    spawnParticles(c.x, c.y, 14, '#ff2a85', ['*', '!', '#'], 180, 0.65);
    spawnParticles(c.x, c.y, 10, '#94a3b8', ['~', '*'], 110, 0.9);
    spawnFloatText(c.x, c.y - 26, '💥 MELEDAK!', '#ff2a85');
    shakeTimer = 0.4;
    shakeIntensity = 10;

    // Blast damage to nearby NPCs
    for (const n of npcs) {
      if (Math.hypot(n.x - c.x, n.y - c.y) < 90) {
        n.hp -= 70;
        n.mood = 'ANGRY';
      }
    }

    if (player.inCar === c) {
      player.inCar = null;
      sfx.updateEngine(false, 0);
      player.hp = Math.max(0, player.hp - 35);
      showToast('💥 Mobilmu hancur meledak!');
      if (player.hp <= 0) handleRespawn();
    } else if (byPlayer) {
      addWanted(1);
    }

    const idx = cars.indexOf(c);
    if (idx !== -1) cars.splice(idx, 1);
  }

  // =========================================================================
  // PLAYER ACTIONS & SHOOTING (Mouse Aim + Right Click)
  // =========================================================================
  function getNearestInteractable() {
    if (currentInterior) {
      if (Math.hypot(player.x - 0, player.y - 135) < 60) {
        return { type: 'EXIT_SHOP', label: '[E] Keluar ke Kota' };
      }
      if (Math.hypot(player.x - 0, player.y - (-58)) < 78) {
        return { type: 'COUNTER', target: currentInterior.venue, label: `[E] Bicara / Transaksi (${currentInterior.venue.keeper})` };
      }
      return null;
    }

    let best = null;
    let bestDist = 78;

    if (!player.inCar) {
      const nearVenues = getVenuesNear(player.x, player.y, 600);
      for (let i = 0; i < nearVenues.length; i++) {
        const v = nearVenues[i];
        const d = Math.hypot(v.x - player.x, v.y - player.y);
        if (d < bestDist) { bestDist = d; best = { type: 'ENTER_SHOP', target: v, label: `[E] Masuk ke ${v.label}` }; }
      }
      for (let i = 0; i < npcs.length; i++) {
        const n = npcs[i];
        const d = Math.hypot(n.x - player.x, n.y - player.y);
        if (d < bestDist) { bestDist = d; best = { type: 'NPC', target: n, label: `[E] Bicara ${n.name} (${n.role})` }; }
      }
      if (!best) {
        for (const c of cars) {
          const d = Math.hypot(c.x - player.x, c.y - player.y);
          if (d < 105) {
            best = { type: 'CAR_HINT', label: c.driver ? `[F] Curi ${c.spec.type} ${c.spec.label}` : `[F] Naik ${c.spec.type} ${c.spec.label}` };
            break;
          }
        }
      }
    } else {
      const nearVenues = getVenuesNear(player.x, player.y, 600);
      for (let i = 0; i < nearVenues.length; i++) {
        const v = nearVenues[i];
        if (v.kind === 'GARAGE') {
          const d = Math.hypot(v.x - player.x, v.y - player.y);
          if (d < 95) return { type: 'ENTER_SHOP', target: v, label: `[E] Masuk ${v.label}` };
        }
      }
    }
    return best;
  }

  function handleInteract() {
    if (!running || paused) return;
    const item = getNearestInteractable();
    if (!item || item.type === 'CAR_HINT') {
      showToast('Dekati pintu bangunan atau warga untuk tekan [E].');
      return;
    }
    if (item.type === 'ENTER_SHOP') enterVenue(item.target);
    else if (item.type === 'EXIT_SHOP') exitVenue();
    else if (item.type === 'COUNTER') openShopCounterModal(item.target);
    else if (item.type === 'NPC') interactWithNPC(item.target);
  }

  function handleCarToggle() {
    if (!running || paused || currentInterior) return;
    if (player.inCar) {
      const car = player.inCar;
      const exitOffsets = [
        { x: Math.cos(car.angle - Math.PI / 2) * 34, y: Math.sin(car.angle - Math.PI / 2) * 34 },
        { x: Math.cos(car.angle + Math.PI / 2) * 34, y: Math.sin(car.angle + Math.PI / 2) * 34 },
        { x: 0, y: 0 }
      ];
      for (const off of exitOffsets) {
        if (!collidesWithWorld(car.x + off.x, car.y + off.y, player.radius)) {
          player.x = car.x + off.x;
          player.y = car.y + off.y;
          break;
        }
      }
      car.driver = null;
      car.speed = 0;
      player.inCar = null;
      sfx.playDoor();
      return;
    }

    let closest = null;
    let bestD = 105;
    for (const c of cars) {
      const d = Math.hypot(c.x - player.x, c.y - player.y);
      if (d < bestD) { bestD = d; closest = c; }
    }
    if (closest) {
      if (closest.driver === 'NPC' || closest.driver === 'POLICE') {
        const wasPolice = closest.driver === 'POLICE';
        const ejX = closest.x + Math.cos(closest.angle + Math.PI / 2) * 30;
        const ejY = closest.y + Math.sin(closest.angle + Math.PI / 2) * 30;
        if (!collidesWithWorld(ejX, ejY, 12)) {
          spawnNPC(ejX, ejY, wasPolice);
          const ejected = npcs[npcs.length - 1];
          ejected.mood = 'ANGRY';
          ejected.chatLine = '😠 MOBILKU DICURI!';
          ejected.chatTimer = 3.0;
        }
        addWanted(wasPolice ? 2 : 1);
        showToast('Berhasil mencuri mobil!');
      }
      closest.driver = 'PLAYER';
      closest.speed = 0;
      player.inCar = closest;
      player.angle = closest.angle;
      sfx.playDoor();
    } else {
      showToast('Tidak ada mobil di dekatmu! Dekati mobil lalu tekan [F].');
    }
  }

  function handleShoot() {
    if (!running || paused || player.inCar || player.attackCd > 0 || currentInterior) return;
    const wSpec = WEAPONS[player.weapon];
    if (player.weapon !== 'FIST' && player.ammo[player.weapon] <= 0) {
      showToast(`Peluru ${wSpec.name} habis! Beli lagi di Toko Senjata.`);
      player.weapon = 'FIST';
      return;
    }

    player.attackCd = wSpec.cd;
    sfx.playShoot(player.weapon);

    if (player.weapon === 'FIST') {
      const px = player.x + Math.cos(player.angle) * 26;
      const py = player.y + Math.sin(player.angle) * 26;
      spawnParticles(px, py, 6, '#ffbe0b', ['*', '!', '#'], 90, 0.3);
      for (const n of npcs) {
        if (Math.hypot(n.x - px, n.y - py) < 38) {
          n.hp -= wSpec.dmg; n.mood = 'ANGRY'; n.chatLine = '😠 ADUH!'; n.chatTimer = 1.5;
          addWanted(1);
          if (n.hp <= 0) {
            const drop = 15 + Math.floor(Math.random() * 25);
            player.cash += drop; showToast(`+$${drop}`); sfx.playCash();
          }
        }
      }
      return;
    }

    player.ammo[player.weapon]--;
    const mx = player.x + Math.cos(player.angle) * 18;
    const my = player.y + Math.sin(player.angle) * 18;
    spawnParticles(mx, my, 4, wSpec.col, ['*', '+'], 120, 0.2);

    for (let i = 0; i < wSpec.pellets; i++) {
      const ang = player.angle + (Math.random() - 0.5) * wSpec.spread;
      bullets.push({
        x: mx, y: my,
        vx: Math.cos(ang) * wSpec.speed,
        vy: Math.sin(ang) * wSpec.speed,
        dmg: wSpec.dmg,
        life: wSpec.range / wSpec.speed,
        char: wSpec.char,
        color: wSpec.col
      });
    }
    const hasWitness = npcs.some(n => Math.hypot(n.x - player.x, n.y - player.y) < 340);
    if (hasWitness) addWanted(1);
  }

  // =========================================================================
  // UPDATE LOOP
  // =========================================================================
  const DIR_ANGLES = [0, Math.PI / 2, Math.PI, -Math.PI / 2];

  function updateAICar(c, dt) {
    if (!c.driver) {
      c.speed *= Math.pow(0.05, dt);
      if (Math.abs(c.speed) < 5) c.speed = 0;
      return;
    }

    let blocked = false;
    const lookX = c.x + Math.cos(c.angle) * 65;
    const lookY = c.y + Math.sin(c.angle) * 65;
    if (Math.hypot(lookX - player.x, lookY - player.y) < 42) blocked = true;
    if (!blocked) {
      for (const other of cars) {
        if (other !== c && Math.hypot(lookX - other.x, lookY - other.y) < 44) { blocked = true; break; }
      }
    }
    if (!blocked && !(c.driver === 'POLICE' && player.wanted > 0)) {
      const nbx = Math.round(c.x / BLOCK_SIZE);
      const nby = Math.round(c.y / BLOCK_SIZE);
      const nix = nbx * BLOCK_SIZE;
      const niy = nby * BLOCK_SIZE;
      let distToStop = 9999;
      if (c.dir === 0 && c.x < nix - 90 && Math.abs(c.y - niy) < 65) distToStop = (nix - 96) - c.x;
      else if (c.dir === 2 && c.x > nix + 90 && Math.abs(c.y - niy) < 65) distToStop = c.x - (nix + 96);
      else if (c.dir === 1 && c.y < niy - 90 && Math.abs(c.x - nix) < 65) distToStop = (niy - 96) - c.y;
      else if (c.dir === 3 && c.y > niy + 90 && Math.abs(c.x - nix) < 65) distToStop = c.y - (niy + 96);
      if (distToStop >= -8 && distToStop < 45) {
        const lgt = getIntersectionLight(nbx, nby);
        const myLight = (c.dir === 0 || c.dir === 2) ? lgt.ew : lgt.ns;
        if (myLight !== 'GREEN') blocked = true;
      }
    }

    if (blocked && !(c.driver === 'POLICE' && player.wanted > 0)) {
      c.speed = Math.max(0, c.speed - 450 * dt);
    } else {
      const targetSpd = (c.driver === 'POLICE' && player.wanted > 0) ? 320 : 210;
      c.speed += (targetSpd - c.speed) * Math.min(1, dt * 3);
    }

    const bx = Math.round(c.x / BLOCK_SIZE);
    const by = Math.round(c.y / BLOCK_SIZE);
    const ix = bx * BLOCK_SIZE, iy = by * BLOCK_SIZE;

    if (c.dir === 0) c.y += (iy + LANE_OFFSET - c.y) * Math.min(1, dt * 5);
    else if (c.dir === 2) c.y += (iy - LANE_OFFSET - c.y) * Math.min(1, dt * 5);
    else if (c.dir === 1) c.x += (ix - LANE_OFFSET - c.x) * Math.min(1, dt * 5);
    else if (c.dir === 3) c.x += (ix + LANE_OFFSET - c.x) * Math.min(1, dt * 5);

    c.angle = DIR_ANGLES[c.dir];

    const nodeKey = `${bx}_${by}`;
    if (c.lastTurnNode !== nodeKey && Math.hypot(c.x - ix, c.y - iy) < 55) {
      c.lastTurnNode = nodeKey;
      let nextDir = c.dir;
      if (bx <= 1 && c.dir === 2) nextDir = 1;
      else if (bx >= 46 && c.dir === 0) nextDir = 3;
      else if (by <= 1 && c.dir === 3) nextDir = 0;
      else if (by >= 46 && c.dir === 1) nextDir = 2;
      else if (c.driver === 'POLICE' && player.wanted > 0) {
        const dx = player.x - c.x, dy = player.y - c.y;
        nextDir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 2) : (dy > 0 ? 1 : 3);
      } else if (Math.random() < 0.35) {
        nextDir = (c.dir + (Math.random() > 0.5 ? 1 : 3)) % 4;
      }
      c.dir = nextDir;
      c.angle = DIR_ANGLES[c.dir];
    }

    const hit = moveWithSlide(c, Math.cos(c.angle) * c.speed * dt, Math.sin(c.angle) * c.speed * dt, 18);
    if (hit) { c.dir = (c.dir + 2) % 4; c.angle = DIR_ANGLES[c.dir]; }
  }

  function update(dt) {
    if (!running || paused) return;

    // 30-Second Jail Countdown (Strictly 1 second per second: 1/s!)
    if (jailTimer > 0) {
      jailTimer = Math.max(0, jailTimer - dt);
      document.getElementById('jail-timer').textContent = `${Math.ceil(jailTimer)}s`;
      sfx.updateEngine(false, 0);
      if (jailTimer <= 0) {
        document.getElementById('jail-overlay').classList.add('hidden');
        player.hp = player.maxHp;
        player.hunger = 90;
        const safePos = getSafeDoorExit(policeStationDoor);
        player.x = safePos.x;
        player.y = safePos.y;
        sfx.playDoor();
        showToast('🔓 Masa tahanan 30 detik selesai! Kamu keluar dari Kantor Polisi.');
      }
      updateHUD();
      return;
    }

    if (timeMode === 'AUTO') autoMinutes = (autoMinutes + dt * 15) % (24 * 60);
    trafficTimer += dt;
    updateWeather(dt);

    if (player.attackCd > 0) player.attackCd -= dt;
    if (player.violationCd > 0) player.violationCd -= dt;
    if (player.shiftCd > 0) player.shiftCd -= dt;
    if (player.bankCd > 0) player.bankCd -= dt;
    if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
    player.hunger = Math.max(0, player.hunger - dt * 0.3);
    if (player.hunger <= 0) player.hp = Math.max(1, player.hp - dt * 1.2);

    if (player.wantedCd > 0) player.wantedCd -= dt;
    if (player.wanted > 0) {
      let minCopDist = 9999;
      for (const n of npcs) {
        if (n.role === 'Polisi' || n.role === 'Polwan') {
          minCopDist = Math.min(minCopDist, Math.hypot(n.x - player.x, n.y - player.y));
        }
      }
      for (const c of cars) {
        if (c.driver === 'POLICE') {
          minCopDist = Math.min(minCopDist, Math.hypot(c.x - player.x, c.y - player.y));
        }
      }
      const bx = Math.max(0, Math.min(GRID_COUNT - 1, Math.floor(player.x / BLOCK_SIZE)));
      const by = Math.max(0, Math.min(GRID_COUNT - 1, Math.floor(player.y / BLOCK_SIZE)));
      const distKey = getDistrictType(bx, by);
      const hidingInNature = distKey === 'FOREST' || distKey === 'PARK';
      const hideDist = hidingInNature ? 240 : 340;
      if (minCopDist > hideDist) {
        escapeTimer += dt * (hidingInNature ? 1.5 : 1.0);
        if (escapeTimer >= 7.0) {
          escapeTimer = 0;
          player.wanted = Math.max(0, player.wanted - 1);
          if (player.wanted === 0) {
            sfx.playSocialGood();
            showToast('🕵️ Berhasil kabur! Kejaran polisi hilang.');
          } else {
            showToast(`🕵️ Menghilang... Bintang turun (${player.wanted}★)`);
          }
        }
      } else {
        escapeTimer = Math.max(0, escapeTimer - dt * 0.5);
      }
      sfx.updateSiren(player.wanted);
    } else {
      escapeTimer = 0;
    }

    let gpUp = false, gpDown = false, gpLeft = false, gpRight = false, gpBrake = false, gpSprint = false;
    let gpSteerVal = 0, gpMoveX = 0, gpMoveY = 0;
    if (navigator.getGamepads) {
      const gps = navigator.getGamepads();
      const gp = gps && Array.from(gps).find(g => g && g.connected);
      if (gp) {
        const ax0 = gp.axes[0] || 0, ax1 = gp.axes[1] || 0;
        const ax2 = gp.axes[2] || 0, ax3 = gp.axes[3] || 0;
        const btnPressed = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed);
        const btnJustPressed = (i) => btnPressed(i) && !prevGpButtons[i];

        const dUp = btnPressed(12), dDown = btnPressed(13), dLeft = btnPressed(14), dRight = btnPressed(15);
        if (Math.abs(ax0) > 0.18) { gpMoveX = ax0; gpSteerVal = ax0; if (ax0 < -0.22) gpLeft = true; if (ax0 > 0.22) gpRight = true; }
        if (Math.abs(ax1) > 0.18) { gpMoveY = ax1; if (ax1 < -0.22) gpUp = true; if (ax1 > 0.22) gpDown = true; }
        if (dLeft) { gpLeft = true; gpMoveX = -1; gpSteerVal = -1; }
        if (dRight) { gpRight = true; gpMoveX = 1; gpSteerVal = 1; }
        if (dUp) { gpUp = true; gpMoveY = -1; }
        if (dDown) { gpDown = true; gpMoveY = 1; }

        if (player.inCar) {
          if (btnPressed(7)) gpUp = true;
          if (btnPressed(6)) gpDown = true;
          gpBrake = btnPressed(1);
        } else {
          if (Math.hypot(ax2, ax3) > 0.22) {
            mouseX = canvas.width / 2 + ax2 * 180;
            mouseY = canvas.height / 2 + ax3 * 180;
          } else if (Math.hypot(gpMoveX, gpMoveY) > 0.25) {
            mouseX = canvas.width / 2 + gpMoveX * 140;
            mouseY = canvas.height / 2 + gpMoveY * 140;
          }
          gpSprint = btnPressed(6) || btnPressed(10);
          if (btnPressed(7)) handleShoot();
        }

        if (btnJustPressed(0)) handleInteract();
        if (btnJustPressed(2)) handleCarToggle();
        if (btnJustPressed(3)) { if (player.inCar) sfx.playHorn(); else toggleWorldMap(); }
        if (btnJustPressed(4)) cycleOwnedWeapon(-1);
        if (btnJustPressed(5)) cycleOwnedWeapon(1);
        if (btnJustPressed(8)) toggleWorldMap();
        if (btnJustPressed(9)) togglePauseToMenu();
        prevGpButtons = gp.buttons.map(b => !!b.pressed);
      }
    }

    const up = keys['KeyW'] || keys['ArrowUp'] || gpUp;
    const down = keys['KeyS'] || keys['ArrowDown'] || gpDown;
    const left = keys['KeyA'] || keys['ArrowLeft'] || gpLeft;
    const right = keys['KeyD'] || keys['ArrowRight'] || gpRight;
    const shift = keys['ShiftLeft'] || keys['ShiftRight'] || gpSprint;
    const space = keys['Space'] || gpBrake;

    if (player.inCar && !currentInterior) {
      const car = player.inCar, spec = car.spec;
      const throttle = (up ? 1 : 0) - (down ? 0.85 : 0);
      if (throttle !== 0) car.speed += throttle * spec.accel * dt;
      else { car.speed *= Math.pow(0.08, dt); if (Math.abs(car.speed) < 5) car.speed = 0; }
      if (space) { car.speed *= Math.pow(0.01, dt); if (Math.abs(car.speed) < 10) car.speed = 0; }

      car.speed = Math.max(-spec.maxSpd * 0.42, Math.min(spec.maxSpd, car.speed));
      const highSpeedDamp = 1 - 0.28 * Math.min(1, Math.abs(car.speed) / spec.maxSpd);
      const steerFactor = Math.min(1, Math.abs(car.speed) / 85) * highSpeedDamp * (car.speed >= 0 ? 1 : -1);
      if (Math.abs(gpSteerVal) > 0.18 && !keys['KeyA'] && !keys['KeyD'] && !keys['ArrowLeft'] && !keys['ArrowRight']) {
        const analogCurve = Math.sign(gpSteerVal) * Math.pow(Math.abs(gpSteerVal), 1.35);
        car.angle += analogCurve * spec.turn * steerFactor * dt;
      } else {
        if (left) car.angle -= spec.turn * steerFactor * dt;
        if (right) car.angle += spec.turn * steerFactor * dt;
      }

      const hit = moveWithSlide(car, Math.cos(car.angle) * car.speed * dt, Math.sin(car.angle) * car.speed * dt, 18);
      if (hit && Math.abs(car.speed) > 65) {
        const impactRatio = Math.min(1.2, Math.abs(car.speed) / spec.maxSpd);
        sfx.playCrash(impactRatio);
        spawnParticles(car.x + Math.cos(car.angle) * 20, car.y + Math.sin(car.angle) * 20, 14, '#ffbe0b', ['*', '#', '!', '+'], 180, 0.55);
        spawnParticles(car.x, car.y, 6, '#fb923c', ['~', '*'], 90, 0.6);
        spawnFloatText(car.x, car.y - 22, '💥 BRAK!', '#ffbe0b');
        shakeTimer = 0.22; shakeIntensity = 6 * impactRatio;
        car.hp = Math.max(0, car.hp - Math.round(impactRatio * 18));
        car.speed *= -0.35;
        if (car.hp <= 0) { destroyCar(car, true); }
      }

      // Damaged car smoke particles
      if (car.hp < 45 && Math.random() < dt * 10) {
        spawnParticles(car.x - Math.cos(car.angle) * 18, car.y - Math.sin(car.angle) * 18, 1, '#94a3b8', ['~', '*'], 40, 0.65);
      }

      // Car-to-Car collision with physics impulse & particles
      for (const other of cars) {
        if (other === car) continue;
        const dx = other.x - car.x;
        const dy = other.y - car.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.1 && dist < 38) {
          const nx = dx / dist, ny = dy / dist;
          const overlap = 38 - dist;
          moveWithSlide(other, nx * overlap * 0.6, ny * overlap * 0.6, 18);
          moveWithSlide(car, -nx * overlap * 0.4, -ny * overlap * 0.4, 18);
          if (Math.abs(car.speed) > 55) {
            const impact = Math.min(1.2, Math.abs(car.speed) / spec.maxSpd);
            sfx.playCrash(impact);
            const cx = (car.x + other.x) / 2, cy = (car.y + other.y) / 2;
            spawnParticles(cx, cy, 16, '#ff2a85', ['*', '#', '!'], 200, 0.55);
            spawnParticles(cx, cy, 8, '#ffbe0b', ['+', '*'], 140, 0.45);
            spawnFloatText(cx, cy - 20, '💥 TABRAKAN!', '#ff2a85');
            shakeTimer = 0.25; shakeIntensity = 7 * impact;
            other.speed = Math.min(other.spec.maxSpd, Math.abs(car.speed) * 0.55);
            other.angle = Math.atan2(ny, nx);
            car.speed *= 0.45;
            car.hp = Math.max(0, car.hp - 16);
            other.hp = Math.max(0, other.hp - 24);
            if (other.driver === 'POLICE' || impact > 0.45) addWanted(1);
            if (other.hp <= 0) destroyCar(other, true);
            if (car.hp <= 0) { destroyCar(car, true); break; }
          }
        }
      }

      if (player.inCar === car) {
        player.x = car.x; player.y = car.y; player.angle = car.angle;
        sfx.updateEngine(true, car.speed / spec.maxSpd);
      }

      // Red Light Traffic Violation Check (exempt Police, Firetruck, Ambulance & emergency missions)
      const isEmergencyVeh = ['POLICE', 'FIRETRUCK', 'AMBULANCE'].includes(car.spec.type) || (activeMission && ['POLICE', 'FIRE', 'MEDIC'].includes(activeMission.kind));
      if (!isEmergencyVeh && Math.abs(car.speed) > 95 && player.violationCd <= 0) {
        const ibx = Math.round(car.x / BLOCK_SIZE);
        const iby = Math.round(car.y / BLOCK_SIZE);
        const iix = ibx * BLOCK_SIZE, iiy = iby * BLOCK_SIZE;
        if (hasTrafficLight(ibx, iby) && Math.abs(car.x - iix) < 62 && Math.abs(car.y - iiy) < 62) {
          const vx = Math.cos(car.angle) * car.speed;
          const vy = Math.sin(car.angle) * car.speed;
          const lgt = getIntersectionLight(ibx, iby);
          const ranRed = (Math.abs(vx) > Math.abs(vy) && lgt.ew === 'RED') || (Math.abs(vy) > Math.abs(vx) && lgt.ns === 'RED');
          if (ranRed) {
            player.violationCd = 4.5;
            addWanted(1);
            sfx.playSocialBad();
            showToast('🚨 LANGGAR LAMPU MERAH! +1 ★ Polisi!');
            spawnFloatText(player.x, player.y - 26, '🚨 LAMPU MERAH! +★', '#ff2a85');
          }
        }
      }
    } else {
      sfx.updateEngine(false, 0);
      // Mouse aim!
      player.angle = Math.atan2(mouseY - canvas.height / 2, mouseX - canvas.width / 2);

      let mx = (right ? 1 : 0) - (left ? 1 : 0);
      let my = (down ? 1 : 0) - (up ? 1 : 0);
      const mag = Math.hypot(mx, my);
      if (mag > 0) {
        mx /= mag; my /= mag;
        const sprinting = shift && player.stamina > 5;
        const spd = sprinting ? 290 : 175;
        if (sprinting) player.stamina = Math.max(0, player.stamina - dt * 22);
        else player.stamina = Math.min(100, player.stamina + dt * 12);
        moveWithSlide(player, mx * spd * dt, my * spd * dt, player.radius);
        player.walkAnim += dt * (sprinting ? 14 : 9);
        sfx.playStep();
      } else {
        player.stamina = Math.min(100, player.stamina + dt * 18);
      }
    }

    // Bullets update
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      let remove = b.life <= 0 || collidesWithWorld(b.x, b.y, 3);
      if (!remove) {
        for (const c of cars) {
          if (c !== player.inCar && Math.hypot(c.x - b.x, c.y - b.y) < 25) {
            c.hp -= b.dmg * 0.7;
            spawnParticles(b.x, b.y, 6, '#ffbe0b', ['*', '#'], 120, 0.35);
            if (c.hp <= 0) destroyCar(c, true);
            remove = true;
            break;
          }
        }
      }
      if (!remove) {
        for (const n of npcs) {
          if (Math.hypot(n.x - b.x, n.y - b.y) < 18) {
            n.hp -= b.dmg;
            n.mood = 'ANGRY';
            n.chatLine = '💥 ARGH!';
            n.chatTimer = 1.5;
            spawnParticles(b.x, b.y, 8, '#ff2a85', ['*', '!'], 130, 0.4);
            if (n.hp <= 0) {
              const drop = 20 + Math.floor(Math.random() * 35);
              player.cash += drop;
              spawnFloatText(n.x, n.y, `+$${drop}`, '#38ef7d');
              sfx.playCash();
            }
            remove = true;
            break;
          }
        }
      }
      if (remove) bullets.splice(i, 1);
    }

    if (!currentInterior) {
      for (const c of cars) {
        if (c === player.inCar) continue;
        updateAICar(c, dt);
        if (Math.hypot(c.x - player.x, c.y - player.y) < 30 && Math.abs(c.speed) > 40) {
          if (player.inCar) { sfx.playCrash(0.7); c.speed = 0; player.inCar.speed *= 0.35; }
          else { player.hp = Math.max(0, player.hp - 8); sfx.playCrash(0.5); c.speed = 0; if (player.hp <= 0) handleRespawn(); }
        }
      }

      // Enemy (Police) bullets update
      for (let i = enemyBullets.length - 1; i >= 0; i--) {
        const eb = enemyBullets[i];
        eb.x += eb.vx * dt;
        eb.y += eb.vy * dt;
        eb.life -= dt;
        let rem = eb.life <= 0 || collidesWithWorld(eb.x, eb.y, 3);
        if (!rem && Math.hypot(player.x - eb.x, player.y - eb.y) < 18) {
          player.hp = Math.max(0, player.hp - eb.dmg);
          spawnParticles(eb.x, eb.y, 5, '#ff2a85', ['*', '!'], 90, 0.3);
          rem = true;
          if (player.hp <= 0) handleRespawn();
        }
        if (rem) enemyBullets.splice(i, 1);
      }

      for (const n of npcs) {
        if (n.chatTimer > 0) n.chatTimer -= dt;
        if (n.shootCd > 0) n.shootCd -= dt;
        n.timer -= dt;
        const isCop = n.role === 'Polisi' || n.role === 'Polwan';

        if (isCop && player.wanted > 0) {
          const distP = Math.hypot(player.x - n.x, player.y - n.y);
          n.angle = Math.atan2(player.y - n.y, player.x - n.x);
          const moveSpd = 148;
          const hit = moveWithSlide(n, Math.cos(n.angle) * moveSpd * dt, Math.sin(n.angle) * moveSpd * dt, n.radius);
          if (hit) n.angle += Math.PI * 0.5;
          if (distP < 310 && (!n.shootCd || n.shootCd <= 0)) {
            n.shootCd = 1.35;
            sfx.playShoot('PISTOL');
            enemyBullets.push({
              x: n.x, y: n.y,
              vx: Math.cos(n.angle) * 560, vy: Math.sin(n.angle) * 560,
              dmg: 7, life: 0.65, char: '•', color: '#ff2a85'
            });
            n.chatLine = '👮 BERHENTI!'; n.chatTimer = 1.2;
          }
          if (distP < 26 && !player.inCar) {
            n.arrestProg = (n.arrestProg || 0) + dt;
            n.chatLine = '🚓 MENYERAH!'; n.chatTimer = 0.8;
            if (n.arrestProg >= 1.2) { n.arrestProg = 0; triggerArrest(); return; }
          } else {
            n.arrestProg = 0;
          }
        } else {
          if (n.timer <= 0) {
            n.timer = 1.8 + Math.random() * 2.8;
            n.angle += (Math.random() - 0.5) * 1.4;
          }
          const stepSpd = n.speed || 55;
          const nx = n.x + Math.cos(n.angle) * stepSpd * dt;
          const ny = n.y + Math.sin(n.angle) * stepSpd * dt;
          const currentlyRoad = isRoadAsphalt(n.x, n.y);
          const nextRoad = isRoadAsphalt(nx, ny);

          if (nextRoad && !currentlyRoad) {
            const zebra = getZebraCrossingInfo(nx, ny);
            if (!zebra) {
              // Stay on sidewalk: turn back onto sidewalk!
              n.angle += Math.PI * 0.65;
            } else if (!zebra.safe) {
              // Wait at red pedestrian light before zebra crossing!
              if (n.chatTimer <= 0 && Math.random() < 0.03) {
                n.chatLine = '🚦 Tunggu Hijau'; n.chatTimer = 1.2;
              }
            } else {
              moveWithSlide(n, Math.cos(n.angle) * stepSpd * dt, Math.sin(n.angle) * stepSpd * dt, n.radius);
            }
          } else if (currentlyRoad) {
            const zebra = getZebraCrossingInfo(n.x, n.y);
            if (zebra) {
              // Keep walking steadily across the zebra cross
              moveWithSlide(n, Math.cos(n.angle) * stepSpd * 1.35 * dt, Math.sin(n.angle) * stepSpd * 1.35 * dt, n.radius);
            } else {
              // Steer back onto nearest sidewalk if ever pushed onto asphalt
              const pos = randomSidewalkPosNear(n.x, n.y, 20, 140);
              if (pos) { n.x = pos.x; n.y = pos.y; }
            }
          } else {
            const hit = moveWithSlide(n, Math.cos(n.angle) * stepSpd * dt, Math.sin(n.angle) * stepSpd * dt, n.radius);
            if (hit) n.angle += Math.PI * 0.75;
          }
        }

        if (player.inCar && Math.abs(player.inCar.speed) > 120 && Math.hypot(n.x - player.x, n.y - player.y) < 28) {
          n.hp = 0; sfx.playCrash(0.6); addWanted(1);
          spawnParticles(n.x, n.y, 12, '#ff2a85', ['*', '!', '#'], 160, 0.5);
          shakeTimer = 0.18; shakeIntensity = 5;
          showToast('🚨 Menabrak pejalan kaki! +1 ★ Polisi!');
        }
      }

      if (waypoint && Math.hypot(waypoint.x - player.x, waypoint.y - player.y) < 75) {
        waypoint = null;
        sfx.playSocialGood();
        showToast('📍 Kamu telah tiba di tujuan Denah!');
      }

      const missionReachR = (activeMission && activeMission.fireBuilding)
        ? Math.max(activeMission.fireBuilding.w, activeMission.fireBuilding.h) * 0.55 + 70
        : 85;
      if (activeMission && Math.hypot(activeMission.tx - player.x, activeMission.ty - player.y) < missionReachR) {
        if ((activeMission.kind === 'TAXI' || activeMission.kind === 'MEDIC') && activeMission.stage === 1) {
          activeMission.stage = 2;
          activeMission.tx = activeMission.dropX;
          activeMission.ty = activeMission.dropY;
          activeMission.title = activeMission.kind === 'TAXI' ? 'Antar Penumpang ke Tujuan' : 'Bawa Pasien ke Kantor Ambulan';
          activeMission.marker = activeMission.kind === 'TAXI' ? '🎯 TUJUAN TAKSI' : '🏥 RUMAH SAKIT';
          sfx.playSocialGood();
          showToast(activeMission.kind === 'TAXI' ? 'Penumpang naik! Antar ke tujuan.' : 'Pasien di ambulans! Bawa ke RS.');
          updateMissionHUD();
        } else {
          if (activeMission.kind === 'FIRE') {
            if (activeMission.fireBuilding) activeMission.fireBuilding.onFire = false;
            spawnParticles(activeMission.tx, activeMission.ty, 24, '#38bdf8', ['*', '~', '+'], 190, 0.8);
            showToast(`🚒 Api padam & rumah kembali normal! +$${activeMission.reward} & +25 REP`);
          } else {
            showToast(`MISI SELESAI! +$${activeMission.reward} & +25 REP`);
          }
          player.cash += activeMission.reward; player.rep += 25; sfx.playCash();
          activeMission = null;
          updateMissionHUD();
        }
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const f = floatTexts[i]; f.y -= 32 * dt; f.life -= dt;
      if (f.life <= 0) floatTexts.splice(i, 1);
    }

    maintainEntities();
    updateHUD();
  }

  function handleRespawn() {
    if (player.wanted > 0) { triggerArrest(); return; }
    currentInterior = null;
    player.hp = 100; player.hunger = 80; player.wanted = 0; player.inCar = null;
    player.cash = Math.max(0, player.cash - 50);
    player.x = START_BX * BLOCK_SIZE + LANE_OFFSET; player.y = START_BY * BLOCK_SIZE + LANE_OFFSET;
    showToast('Kamu pingsan & dirawat di Klinik! Biaya -$50');
  }

  // =========================================================================
  // RENDERING (Top-Down 3D ASCII + Mouse Aim Reticle)
  // =========================================================================
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);

  function drawASCIIBuilding3D(b, camCenterX, camCenterY) {
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    const offX = (cx - camCenterX) * b.height;
    const offY = (cy - camCenterY) * b.height;
    const rx = b.x + offX;
    const ry = b.y + offY;

    const layers = 4;
    ctx.font = 'bold 12px monospace';
    for (let l = 1; l < layers; l++) {
      const t = l / layers;
      const lx = b.x + offX * t;
      const ly = b.y + offY * t;
      ctx.fillStyle = b.color + (l === layers - 1 ? 'bb' : '66');
      for (let x = lx; x <= lx + b.w; x += ASCII_STEP) {
        if (offY > 0) ctx.fillText('#', x, ly);
        if (offY < 0) ctx.fillText('#', x, ly + b.h);
      }
      for (let y = ly; y <= ly + b.h; y += ASCII_STEP) {
        if (offX > 0) ctx.fillText(':', lx, y);
        if (offX < 0) ctx.fillText(':', lx + b.w, y);
      }
    }

    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.fillRect(rx, ry, b.w, b.h);
    ctx.fillStyle = b.color;
    for (let x = rx; x <= rx + b.w; x += ASCII_STEP) {
      ctx.fillText(x === rx || x + ASCII_STEP > rx + b.w ? '+' : '-', x, ry);
      ctx.fillText(x === rx || x + ASCII_STEP > rx + b.w ? '+' : '-', x, ry + b.h);
    }
    for (let y = ry + ASCII_STEP; y < ry + b.h; y += ASCII_STEP) {
      ctx.fillText('|', rx, y);
      ctx.fillText('|', rx + b.w, y);
    }
    const chars = ['#', ':', '.', '*', '0', '^'];
    for (let y = ry + ASCII_STEP; y < ry + b.h - 8; y += ASCII_STEP) {
      for (let x = rx + ASCII_STEP; x < rx + b.w - 8; x += ASCII_STEP) {
        const ch = chars[((Math.floor(x / ASCII_STEP) * 7 + Math.floor(y / ASCII_STEP) * 13 + b.seed) >>> 0) % chars.length];
        ctx.fillStyle = ch === '#' || ch === '0' ? b.color : b.color + '77';
        ctx.fillText(ch, x, y);
      }
    }
    if (b.onFire) {
      const t = performance.now() * 0.008;
      ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
      ctx.fillRect(rx, ry, b.w, b.h);
      const fireChars = ['🔥', '*', '^', '#'];
      for (let fy = ry + 12; fy < ry + b.h - 8; fy += 28) {
        for (let fx = rx + 14; fx < rx + b.w - 8; fx += 28) {
          const idx = Math.floor(t + fx * 0.1 + fy * 0.1) % fireChars.length;
          ctx.fillStyle = idx % 2 === 0 ? '#ff4d00' : '#ffbe0b';
          ctx.font = 'bold 16px monospace';
          ctx.fillText(fireChars[idx], fx + Math.sin(t + fy) * 3, fy + Math.cos(t + fx) * 3);
        }
      }
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(rx + b.w / 2 - 58, ry - 18, 116, 16);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('🔥 KEBAKARAN!', rx + b.w / 2, ry - 10);
    }

    ctx.fillStyle = '#000000';
    ctx.fillRect(rx + b.w / 2 - 42, ry + b.h / 2 - 10, 84, 20);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(b.sign, rx + b.w / 2, ry + b.h / 2);
  }

  function renderInteriorTopDown(w, h) {
    const v = currentInterior.venue;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w / 2 - player.x, h / 2 - player.y);
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#2b3344';
    for (let fy = -140; fy <= 140; fy += 24) {
      for (let fx = -220; fx <= 220; fx += 24) {
        ctx.fillText((fx + fy) % 2 === 0 ? '.' : '+', fx, fy);
      }
    }

    ctx.fillStyle = v.color;
    for (let wx = -240; wx <= 240; wx += 16) {
      ctx.fillText('#', wx, -160);
      if (Math.abs(wx) > 52) ctx.fillText('#', wx, 160);
    }
    for (let wy = -144; wy <= 144; wy += 16) {
      ctx.fillText('|', -240, wy);
      ctx.fillText('|', 240, wy);
    }

    ctx.fillStyle = v.color;
    ctx.fillText(`=== ${v.label} ===`, 0, -135);

    ctx.fillStyle = '#facc15';
    ctx.fillText('+----------------------------+', 0, -110);
    ctx.fillText('|====== KASIR / COUNTER =====|', 0, -92);
    ctx.fillText('+----------------------------+', 0, -75);

    ctx.font = 'bold 20px monospace';
    ctx.fillText(v.keeper.split(' ')[0], 0, -56);
    ctx.font = '11px monospace';
    ctx.fillStyle = '#4ade80';
    ctx.fillText(v.keeper, 0, -38);
    ctx.font = 'bold 14px monospace';

    ctx.fillStyle = '#00f5d4';
    ctx.fillText('(o)   (o)', -160, 0);
    ctx.fillText('(o)   (o)', 160, 0);
    ctx.fillStyle = '#c084fc';
    ctx.fillText('{***}', -170, -90);
    ctx.fillText('{***}', 170, -90);

    ctx.fillStyle = '#ff2a85';
    ctx.fillText('[ EXIT / KELUAR ]', 0, 152);

    ctx.strokeStyle = '#f3d678';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(player.x, player.y, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.font = '20px monospace';
    ctx.fillText(player.avatar, player.x, player.y);
    ctx.fillStyle = '#ffe28a';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(player.name, player.x, player.y - 20);
    ctx.restore();
  }

  function render() {
    const w = canvas.width, h = canvas.height;
    if (currentInterior) {
      renderInteriorTopDown(w, h);
      renderMinimap();
      return;
    }

    const sx = shakeTimer > 0 ? (Math.random() - 0.5) * shakeIntensity * 2 : 0;
    const sy = shakeTimer > 0 ? (Math.random() - 0.5) * shakeIntensity * 2 : 0;
    const camX = player.x - w / 2 + sx;
    const camY = player.y - h / 2 + sy;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(-camX, -camY);

    const bx0 = Math.max(0, Math.floor(camX / BLOCK_SIZE));
    const bx1 = Math.min(GRID_COUNT - 1, Math.floor((camX + w) / BLOCK_SIZE));
    const by0 = Math.max(0, Math.floor(camY / BLOCK_SIZE));
    const by1 = Math.min(GRID_COUNT - 1, Math.floor((camY + h) / BLOCK_SIZE));

    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const visibleBuildings = [];

    const isWBlk = (gx, gy) => {
      if (gx < 0 || gy < 0 || gx >= GRID_COUNT || gy >= GRID_COUNT) return true;
      const dk = getDistrictType(gx, gy);
      return dk === 'OCEAN' || dk === 'LAKE';
    };
    const waveShift = Math.sin(performance.now() * 0.002) * 3;
    const waterBlocks = [];

    // Pass 1: Land roads, intersections (skipping water edges), beach sand, forest, park
    for (let by = by0; by <= by1; by++) {
      for (let bx = bx0; bx <= bx1; bx++) {
        const blk = getBlock(bx, by);
        const x = blk.x, y = blk.y;
        for (const b of blk.buildings) visibleBuildings.push(b);

        if (isWBlk(bx, by)) {
          waterBlocks.push(blk);
          continue;
        }

        if (blk.distKey === 'BEACH') {
          const touchOceanRight = isWBlk(bx + 1, by);
          const touchOceanBottom = isWBlk(bx, by + 1);
          const sx = x + ROAD_W / 2;
          const sy = y + ROAD_W / 2;
          const sw = BLOCK_SIZE - ROAD_W / 2 + (touchOceanRight ? 0 : -ROAD_W / 2);
          const sh = BLOCK_SIZE - ROAD_W / 2 + (touchOceanBottom ? 0 : -ROAD_W / 2);
          ctx.fillStyle = '#332509';
          ctx.fillRect(sx, sy, sw, sh);
        } else if (blk.distKey === 'FOREST' || blk.distKey === 'PARK') {
          ctx.fillStyle = 'rgba(34, 197, 94, 0.12)';
          ctx.fillRect(x + ROAD_W / 2, y + ROAD_W / 2, BLOCK_SIZE - ROAD_W, BLOCK_SIZE - ROAD_W);
        }

        const wLeft = isWBlk(bx - 1, by);
        const wUp = isWBlk(bx, by - 1);
        const wDiag = isWBlk(bx - 1, by - 1);

        ctx.fillStyle = '#2a3346';
        for (let k = ROAD_W / 2; k < BLOCK_SIZE - ROAD_W / 2; k += 32) {
          if (!wUp) { ctx.fillText('.', x + k, y - 38); ctx.fillText('.', x + k, y + 38); }
          if (!wLeft) { ctx.fillText('.', x - 38, y + k); ctx.fillText('.', x + 38, y + k); }
        }
        ctx.fillStyle = '#eab308';
        for (let k = ROAD_W / 2 + 16; k < BLOCK_SIZE - ROAD_W / 2; k += 48) {
          if (!wUp) ctx.fillText('=', x + k, y);
          if (!wLeft) ctx.fillText('|', x, y + k);
        }

        if (hasTrafficLight(bx, by)) {
          // Zebra Crossings only on non-water edges
          ctx.fillStyle = '#e2e8f0';
          for (let z = -66; z <= 66; z += 14) {
            if (!wUp && !wDiag) ctx.fillText('|||', x + z, y - 94);
            if (!wLeft) ctx.fillText('|||', x + z, y + 94);
            if (!wLeft && !wDiag) ctx.fillText('===', x - 94, y + z);
            if (!wUp) ctx.fillText('===', x + 94, y + z);
          }

          // Traffic Light Poles & Live Signals + Countdown Timer
          const lgt = getIntersectionLight(bx, by);
          const ewCol = lgt.ew === 'GREEN' ? '#38ef7d' : lgt.ew === 'YELLOW' ? '#ffbe0b' : '#ff2a55';
          const nsCol = lgt.ns === 'GREEN' ? '#38ef7d' : lgt.ns === 'YELLOW' ? '#ffbe0b' : '#ff2a55';
          const corners = [
            [x - 86, y - 86, wDiag],
            [x + 86, y - 86, wUp],
            [x - 86, y + 86, wLeft],
            [x + 86, y + 86, false]
          ];
          for (const [cx, cy, blocked] of corners) {
            if (blocked) continue;
            ctx.fillStyle = '#050811';
            ctx.fillRect(cx - 20, cy - 12, 40, 24);
            ctx.strokeStyle = '#d4af37';
            ctx.lineWidth = 1;
            ctx.strokeRect(cx - 20, cy - 12, 40, 24);
            ctx.font = 'bold 10px monospace';
            ctx.fillStyle = ewCol;
            ctx.fillText('●', cx - 10, cy - 5);
            ctx.fillText(`${lgt.ewRem}s`, cx - 10, cy + 6);
            ctx.fillStyle = nsCol;
            ctx.fillText('●', cx + 10, cy - 5);
            ctx.fillText(`${lgt.nsRem}s`, cx + 10, cy + 6);
          }
          ctx.font = 'bold 12px monospace';
        }

        if (blk.distKey !== 'BEACH') {
          ctx.fillStyle = '#9e8648';
          for (let k = ROAD_W / 2; k <= BLOCK_SIZE - ROAD_W / 2; k += ASCII_STEP) {
            ctx.fillText('=', x + k, y + ROAD_W / 2 + 8);
            ctx.fillText('=', x + k, y + BLOCK_SIZE - ROAD_W / 2 - 8);
            ctx.fillText('|', x + ROAD_W / 2 + 8, y + k);
            ctx.fillText('|', x + BLOCK_SIZE - ROAD_W / 2 - 8, y + k);
          }
        }

        const isNature = ['FOREST', 'BEACH', 'PARK'].includes(blk.distKey);
        ctx.fillStyle = blk.dist.color + (isNature ? 'dd' : '44');
        const step = isNature ? 28 : 48;
        const maxGx = (blk.distKey === 'BEACH' && isWBlk(bx + 1, by)) ? (x + BLOCK_SIZE - 12) : (x + BLOCK_SIZE - ROAD_W / 2 - 16);
        const maxGy = (blk.distKey === 'BEACH' && isWBlk(bx, by + 1)) ? (y + BLOCK_SIZE - 12) : (y + BLOCK_SIZE - ROAD_W / 2 - 16);
        for (let gy = y + ROAD_W / 2 + 24; gy < maxGy; gy += step) {
          for (let gx = x + ROAD_W / 2 + 24; gx < maxGx; gx += step) {
            let gChar = blk.dist.glyph;
            if (blk.distKey === 'FOREST') gChar = ((gx + gy) % 56 === 0) ? '🌲' : '▲';
            else if (blk.distKey === 'BEACH') gChar = ((gx * 3 + gy) % 84 === 0) ? '⛱' : ((gx + gy) % 56 === 0 ? '🌴' : '·');
            else if (blk.distKey === 'PARK') gChar = ((gx + gy) % 56 === 0) ? '♣' : '^';
            ctx.fillText(gChar, gx, gy);
          }
        }
      }
    }

    // Pass 2: Continuous Lake & Ocean water tiles (drawn over any intersection overlap)
    for (const blk of waterBlocks) {
      const x = blk.x, y = blk.y;
      const bx = blk.bx, by = blk.by;
      const wLeft = isWBlk(bx - 1, by);
      const wUp = isWBlk(bx, by - 1);
      const rx = wLeft ? x : x - ROAD_W / 2;
      const ry = wUp ? y : y - ROAD_W / 2;
      const rw = BLOCK_SIZE + (wLeft ? 1 : ROAD_W / 2 + 1);
      const rh = BLOCK_SIZE + (wUp ? 1 : ROAD_W / 2 + 1);

      ctx.fillStyle = blk.distKey === 'OCEAN' ? '#07223d' : '#0b3559';
      ctx.fillRect(rx, ry, rw, rh);
      ctx.fillStyle = blk.distKey === 'OCEAN' ? '#38bdf8bb' : '#22d3eedd';
      for (let gy = ry + 16; gy < ry + rh - 8; gy += 32) {
        for (let gx = rx + 16; gx < rx + rw - 8; gx += 32) {
          const ch = ((Math.floor(gx) + Math.floor(gy)) % 64 === 0) ? '≈' : '~';
          ctx.fillText(ch, gx + waveShift, gy);
        }
      }
      ctx.fillStyle = '#fde047';
      if (!wUp) {
        for (let gx = rx; gx < rx + rw; gx += 16) ctx.fillText('~', gx, ry + 5);
      }
      if (!wLeft) {
        for (let gy = ry; gy < ry + rh; gy += 16) ctx.fillText('~', rx + 5, gy);
      }
    }

    if (activeMission) {
      ctx.fillStyle = '#ff2a85';
      ctx.font = 'bold 14px monospace';
      ctx.fillText(activeMission.marker || '🎯 (!TARGET!)', activeMission.tx, activeMission.ty);
    }

    const tInfo = getCurrentTimeInfo();
    const isNight = tInfo.h < 6 || tInfo.h >= 18;
    for (const c of cars) {
      if (c.x < camX - 80 || c.x > camX + w + 80 || c.y < camY - 80 || c.y > camY + h + 80) continue;
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.angle);

      if ((isNight || c.driver) && Math.abs(c.speed) > 10) {
        const grad = ctx.createLinearGradient(20, 0, 120, 0);
        grad.addColorStop(0, 'rgba(255, 240, 150, 0.28)');
        grad.addColorStop(1, 'rgba(255, 240, 150, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(20, -10); ctx.lineTo(120, -34); ctx.lineTo(120, 34); ctx.lineTo(20, 10);
        ctx.closePath(); ctx.fill();
      }

      if (c.spec.type === 'POLICE' && (player.wanted > 0 || c.driver)) {
        const flash = Math.floor(performance.now() / 150) % 2 === 0;
        ctx.fillStyle = flash ? '#ff2a85' : '#3a86ff';
        ctx.font = 'bold 11px monospace';
        ctx.fillText('!*!', 0, -14);
      }

      ctx.fillStyle = '#000000';
      ctx.fillRect(-c.spec.w / 2, -10, c.spec.w, 20);
      ctx.fillStyle = c.color;
      ctx.font = 'bold 12px monospace';
      ctx.fillText(c.spec.label, 0, 0);
      ctx.restore();

      // Vehicle Type Name Badge above every car
      ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
      ctx.fillRect(c.x - 26, c.y - 28, 52, 13);
      ctx.fillStyle = c.color;
      ctx.font = 'bold 9px monospace';
      ctx.fillText(c.spec.type, c.x, c.y - 21);
      if (c.serviceVeh && player.inCar !== c) {
        const pulse = Math.sin(performance.now() * 0.008) * 3;
        ctx.fillStyle = '#f3d678';
        ctx.font = 'bold 11px monospace';
        ctx.fillText(`▼ DINAS`, c.x, c.y - 40 + pulse);
      }
    }

    for (const n of npcs) {
      if (n.x < camX - 50 || n.x > camX + w + 50 || n.y < camY - 50 || n.y > camY + h + 50) continue;
      ctx.font = '18px monospace';
      ctx.fillText(n.ascii, n.x, n.y);
      if (n.chatTimer > 0 && n.chatLine) {
        ctx.fillStyle = '#ffffff';
        ctx.font = '10px monospace';
        ctx.fillText(n.chatLine, n.x, n.y - 18);
      }
    }

    // Bullets (Player & Police)
    for (const b of bullets) {
      ctx.fillStyle = b.color;
      ctx.font = 'bold 14px monospace';
      ctx.fillText(b.char, b.x, b.y);
    }
    for (const eb of enemyBullets) {
      ctx.fillStyle = eb.color;
      ctx.font = 'bold 14px monospace';
      ctx.fillText(eb.char, eb.x, eb.y);
    }

    // Player Emoji Avatar + Gold Ring + Mouse Aim Line
    if (!player.inCar) {
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(player.x, player.y);
      ctx.lineTo(player.x + Math.cos(player.angle) * 140, player.y + Math.sin(player.angle) * 140);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.save();
      ctx.translate(player.x, player.y);
      const bob = Math.sin(player.walkAnim) * 2;
      ctx.strokeStyle = '#f3d678';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, bob, 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#d4af37';
      ctx.font = 'bold 13px monospace';
      ctx.fillText('*', Math.cos(player.angle) * 17, bob + Math.sin(player.angle) * 17);
      ctx.font = '20px monospace';
      ctx.fillText(player.avatar, 0, bob);
      ctx.fillStyle = '#ffe28a';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(player.name, 0, bob - 20);
      ctx.restore();
    }

    visibleBuildings.sort((a, b) => {
      const da = Math.hypot(a.x + a.w / 2 - player.x, a.y + a.h / 2 - player.y);
      const db = Math.hypot(b.x + b.w / 2 - player.x, b.y + b.h / 2 - player.y);
      return db - da;
    });
    for (const b of visibleBuildings) drawASCIIBuilding3D(b, player.x, player.y);

    // Draw Shop Front Doors AFTER buildings so they are ALWAYS synced & visible!
    for (const v of getVenuesNear(player.x, player.y, Math.max(w, h) + 200)) {
      if (v.x < camX - 60 || v.x > camX + w + 60 || v.y < camY - 60 || v.y > camY + h + 60) continue;
      ctx.fillStyle = '#000000';
      ctx.fillRect(v.x - 36, v.y - 22, 72, 32);
      ctx.strokeStyle = v.color;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(v.x - 36, v.y - 22, 72, 32);
      ctx.fillStyle = v.color;
      ctx.font = 'bold 12px monospace';
      ctx.fillText(v.ascii, v.x, v.y - 11);
      ctx.font = 'bold 9px monospace';
      ctx.fillText(v.label, v.x, v.y + 2);
    }

    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.font = `bold ${p.size}px monospace`;
      ctx.fillText(p.char, p.x, p.y);
    }
    ctx.globalAlpha = 1;

    for (const f of floatTexts) {
      ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.fillStyle = f.color;
      ctx.font = 'bold 13px monospace';
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;

    if (waypoint) {
      ctx.fillStyle = '#f3d678';
      ctx.font = 'bold 16px monospace';
      ctx.fillText('📍 DENAH', waypoint.x, waypoint.y);
    }

    const drawNavArrow = (tx, ty, col, radiusOff) => {
      const distPx = Math.hypot(tx - player.x, ty - player.y);
      if (distPx < 55) return;
      const ang = Math.atan2(ty - player.y, tx - player.x);
      const ax = player.x + Math.cos(ang) * radiusOff;
      const ay = player.y + Math.sin(ang) * radiusOff;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(ang);
      ctx.fillStyle = col;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(12, 0); ctx.lineTo(-7, -7); ctx.lineTo(-4, 0); ctx.lineTo(-7, 7);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = col;
      ctx.font = 'bold 10px monospace';
      ctx.fillText(`${Math.round(distPx / METER_PX)}m`, ax, ay + 14);
    };
    if (activeMission) drawNavArrow(activeMission.tx, activeMission.ty, '#ff2a85', 54);
    if (waypoint) drawNavArrow(waypoint.x, waypoint.y, '#f3d678', activeMission ? 74 : 54);

    ctx.restore();

    // Mouse Aim Reticle
    if (!player.inCar) {
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(mouseX, mouseY, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#f3d678';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('+', mouseX, mouseY);
    }

    let timeTint = null;
    if (tInfo.h >= 19 || tInfo.h < 5) timeTint = 'rgba(4, 8, 24, 0.34)';
    else if (tInfo.h >= 16 && tInfo.h < 19) timeTint = 'rgba(255, 110, 40, 0.12)';
    else if (tInfo.h >= 5 && tInfo.h < 11) timeTint = 'rgba(255, 200, 120, 0.06)';
    if (timeTint) { ctx.fillStyle = timeTint; ctx.fillRect(0, 0, w, h); }

    const curW = WEATHERS[weatherIdx];
    if (curW.tint) { ctx.fillStyle = curW.tint; ctx.fillRect(0, 0, w, h); }
    if (weatherParticles.length > 0) {
      ctx.font = 'bold 13px monospace';
      ctx.fillStyle = curW.id === 'RAIN' || curW.id === 'STORM' ? 'rgba(0, 245, 212, 0.6)' : 'rgba(226, 232, 240, 0.45)';
      for (const wp of weatherParticles) ctx.fillText(wp.char, wp.x, wp.y);
    }
    if (lightningAlpha > 0) { ctx.fillStyle = `rgba(255, 255, 255, ${lightningAlpha})`; ctx.fillRect(0, 0, w, h); }

    renderMinimap();
  }

  // =========================================================================
  // MINIMAP & 3KM WORLD MAP
  // =========================================================================
  function renderMinimap() {
    const mw = miniCanvas.width, mh = miniCanvas.height;
    miniCtx.fillStyle = '#050811';
    miniCtx.fillRect(0, 0, mw, mh);

    const scale = 0.045;
    miniCtx.save();
    miniCtx.translate(mw / 2, mh / 2);

    const refX = currentInterior ? currentInterior.returnX : player.x;
    const refY = currentInterior ? currentInterior.returnY : player.y;

    const bx0 = Math.max(0, Math.floor((refX - 1600) / BLOCK_SIZE));
    const bx1 = Math.min(GRID_COUNT - 1, Math.floor((refX + 1600) / BLOCK_SIZE));
    const by0 = Math.max(0, Math.floor((refY - 1600) / BLOCK_SIZE));
    const by1 = Math.min(GRID_COUNT - 1, Math.floor((refY + 1600) / BLOCK_SIZE));

    for (let by = by0; by <= by1; by++) {
      for (let bx = bx0; bx <= bx1; bx++) {
        const blk = getBlock(bx, by);
        miniCtx.fillStyle = blk.dist.color + '44';
        for (const b of blk.buildings) {
          miniCtx.fillRect((b.x - refX) * scale, (b.y - refY) * scale, b.w * scale, b.h * scale);
        }
      }
    }

    for (const v of getVenuesNear(refX, refY, 1800)) {
      const dx = (v.x - refX) * scale, dy = (v.y - refY) * scale;
      if (Math.abs(dx) < mw / 2 && Math.abs(dy) < mh / 2) {
        miniCtx.fillStyle = v.color;
        miniCtx.fillRect(dx - 2, dy - 2, 4, 4);
      }
    }

    if (waypoint) {
      const wx = Math.max(-mw / 2 + 5, Math.min(mw / 2 - 5, (waypoint.x - refX) * scale));
      const wy = Math.max(-mh / 2 + 5, Math.min(mh / 2 - 5, (waypoint.y - refY) * scale));
      miniCtx.strokeStyle = 'rgba(243, 214, 120, 0.75)';
      miniCtx.lineWidth = 1.5;
      miniCtx.setLineDash([4, 3]);
      miniCtx.beginPath(); miniCtx.moveTo(0, 0); miniCtx.lineTo(wx, wy); miniCtx.stroke();
      miniCtx.setLineDash([]);
      miniCtx.fillStyle = '#f3d678';
      miniCtx.beginPath(); miniCtx.arc(wx, wy, 4, 0, Math.PI * 2); miniCtx.fill();
    }
    if (activeMission) {
      const mx = Math.max(-mw / 2 + 5, Math.min(mw / 2 - 5, (activeMission.tx - refX) * scale));
      const my = Math.max(-mh / 2 + 5, Math.min(mh / 2 - 5, (activeMission.ty - refY) * scale));
      miniCtx.strokeStyle = 'rgba(255, 42, 133, 0.85)';
      miniCtx.lineWidth = 1.5;
      miniCtx.setLineDash([4, 3]);
      miniCtx.beginPath(); miniCtx.moveTo(0, 0); miniCtx.lineTo(mx, my); miniCtx.stroke();
      miniCtx.setLineDash([]);
      miniCtx.fillStyle = '#ff2a85';
      miniCtx.beginPath(); miniCtx.arc(mx, my, 4, 0, Math.PI * 2); miniCtx.fill();
    }

    miniCtx.fillStyle = '#00f5d4';
    miniCtx.beginPath(); miniCtx.arc(0, 0, 3.5, 0, Math.PI * 2); miniCtx.fill();
    miniCtx.restore();
  }

  function renderFullWorldMap() {
    const fw = fullCanvas.width, fh = fullCanvas.height;
    const scale = fw / WORLD_SIZE;
    fullCtx.fillStyle = '#04070e';
    fullCtx.fillRect(0, 0, fw, fh);

    // 1. Clean 100x100 (1 km x 1 km per tile) color-coded area grid
    const cellW = fw / 100, cellH = fh / 100;
    for (let gy = 0; gy < 100; gy++) {
      for (let gx = 0; gx < 100; gx++) {
        const bx = Math.floor((gx + 0.5) * GRID_COUNT / 100);
        const by = Math.floor((gy + 0.5) * GRID_COUNT / 100);
        const dk = getDistrictType(bx, by);
        fullCtx.fillStyle = DISTRICTS[dk].color + '88';
        fullCtx.fillRect(gx * cellW, gy * cellH, cellW - 0.4, cellH - 0.4);
      }
    }

    // 2. Highlight MadDown Start Hub (HQs & Shops at 50km, 50km)
    fullCtx.fillStyle = '#ffffff';
    fullCtx.fillRect(START_BX * BLOCK_SIZE * scale - 2, START_BY * BLOCK_SIZE * scale - 2, 4, 4);

    // 3. Bold Area Name Badges (MadDown, Nomi, Mabu, Runder, Yumi + Nature Zones)
    const areaLabels = [
      { text: 'MadDown (Pusat)', nx: 0.50, ny: 0.50, col: '#a3e635' },
      { text: 'Nomi',            nx: 0.48, ny: 0.20, col: '#facc15' },
      { text: 'Mabu',            nx: 0.20, ny: 0.54, col: '#fb923c' },
      { text: 'Runder',          nx: 0.77, ny: 0.62, col: '#2dd4bf' },
      { text: 'Yumi',            nx: 0.34, ny: 0.76, col: '#f472b6' },
      { text: 'Danau',           nx: 0.32, ny: 0.47, col: '#38bdf8' },
      { text: 'Hutan',           nx: 0.11, ny: 0.17, col: '#4ade80' },
      { text: 'Pantai',          nx: 0.92, ny: 0.44, col: '#fde047' },
      { text: 'Taman',           nx: 0.59, ny: 0.23, col: '#4ade80' }
    ];
    fullCtx.font = 'bold 11px monospace';
    fullCtx.textAlign = 'center';
    fullCtx.textBaseline = 'middle';
    for (const lbl of areaLabels) {
      const px = lbl.nx * fw;
      const py = lbl.ny * fh;
      const tw = fullCtx.measureText(lbl.text).width + 10;
      fullCtx.fillStyle = 'rgba(5, 8, 17, 0.86)';
      fullCtx.fillRect(px - tw / 2, py - 9, tw, 18);
      fullCtx.strokeStyle = lbl.col;
      fullCtx.lineWidth = 1;
      fullCtx.strokeRect(px - tw / 2, py - 9, tw, 18);
      fullCtx.fillStyle = lbl.col;
      fullCtx.fillText(lbl.text, px, py);
    }

    const refX = currentInterior ? currentInterior.returnX : player.x;
    const refY = currentInterior ? currentInterior.returnY : player.y;
    if (waypoint) {
      fullCtx.strokeStyle = '#f3d678';
      fullCtx.lineWidth = 2;
      fullCtx.setLineDash([6, 4]);
      fullCtx.beginPath(); fullCtx.moveTo(refX * scale, refY * scale); fullCtx.lineTo(waypoint.x * scale, waypoint.y * scale); fullCtx.stroke();
      fullCtx.setLineDash([]);
      fullCtx.fillStyle = '#f3d678';
      fullCtx.beginPath(); fullCtx.arc(waypoint.x * scale, waypoint.y * scale, 6, 0, Math.PI * 2); fullCtx.fill();
      fullCtx.strokeStyle = '#000000'; fullCtx.lineWidth = 1.5; fullCtx.stroke();
    }
    if (activeMission) {
      fullCtx.strokeStyle = '#ff2a85';
      fullCtx.lineWidth = 2.2;
      fullCtx.setLineDash([6, 4]);
      fullCtx.beginPath(); fullCtx.moveTo(refX * scale, refY * scale); fullCtx.lineTo(activeMission.tx * scale, activeMission.ty * scale); fullCtx.stroke();
      fullCtx.setLineDash([]);
      fullCtx.fillStyle = '#ff2a85';
      fullCtx.beginPath(); fullCtx.arc(activeMission.tx * scale, activeMission.ty * scale, 6, 0, Math.PI * 2); fullCtx.fill();
      fullCtx.strokeStyle = '#ffffff'; fullCtx.lineWidth = 1.5; fullCtx.stroke();
    }
    fullCtx.fillStyle = '#00f5d4';
    fullCtx.beginPath(); fullCtx.arc(refX * scale, refY * scale, 5.5, 0, Math.PI * 2); fullCtx.fill();
    fullCtx.strokeStyle = '#ffffff'; fullCtx.lineWidth = 1.8; fullCtx.stroke();
  }

  // =========================================================================
  // HUD UPDATES & SAVE/LOAD
  // =========================================================================
  function updateHUD() {
    document.getElementById('bar-hp').style.width = `${Math.max(0, (player.hp / player.maxHp) * 100)}%`;
    document.getElementById('bar-stamina').style.width = `${player.stamina}%`;
    document.getElementById('bar-hunger').style.width = `${player.hunger}%`;
    document.getElementById('hud-cash').textContent = `$${player.cash}`;
    document.getElementById('hud-rep').textContent = `REP ${player.rep}`;

    const wEl = document.getElementById('hud-wanted');
    const escStr = (player.wanted > 0 && escapeTimer > 0.4) ? ` (${Math.max(1, Math.ceil(7 - escapeTimer))}s)` : '';
    wEl.textContent = '★'.repeat(player.wanted) + '☆'.repeat(5 - player.wanted) + escStr;
    wEl.classList.toggle('active', player.wanted > 0);

    const refX = currentInterior ? currentInterior.returnX : player.x;
    const refY = currentInterior ? currentInterior.returnY : player.y;
    const bx = Math.max(0, Math.min(GRID_COUNT - 1, Math.floor(refX / BLOCK_SIZE)));
    const by = Math.max(0, Math.min(GRID_COUNT - 1, Math.floor(refY / BLOCK_SIZE)));
    document.getElementById('hud-district').textContent = currentInterior
      ? `INDOOR: ${currentInterior.venue.label}`
      : DISTRICTS[getDistrictType(bx, by)].name;

    const tInfo = getCurrentTimeInfo();
    const phase = getDayPhase(tInfo.h);
    document.getElementById('hud-coords').textContent = `${(refX / 10000).toFixed(2)}km, ${(refY / 10000).toFixed(2)}km | ${tInfo.str}`;
    document.getElementById('hud-weather').textContent = `${WEATHERS[weatherIdx].label} | ${phase.icon} ${phase.label.toUpperCase()}`;

    const speedKmh = player.inCar ? Math.round(Math.abs(player.inCar.speed) * 0.22) : 0;
    document.getElementById('hud-speed').textContent = `${speedKmh} km/h`;
    document.getElementById('hud-mode').textContent = currentInterior
      ? `${currentInterior.venue.label}`
      : player.inCar ? `${player.inCar.spec.type} ${player.inCar.spec.label} | HP: ${Math.max(0, Math.round(player.inCar.hp))}%` : T('onFoot');

    document.getElementById('hud-job').textContent = player.job
      ? `${player.name} | ${player.avatar} ${player.job.title} ($${player.job.salary})`
      : `${player.name} | ${player.avatar} ${T('freeCit')}`;
    const wSpec = WEAPONS[player.weapon];
    const ammoStr = player.weapon === 'FIST' ? '' : ` (${player.ammo[player.weapon]})`;
    document.getElementById('hud-weapon').textContent = `${T('weaponPrefix')}: ${wSpec.name}${ammoStr}`;

    const promptEl = document.getElementById('prompt-pill');
    const inter = getNearestInteractable();
    if (inter) { promptEl.textContent = inter.label; promptEl.classList.remove('hidden'); }
    else promptEl.classList.add('hidden');
  }

  function saveGame() {
    try {
      const refX = currentInterior ? currentInterior.returnX : player.x;
      const refY = currentInterior ? currentInterior.returnY : player.y;
      const payload = {
        x: Math.round(refX), y: Math.round(refY),
        hp: Math.round(clamp(player.hp, 1, 100)),
        hunger: Math.round(clamp(player.hunger, 0, 100)),
        cash: Math.round(clamp(player.cash, 0, 9999999)),
        rep: Math.round(clamp(player.rep, 0, 999999)),
        name: sanitizeName(player.name),
        avatar: player.avatar,
        gender: player.gender,
        jobId: player.job ? player.job.id : null,
        ownedHouses: Array.isArray(player.ownedHouses) ? player.ownedHouses : [],
        lang
      };
      const sig = fnv1a(JSON.stringify(payload) + '|MGC1933');
      localStorage.setItem('madgrandcity_save', JSON.stringify({ ...payload, sig }));
    } catch (_) {}
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem('madgrandcity_save');
      if (!raw) return false;
      const d = JSON.parse(raw);
      if (!d || typeof d !== 'object') return false;
      const { sig, ...rest } = d;
      if (sig && sig !== fnv1a(JSON.stringify(rest) + '|MGC1933')) return false;
      if (typeof d.x === 'number' && !collidesWithWorld(d.x, d.y, player.radius)) { player.x = clamp(d.x, 0, WORLD_SIZE); player.y = clamp(d.y, 0, WORLD_SIZE); }
      if (typeof d.hp === 'number') player.hp = clamp(d.hp, 1, 100);
      if (typeof d.hunger === 'number') player.hunger = clamp(d.hunger, 0, 100);
      if (typeof d.cash === 'number') player.cash = clamp(d.cash, 0, 9999999);
      if (typeof d.rep === 'number') player.rep = clamp(d.rep, 0, 999999);
      if (typeof d.name === 'string') {
        player.name = sanitizeName(d.name);
        const inp = document.getElementById('input-player-name');
        if (inp) inp.value = player.name;
      }
      if (typeof d.avatar === 'string') player.avatar = d.avatar;
      if (typeof d.gender === 'string') player.gender = d.gender;
      if (d.jobId) player.job = PROFESSIONS.find(j => j.id === d.jobId) || null;
      if (Array.isArray(d.ownedHouses)) player.ownedHouses = d.ownedHouses.filter(id => typeof id === 'string');
      if (d.lang === 'en' || d.lang === 'id') { lang = d.lang; applyLanguage(); }
      return true;
    } catch (_) { return false; }
  }

  // =========================================================================
  // INPUT & UI BINDINGS (Mouse Aim + Right-Click Shoot)
  // =========================================================================
  function switchWeapon(idx) {
    const key = WEAPON_ORDER[idx];
    if (!key) return;
    if (!player.ownedWeapons[key]) {
      showToast(`Belum punya ${WEAPONS[key].name}! Beli di Toko Senjata.`);
      return;
    }
    player.weapon = key;
    showToast(`Senjata: ${WEAPONS[key].name}`);
  }

  function cycleOwnedWeapon(dir = 1) {
    const owned = WEAPON_ORDER.filter(k => player.ownedWeapons[k]);
    const idx = owned.indexOf(player.weapon);
    const next = owned[(idx + dir + owned.length) % owned.length] || 'FIST';
    player.weapon = next;
    showToast(`Senjata: ${WEAPONS[next].name}`);
  }

  function applyControlModeUI() {
    const tc = document.getElementById('touch-controls');
    const gpBar = document.getElementById('gamepad-hint-bar');
    const gpModalHint = document.getElementById('modal-gp-hint');
    if (controlMode === 'TOUCH') tc.classList.remove('hidden');
    else tc.classList.add('hidden');
    if (gpBar) gpBar.classList.toggle('hidden', controlMode !== 'GAMEPAD');
    if (gpModalHint) gpModalHint.classList.toggle('hidden', controlMode !== 'GAMEPAD');
    document.querySelectorAll('.btn-ctrl-mode').forEach(b => {
      b.classList.toggle('active', b.dataset.mode === controlMode);
    });
  }

  window.addEventListener('keydown', e => {
    keys[e.code] = true;
    if (!running) return;
    sfx.unlock();

    if (e.code === 'KeyE') handleInteract();
    else if (e.code === 'KeyF') handleCarToggle();
    else if (e.code === 'KeyJ') handleShoot();
    else if (e.code === 'KeyC') cycleWeather(true);
    else if (e.code === 'KeyT') cycleDayPhase();
    else if (e.code === 'KeyH' && player.inCar) sfx.playHorn();
    else if (e.code === 'KeyM') toggleWorldMap();
    else if (e.code === 'Digit1') switchWeapon(0);
    else if (e.code === 'Digit2') switchWeapon(1);
    else if (e.code === 'Digit3') switchWeapon(2);
    else if (e.code === 'Digit4') switchWeapon(3);
    else if (e.code === 'Digit5') switchWeapon(4);
    else if (e.code === 'Escape') {
      if (!modalOverlay.classList.contains('hidden')) closeModal();
      else if (!document.getElementById('worldmap-overlay').classList.contains('hidden')) toggleWorldMap();
      else togglePauseToMenu();
    }
  });

  window.addEventListener('keyup', e => { keys[e.code] = false; });

  canvas.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
  });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('mousedown', e => {
    sfx.unlock();
    if (e.button === 2) handleShoot();
  });

  document.querySelectorAll('.touch-btn[data-key]').forEach(btn => {
    const code = btn.dataset.key;
    const press = (ev) => { ev.preventDefault(); sfx.unlock(); keys[code] = true; btn.classList.add('pressed'); };
    const release = (ev) => { ev.preventDefault(); keys[code] = false; btn.classList.remove('pressed'); };
    btn.addEventListener('mousedown', press);
    btn.addEventListener('mouseup', release);
    btn.addEventListener('mouseleave', release);
    btn.addEventListener('touchstart', press, { passive: false });
    btn.addEventListener('touchend', release);
  });

  canvas.addEventListener('touchstart', e => {
    if (e.touches.length > 0) {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.touches[0].clientX - rect.left;
      mouseY = e.touches[0].clientY - rect.top;
    }
  }, { passive: true });
  canvas.addEventListener('touchmove', e => {
    if (e.touches.length > 0) {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.touches[0].clientX - rect.left;
      mouseY = e.touches[0].clientY - rect.top;
    }
  }, { passive: true });

  document.getElementById('touch-interact').addEventListener('click', () => { sfx.unlock(); handleInteract(); });
  document.getElementById('touch-car').addEventListener('click', () => { sfx.unlock(); handleCarToggle(); });
  document.getElementById('touch-action').addEventListener('click', () => { sfx.unlock(); handleShoot(); });
  document.getElementById('touch-weapon').addEventListener('click', () => { sfx.unlock(); cycleOwnedWeapon(1); });
  document.getElementById('touch-horn').addEventListener('click', () => { sfx.unlock(); if (player.inCar) sfx.playHorn(); });
  const touchBrake = document.getElementById('touch-brake');
  touchBrake.addEventListener('touchstart', ev => { ev.preventDefault(); keys['Space'] = true; }, { passive: false });
  touchBrake.addEventListener('touchend', () => { keys['Space'] = false; });
  touchBrake.addEventListener('mousedown', () => { keys['Space'] = true; });
  touchBrake.addEventListener('mouseup', () => { keys['Space'] = false; });
  document.getElementById('prompt-pill').addEventListener('click', () => {
    sfx.unlock();
    const item = getNearestInteractable();
    if (item && item.type === 'CAR_HINT') handleCarToggle();
    else handleInteract();
  });

  document.getElementById('btn-cam').addEventListener('click', () => {
    const modes = ['PC', 'TOUCH', 'GAMEPAD'];
    controlMode = modes[(modes.indexOf(controlMode) + 1) % modes.length];
    applyControlModeUI();
    applyLanguage();
    showToast(`Mode Kontrol: ${controlMode === 'TOUCH' ? 'Android / iPhone / Tablet' : controlMode}`);
  });
  window.addEventListener('gamepadconnected', () => {
    controlMode = 'GAMEPAD'; applyControlModeUI(); showToast('🎮 Controller / Gamepad Terhubung!');
  });
  document.getElementById('btn-phase').addEventListener('click', () => { sfx.unlock(); cycleDayPhase(); });
  document.getElementById('btn-weather').addEventListener('click', () => { sfx.unlock(); cycleWeather(true); });
  document.getElementById('btn-time-mode').addEventListener('click', () => {
    timeMode = timeMode === 'AUTO' ? 'REALTIME' : 'AUTO';
    showToast(timeMode === 'REALTIME' ? 'Waktu disinkronkan ke Jam Real-Time!' : 'Mode Siklus Pagi-Siang-Sore-Malam aktif!');
  });

  function toggleWorldMap() {
    const ov = document.getElementById('worldmap-overlay');
    const opening = ov.classList.contains('hidden');
    ov.classList.toggle('hidden');
    paused = opening;
    if (opening) renderFullWorldMap();
  }

  document.getElementById('btn-map').addEventListener('click', toggleWorldMap);
  document.getElementById('minimap-canvas').addEventListener('click', toggleWorldMap);
  document.getElementById('worldmap-close').addEventListener('click', toggleWorldMap);
  fullCanvas.addEventListener('click', (e) => {
    const rect = fullCanvas.getBoundingClientRect();
    const wx = ((e.clientX - rect.left) / rect.width) * WORLD_SIZE;
    const wy = ((e.clientY - rect.top) / rect.height) * WORLD_SIZE;
    if (waypoint && Math.hypot(waypoint.x - wx, waypoint.y - wy) < 900) {
      waypoint = null;
      showToast('📍 Denah (Waypoint) dihapus.');
    } else {
      waypoint = { x: clamp(wx, 0, WORLD_SIZE), y: clamp(wy, 0, WORLD_SIZE), label: 'DENAH' };
      sfx.playSocialGood();
      showToast(`📍 Denah dipasang di (${Math.round(wx / METER_PX)}m, ${Math.round(wy / METER_PX)}m)!`);
    }
    renderFullWorldMap();
  });

  function updateSoundButtons() {
    const txt = sfx.enabled ? T('soundOn') : T('soundOff');
    document.getElementById('btn-menu-sound').textContent = txt;
    document.getElementById('btn-sound').textContent = sfx.enabled ? '🔊' : '🔇';
  }

  document.getElementById('btn-menu-sound').addEventListener('click', () => { sfx.toggle(); updateSoundButtons(); });
  document.getElementById('btn-sound').addEventListener('click', () => { sfx.toggle(); updateSoundButtons(); });

  function togglePauseToMenu() {
    saveGame();
    running = false;
    sfx.updateEngine(false, 0);
    document.getElementById('hud').classList.add('hidden');
    document.getElementById('main-menu').classList.remove('hidden');
    document.getElementById('btn-continue').classList.remove('hidden');
  }
  document.getElementById('btn-pause').addEventListener('click', togglePauseToMenu);

  function startGame(isContinue = false) {
    sfx.unlock();
    currentInterior = null;
    jailTimer = 0;
    escapeTimer = 0;
    document.getElementById('jail-overlay').classList.add('hidden');
    bullets = [];
    enemyBullets = [];
    if (!isContinue) {
      player.x = START_BX * BLOCK_SIZE + LANE_OFFSET;
      player.y = START_BY * BLOCK_SIZE + LANE_OFFSET;
      player.angle = 0; player.hp = 100; player.hunger = 100; player.stamina = 100;
      player.cash = 1200; player.rep = 0; player.wanted = 0; player.inCar = null;
      player.job = null;
      player.avatar = player.gender === 'Cewek' ? '👩' : '👨';
      player.weapon = 'FIST';
      player.ownedWeapons = { FIST: true, PISTOL: false, SHOTGUN: false, AK47: false, SNIPER: false };
      player.ammo = { FIST: 999, PISTOL: 0, SHOTGUN: 0, AK47: 0, SNIPER: 0 };
      player.ownedHouses = [];
      activeMission = null; waypoint = null; cars = []; npcs = []; usedNpcNames.clear();
      spawnCar(player.x + 80, player.y, 0, false, true, 0);
    } else {
      loadGame();
    }
    maintainEntities();
    document.getElementById('main-menu').classList.add('hidden');
    document.getElementById('hud').classList.remove('hidden');
    running = true; paused = false;
    updateMissionHUD();
    showToast('Selamat datang! Toko Senjata & Toko Mobil ada tepat di blok depanmu.');
  }

  document.querySelectorAll('.btn-char').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.unlock();
      document.querySelectorAll('.btn-char').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      player.avatar = btn.dataset.avatar;
      player.gender = btn.dataset.gender;
    });
  });

  document.querySelectorAll('.btn-ctrl-mode').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.unlock();
      controlMode = btn.dataset.mode;
      applyControlModeUI();
    });
  });

  function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    } catch (_) {}
  }

  function toggleLanguage() {
    lang = lang === 'id' ? 'en' : 'id';
    applyLanguage();
    saveGame();
    showToast(lang === 'en' ? 'Language switched to English' : 'Bahasa diubah ke Indonesia');
  }
  document.getElementById('btn-menu-lang').addEventListener('click', toggleLanguage);
  document.getElementById('btn-lang').addEventListener('click', toggleLanguage);
  document.getElementById('btn-menu-full').addEventListener('click', toggleFullscreen);
  document.getElementById('btn-full').addEventListener('click', toggleFullscreen);

  document.getElementById('btn-rand-name').addEventListener('click', () => {
    const fn = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
    document.getElementById('input-player-name').value = fn;
  });

  document.getElementById('btn-play').addEventListener('click', () => {
    player.name = sanitizeName(document.getElementById('input-player-name').value);
    startGame(false);
  });
  document.getElementById('btn-continue').addEventListener('click', () => {
    player.name = sanitizeName(document.getElementById('input-player-name').value);
    startGame(true);
  });

  // =========================================================================
  // BOOTSTRAP
  // =========================================================================
  function pollGamepadUI(dt) {
    if (!navigator.getGamepads) return;
    const gps = navigator.getGamepads();
    const gp = gps && Array.from(gps).find(g => g && g.connected);
    if (!gp) return;

    if (gpNavCd > 0) gpNavCd = Math.max(0, gpNavCd - dt);
    const btnPressed = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed);
    const btnJustPressed = (i) => btnPressed(i) && !prevGpButtons[i];

    let container = null;
    if (!modalOverlay.classList.contains('hidden')) {
      container = modalOverlay;
    } else if (!document.getElementById('worldmap-overlay').classList.contains('hidden')) {
      container = document.getElementById('worldmap-overlay');
    } else if (!running) {
      container = document.getElementById('main-menu');
    }

    if (container) {
      const btns = Array.from(container.querySelectorAll('button')).filter(b => !b.classList.contains('hidden') && b.offsetParent !== null);
      document.querySelectorAll('.gp-focused').forEach(el => el.classList.remove('gp-focused'));
      if (btns.length > 0) {
        const ax0 = gp.axes[0] || 0, ax1 = gp.axes[1] || 0;
        const ax3 = gp.axes[3] || 0;
        let moveStep = 0;
        if (gpNavCd <= 0) {
          if (ax1 < -0.45 || btnPressed(12)) moveStep = -2;
          else if (ax1 > 0.45 || btnPressed(13)) moveStep = 2;
          else if (ax0 < -0.45 || btnPressed(14)) moveStep = -1;
          else if (ax0 > 0.45 || btnPressed(15)) moveStep = 1;
          if (moveStep !== 0) {
            if (btns.length <= 4 && Math.abs(moveStep) === 2) moveStep = moveStep > 0 ? 1 : -1;
            gpFocusIdx = (gpFocusIdx + moveStep + btns.length) % btns.length;
            gpNavCd = 0.18;
          }
        }
        gpFocusIdx = Math.max(0, Math.min(btns.length - 1, gpFocusIdx));
        const target = btns[gpFocusIdx];
        target.classList.add('gp-focused');
        if (moveStep !== 0 && target.scrollIntoView) target.scrollIntoView({ block: 'nearest' });

        if (Math.abs(ax3) > 0.25 && container === modalOverlay) {
          modalOptions.scrollTop += ax3 * 360 * dt;
        }

        if (btnJustPressed(0) || btnJustPressed(9)) target.click();
        if (btnJustPressed(1)) {
          if (!modalOverlay.classList.contains('hidden')) closeModal();
          else if (!document.getElementById('worldmap-overlay').classList.contains('hidden')) toggleWorldMap();
        }
      }
    }
    prevGpButtons = gp.buttons.map(b => !!b.pressed);
  }

  let lastTime = performance.now();
  function gameLoop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    if (!running || paused) pollGamepadUI(dt);
    update(dt);
    if (running) render();
    requestAnimationFrame(gameLoop);
  }

  window.onload = () => {
    resizeCanvas();
    initWorld();
    applyControlModeUI();
    try {
      if (localStorage.getItem('madgrandcity_save')) {
        document.getElementById('btn-continue').classList.remove('hidden');
      }
    } catch (_) {}
    requestAnimationFrame(gameLoop);
  };
})();
