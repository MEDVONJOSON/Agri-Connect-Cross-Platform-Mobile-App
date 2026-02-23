const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Initialize Database
const dbPath = path.resolve(__dirname, 'agri_connect.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database ' + dbPath + ': ' + err.message);
    } else {
        console.log('Connected to the SQLite database.');
    }
});

// Create Tables
db.serialize(() => {
    // 1. Marketplace Tables
    db.run(`CREATE TABLE IF NOT EXISTS marketplace_products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        seller_name TEXT,
        seller_phone TEXT,
        seller_location TEXT,
        product_name TEXT,
        category TEXT,
        description TEXT,
        price REAL,
        unit TEXT,
        quantity_available TEXT,
        status TEXT DEFAULT 'available',
        seller_id TEXT,
        image_url TEXT,
        created_date TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS marketplace_inquiries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER,
        product_name TEXT,
        buyer_name TEXT,
        buyer_email TEXT,
        buyer_phone TEXT,
        message TEXT,
        status TEXT DEFAULT 'pending',
        inquiry_date TEXT
    )`);

    // 2. Application Tables
    db.run(`CREATE TABLE IF NOT EXISTS job_applications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        job_id TEXT,
        job_title TEXT,
        applicant_name TEXT,
        email TEXT,
        phone TEXT,
        cover_letter TEXT,
        status TEXT DEFAULT 'pending',
        applied_date TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS govt_applications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        program_id TEXT,
        program_name TEXT,
        program_type TEXT,
        applicant_name TEXT,
        email TEXT,
        phone TEXT,
        id_number TEXT,
        farm_size TEXT,
        location TEXT,
        crops TEXT,
        is_registered_farmer TEXT,
        additional_info TEXT,
        status TEXT DEFAULT 'pending',
        applied_date TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS training_enrollments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        training_id TEXT,
        training_title TEXT,
        training_provider TEXT,
        applicant_name TEXT,
        email TEXT,
        phone TEXT,
        organization TEXT,
        experience_level TEXT,
        reason TEXT,
        status TEXT DEFAULT 'pending',
        enrolled_date TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS grant_applications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        grant_id TEXT,
        grant_title TEXT,
        grant_amount TEXT,
        applicant_name TEXT,
        email TEXT,
        phone TEXT,
        organization TEXT,
        project_description TEXT,
        requested_amount TEXT,
        status TEXT DEFAULT 'pending',
        applied_date TEXT
    )`);

    // 3. Auth & Orders Tables
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        phone TEXT UNIQUE NOT NULL,
        password TEXT,
        role TEXT DEFAULT 'farmer',
        location TEXT,
        digital_id TEXT,
        created_date TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        product_id INTEGER,
        product_name TEXT,
        buyer_id TEXT,
        buyer_name TEXT,
        buyer_phone TEXT,
        seller_id TEXT,
        seller_name TEXT,
        amount REAL,
        service_fee REAL,
        total_amount REAL,
        quantity TEXT,
        unit TEXT,
        status TEXT DEFAULT 'PENDING',
        created_date TEXT
    )`);

    // 4. Social Hub Tables (New for Phase 7)
    db.run(`CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        author_name TEXT,
        author_avatar TEXT,
        is_specialist INTEGER DEFAULT 0,
        location TEXT,
        content TEXT,
        timestamp TEXT,
        likes_count INTEGER DEFAULT 0,
        comments_count INTEGER DEFAULT 0,
        image_url TEXT,
        tags TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        post_id INTEGER,
        author_name TEXT,
        content TEXT,
        timestamp TEXT
    )`);

    // 4. Data Seeding (Static Data for Endpoints)
    // We will check if tables are empty before seeding to avoid duplicates on restart

    // Seed Posts
    db.get("SELECT count(*) as count FROM posts", [], (err, row) => {
        if (err) return console.error(err.message);
        if (row.count === 0) {
            console.log("Seeding Posts...");
            const posts = [
                {
                    author_name: 'Mohamed Kamara',
                    is_specialist: 1,
                    location: 'Bo District',
                    content: 'Just harvested my rice crop! Used the NERICA variety and got excellent yields. Always remember to check soil pH before planting for optimal results. Happy to share tips!',
                    likes_count: 42,
                    comments_count: 12,
                    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2h ago
                    tags: JSON.stringify(['#RiceFarming', '#HarvestSuccess'])
                },
                {
                    author_name: 'Fatmata Bangura',
                    is_specialist: 0,
                    location: 'Kenema',
                    content: 'Looking for advice on cassava farming. Any experienced farmers in the area? I am seeing some leaf yellowing in the lower canopy.',
                    likes_count: 12,
                    comments_count: 8,
                    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), // 5h ago
                    tags: JSON.stringify(['#Cassava', '#DiseaseHelp'])
                },
                {
                    author_name: 'Ibrahim Sesay',
                    is_specialist: 1,
                    location: 'Makeni',
                    content: 'Weather forecast looks good for planting next week in the Northern Province. We are expecting moderate rains which is perfect for seed germination.',
                    likes_count: 28,
                    comments_count: 4,
                    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1d ago
                    tags: JSON.stringify(['#WeatherAlert', '#PlantingSeason'])
                }
            ];

            const insert = db.prepare(`INSERT INTO posts (author_name, is_specialist, location, content, likes_count, comments_count, timestamp, tags) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
            posts.forEach(p => {
                insert.run([p.author_name, p.is_specialist, p.location, p.content, p.likes_count, p.comments_count, p.timestamp, p.tags]);
            });
            insert.finalize();
        }
    });

    // Seed Marketplace Products
    db.get("SELECT count(*) as count FROM marketplace_products", [], (err, row) => {
        if (err) return console.error(err.message);
        if (row.count === 0) {
            console.log("Seeding Marketplace...");
            const products = [
                {
                    seller_name: 'Kadiatu Fofanah',
                    seller_location: 'Kambia District',
                    product_name: 'Organic Honey',
                    category: 'Products',
                    price: 150000,
                    unit: 'liter',
                    quantity_available: '50',
                    created_date: new Date().toISOString()
                },
                {
                    seller_name: 'Alumine Turay',
                    seller_location: 'Port Loko',
                    product_name: 'Cassava Tubers',
                    category: 'Crops',
                    price: 450000,
                    unit: 'bag',
                    quantity_available: '100',
                    created_date: new Date().toISOString()
                }
            ];
            const insert = db.prepare(`INSERT INTO marketplace_products (seller_name, seller_location, product_name, category, price, unit, quantity_available, created_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
            products.forEach(p => insert.run([p.seller_name, p.seller_location, p.product_name, p.category, p.price, p.unit, p.quantity_available, p.created_date]));
            insert.finalize();
        }
    });

    // Seed Static Tables (Job, Grants, etc used in GET routes)
    db.run(`CREATE TABLE IF NOT EXISTS jobs (id INTEGER PRIMARY KEY, title TEXT, type TEXT, location TEXT, posted TEXT)`);
    db.run(`CREATE TABLE IF NOT EXISTS govt_subsidies (id INTEGER PRIMARY KEY, title TEXT, description TEXT)`);
    db.run(`CREATE TABLE IF NOT EXISTS govt_infrastructure (id INTEGER PRIMARY KEY, title TEXT, description TEXT)`);
    db.run(`CREATE TABLE IF NOT EXISTS trainings (id INTEGER PRIMARY KEY, title TEXT, provider TEXT, type TEXT)`);
    db.run(`CREATE TABLE IF NOT EXISTS grants (id INTEGER PRIMARY KEY, title TEXT, description TEXT, amount TEXT)`);

    db.run(`CREATE TABLE IF NOT EXISTS market_stats (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        label TEXT,
        value TEXT,
        sub TEXT,
        color TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS market_prices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        item TEXT,
        price TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS business_tools (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS youth_opportunities (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        description TEXT,
        icon TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS ngo_partners (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        type TEXT,
        offers TEXT
    )`);

    // Seed jobs
    db.get("SELECT count(*) as count FROM jobs", [], (err, row) => {
        if (err || row.count > 0) return;
        const jobs = [
            { id: 1, title: 'Agricultural Extension Officer', type: 'Government', location: 'Bo District', posted: '2025-01-10' },
            { id: 2, title: 'Farm Manager', type: 'Private', location: 'Freetown', posted: '2025-01-15' },
            { id: 3, title: 'Crop Research Assistant', type: 'NGO', location: 'Kenema', posted: '2025-01-20' },
            { id: 4, title: 'Agri-Business Consultant', type: 'Private', location: 'Makeni', posted: '2025-02-01' },
        ];
        const stmt = db.prepare('INSERT INTO jobs (id, title, type, location, posted) VALUES (?, ?, ?, ?, ?)');
        jobs.forEach(j => stmt.run([j.id, j.title, j.type, j.location, j.posted]));
        stmt.finalize();
    });

    // Seed govt_subsidies
    db.get("SELECT count(*) as count FROM govt_subsidies", [], (err, row) => {
        if (err || row.count > 0) return;
        const items = [
            { id: 1, title: 'Fertilizer Subsidy Program', description: '50% discount on NPK fertilizers for registered farmers. Apply at district agriculture office.' },
            { id: 2, title: 'Improved Seed Distribution', description: 'Free certified rice and maize seeds distributed at the start of each planting season.' },
            { id: 3, title: 'Tractor Rental Scheme', description: 'Subsidized tractor hire at Le 50,000/hour for smallholder farmers.' },
        ];
        const stmt = db.prepare('INSERT INTO govt_subsidies (id, title, description) VALUES (?, ?, ?)');
        items.forEach(i => stmt.run([i.id, i.title, i.description]));
        stmt.finalize();
    });

    // Seed govt_infrastructure
    db.get("SELECT count(*) as count FROM govt_infrastructure", [], (err, row) => {
        if (err || row.count > 0) return;
        const items = [
            { id: 1, title: 'Rural Feeder Roads', description: 'Ongoing construction of 500km of feeder roads connecting farming communities to markets.' },
            { id: 2, title: 'Irrigation Development', description: 'Government-funded irrigation schemes in the Northern and Eastern provinces.' },
        ];
        const stmt = db.prepare('INSERT INTO govt_infrastructure (id, title, description) VALUES (?, ?, ?)');
        items.forEach(i => stmt.run([i.id, i.title, i.description]));
        stmt.finalize();
    });

    // Seed trainings
    db.get("SELECT count(*) as count FROM trainings", [], (err, row) => {
        if (err || row.count > 0) return;
        const items = [
            { id: 1, title: 'Modern Rice Cultivation', provider: 'Ministry of Agriculture', type: 'In-Person' },
            { id: 2, title: 'Post-Harvest Management', provider: 'FAO Sierra Leone', type: 'Workshop' },
            { id: 3, title: 'Organic Farming Practices', provider: 'Njala University', type: 'Online' },
            { id: 4, title: 'Agri-Business & Marketing', provider: 'SLIEPA', type: 'Workshop' },
        ];
        const stmt = db.prepare('INSERT INTO trainings (id, title, provider, type) VALUES (?, ?, ?, ?)');
        items.forEach(i => stmt.run([i.id, i.title, i.provider, i.type]));
        stmt.finalize();
    });

    // Seed grants
    db.get("SELECT count(*) as count FROM grants", [], (err, row) => {
        if (err || row.count > 0) return;
        const items = [
            { id: 1, title: 'Youth in Agriculture Grant', description: 'Funding for young farmers aged 18-35 to start or expand farming operations.', amount: '$5,000' },
            { id: 2, title: 'Women Farmer Empowerment Fund', description: 'Grants for women-led farming cooperatives and agri-businesses.', amount: '$3,000' },
            { id: 3, title: 'Cocoa Rehabilitation Grant', description: 'Support for cocoa farmers to rehabilitate old farms and adopt improved varieties.', amount: '$8,000' },
        ];
        const stmt = db.prepare('INSERT INTO grants (id, title, description, amount) VALUES (?, ?, ?, ?)');
        items.forEach(i => stmt.run([i.id, i.title, i.description, i.amount]));
        stmt.finalize();
    });

    // Seed market_stats
    db.get("SELECT count(*) as count FROM market_stats", [], (err, row) => {
        if (err || row.count > 0) return;
        const stats = [
            { label: 'Rice (50kg bag)', value: 'Le 320,000', sub: '+5% this week', color: '#16a34a' },
            { label: 'Cassava (bag)', value: 'Le 180,000', sub: 'Stable', color: '#2563eb' },
            { label: 'Cocoa (kg)', value: 'Le 45,000', sub: '+12% this month', color: '#d97706' },
            { label: 'Groundnut (kg)', value: 'Le 28,000', sub: '-3% this week', color: '#dc2626' },
        ];
        const stmt = db.prepare('INSERT INTO market_stats (label, value, sub, color) VALUES (?, ?, ?, ?)');
        stats.forEach(s => stmt.run([s.label, s.value, s.sub, s.color]));
        stmt.finalize();
    });

    // Seed market_prices
    db.get("SELECT count(*) as count FROM market_prices", [], (err, row) => {
        if (err || row.count > 0) return;
        const prices = [
            { item: 'Rice (50kg)', price: 'Le 320,000' },
            { item: 'Cassava (bag)', price: 'Le 180,000' },
            { item: 'Palm Oil (L)', price: 'Le 22,000' },
            { item: 'Groundnut (kg)', price: 'Le 28,000' },
            { item: 'Cocoa (kg)', price: 'Le 45,000' },
            { item: 'Maize (kg)', price: 'Le 12,000' },
        ];
        const stmt = db.prepare('INSERT INTO market_prices (item, price) VALUES (?, ?)');
        prices.forEach(p => stmt.run([p.item, p.price]));
        stmt.finalize();
    });

    // Seed business_tools
    db.get("SELECT count(*) as count FROM business_tools", [], (err, row) => {
        if (err || row.count > 0) return;
        ['Farm Budget Planner', 'Profit & Loss Calculator', 'Market Price Tracker', 'Loan Calculator', 'Crop Calendar'].forEach(name => {
            db.run('INSERT INTO business_tools (name) VALUES (?)', [name]);
        });
    });

    // Seed youth_opportunities
    db.get("SELECT count(*) as count FROM youth_opportunities", [], (err, row) => {
        if (err || row.count > 0) return;
        const items = [
            { title: 'Youth Agri-Entrepreneur Fund', description: 'Up to $5,000 grant for youth-led agri-businesses', icon: '💰' },
            { title: 'Farm Internship Program', description: 'Paid internships on commercial farms across Sierra Leone', icon: '🌱' },
            { title: 'Digital Agriculture Training', description: 'Free online courses on modern farming technology', icon: '📱' },
        ];
        const stmt = db.prepare('INSERT INTO youth_opportunities (title, description, icon) VALUES (?, ?, ?)');
        items.forEach(i => stmt.run([i.title, i.description, i.icon]));
        stmt.finalize();
    });

    // Seed ngo_partners
    db.get("SELECT count(*) as count FROM ngo_partners", [], (err, row) => {
        if (err || row.count > 0) return;
        const items = [
            { name: 'FAO Sierra Leone', type: 'UN Agency', offers: JSON.stringify(['Technical training', 'Seed distribution', 'Irrigation support']) },
            { name: 'World Food Programme', type: 'UN Agency', offers: JSON.stringify(['Food security programs', 'Market linkages', 'School feeding']) },
            { name: 'CARE International', type: 'NGO', offers: JSON.stringify(['Women farmer empowerment', 'Microfinance', 'Cooperative development']) },
        ];
        const stmt = db.prepare('INSERT INTO ngo_partners (name, type, offers) VALUES (?, ?, ?)');
        items.forEach(i => stmt.run([i.name, i.type, i.offers]));
        stmt.finalize();
    });

});

module.exports = db;
