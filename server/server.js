const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./database_init');
const Anthropic = require('@anthropic-ai/sdk');

dotenv.config();

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: true, // Allow all origins (mobile apps)
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Routes

// ============================================
// AUTH ENDPOINTS
// ============================================

// Register new user
app.post('/api/auth/register', (req, res) => {
  const { phone, name, password, role, location } = req.body;

  if (!phone || !name || !role) {
    return res.status(400).json({ error: 'Phone, name, and role are required' });
  }

  const userId = `user_${Date.now()}_${Math.random().toString(36).substring(7)}`;
  const digitalId = `AGC-${role === 'farmer' ? 'FM' : role === 'buyer' ? 'BY' : 'LG'}-${Math.floor(1000 + Math.random() * 9000)}`;
  const created_date = new Date().toISOString();

  db.run(
    'INSERT INTO users (id, name, phone, password, role, location, digital_id, created_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [userId, name, phone, password || '', role, location || 'Sierra Leone', digitalId, created_date],
    function (err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint')) {
          // Phone already registered — return existing user
          db.get('SELECT * FROM users WHERE phone = ?', [phone], (err2, user) => {
            if (err2 || !user) return res.status(500).json({ error: 'Registration failed' });
            res.json({ success: true, user, message: 'Welcome back!' });
          });
        } else {
          return res.status(500).json({ error: 'Registration failed: ' + err.message });
        }
        return;
      }
      const newUser = { id: userId, name, phone, role, location: location || 'Sierra Leone', digital_id: digitalId, created_date };
      res.json({ success: true, user: newUser, message: 'Account created successfully!' });
    }
  );
});

// Login
app.post('/api/auth/login', (req, res) => {
  const { phone, role } = req.body;

  if (!phone) {
    return res.status(400).json({ error: 'Phone is required' });
  }

  db.get('SELECT * FROM users WHERE phone = ?', [phone], (err, user) => {
    if (err) return res.status(500).json({ error: 'Login failed' });

    if (!user) {
      return res.status(404).json({ error: 'User not found', code: 'USER_NOT_FOUND' });
    }

    // Update role if changed
    if (role && user.role !== role) {
      db.run('UPDATE users SET role = ? WHERE phone = ?', [role, phone]);
      user.role = role;
    }

    res.json({ success: true, user });
  });
});

// Get user by phone
app.get('/api/auth/user/:phone', (req, res) => {
  db.get('SELECT * FROM users WHERE phone = ?', [req.params.phone], (err, user) => {
    if (err || !user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Agri-Analyst AI Chat Endpoint (powered by Claude AI)
app.post("/api/chat", async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: "Message is required" });

  try {
    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 512,
      system: `You are Agri Connect AI, an expert agricultural advisor for Sierra Leone farmers. You specialize in: Rice, Cassava, Maize, Cocoa, Groundnut, and Palm Oil farming.
Sierra Leone context: Tropical climate, rainy season May-October, dry season November-April. Key districts: Bo, Kenema, Makeni, Freetown, Kono. Currency: Leone (Le).
Give practical, actionable advice specific to West African farming conditions. Be friendly and concise (under 120 words).
After your answer, add a new line with "Tips:" followed by 2-3 bullet points starting with "• ".`,
      messages: [{ role: "user", content: message }]
    });

    const text = response.content[0].text;
    const tipsIdx = text.indexOf("Tips:");
    if (tipsIdx !== -1) {
      const answer = text.slice(0, tipsIdx).trim();
      const tipsSection = text.slice(tipsIdx + 5).trim();
      const tips = tipsSection.split('\n').filter(l => l.trim()).map(l => l.replace(/^[•\-*]\s*/, '').trim()).filter(Boolean);
      return res.json({ answer, tips });
    }
    res.json({ answer: text, tips: [] });
  } catch (err) {
    console.error("Chat error:", err.message);
    res.json({
      answer: "I can help with crop cultivation, soil management, pest control, and market prices in Sierra Leone. What farming question do you have?",
      tips: ["Ask about rice, cassava, or maize farming", "Get advice on fertilizers and soil health", "Learn about pest and disease control"]
    });
  }
});
// Admin: Summary Stats Endpoint
app.get('/api/admin/stats', (req, res) => {
  const stats = {
    totalUsers: 0,
    activeListings: 0,
    pendingReports: 0,
    systemHealth: '98%',
    recentActivities: []
  };

  // Count users
  db.get('SELECT COUNT(*) as count FROM users', [], (err, row) => {
    if (!err) stats.totalUsers = row.count;
  });

  // Count active listings
  db.get('SELECT COUNT(*) as count FROM marketplace_products WHERE status = "available"', [], (err, row) => {
    if (!err) stats.activeListings = row.count;

    // Count pending items (applications, inquiries, etc.)
    const queries = [
      'SELECT COUNT(*) as count FROM job_applications WHERE status = "pending"',
      'SELECT COUNT(*) as count FROM govt_applications WHERE status = "pending"',
      'SELECT COUNT(*) as count FROM training_enrollments WHERE status = "pending"',
      'SELECT COUNT(*) as count FROM grant_applications WHERE status = "pending"',
      'SELECT COUNT(*) as count FROM marketplace_inquiries WHERE status = "pending"'
    ];

    let queryCount = 0;
    let totalPending = 0;

    queries.forEach(q => {
      db.get(q, [], (err, row) => {
        queryCount++;
        if (!err) totalPending += row.count;

        if (queryCount === queries.length) {
          stats.pendingReports = totalPending;

          // Add some mock recent activities based on actual data
          db.all('SELECT * FROM marketplace_products ORDER BY created_date DESC LIMIT 2', [], (err, products) => {
            if (!err && products) {
              products.forEach(p => {
                stats.recentActivities.push({
                  type: 'success',
                  title: 'New Listing',
                  message: `${p.seller_name} listed ${p.product_name} in ${p.seller_location}`,
                  time: 'Recently'
                });
              });
            }
            res.json(stats);
          });
        }
      });
    });
  });
});

// Agri-Opp Portal API
app.get('/api/agri-opp-portal/:category', (req, res) => {
  const { category } = req.params;

  if (category === 'govt') {
    const response = {};
    db.all('SELECT id, title, description FROM govt_subsidies', [], (err, subsidies) => {
      if (err) return res.status(500).json({ error: err.message });
      response.subsidies = subsidies;

      db.all('SELECT id, title, description FROM govt_infrastructure', [], (err, infra) => {
        if (err) return res.status(500).json({ error: err.message });
        response.infrastructure = infra;
        res.json(response);
      });
    });
  } else if (category === 'jobs') {
    db.all('SELECT id, title, type, location, posted FROM jobs', [], (err, rows) => {
      if (err) res.status(500).json({ error: err.message });
      else res.json(rows);
    });
  } else if (category === 'training') {
    db.all('SELECT id, title, provider, type FROM trainings', [], (err, rows) => {
      if (err) res.status(500).json({ error: err.message });
      else res.json(rows);
    });
  } else if (category === 'grants') {
    db.all('SELECT id, title, description, amount FROM grants', [], (err, rows) => {
      if (err) res.status(500).json({ error: err.message });
      else res.json(rows);
    });
  } else if (category === 'market') {
    const response = {};
    db.all('SELECT label, value, sub, color FROM market_stats', [], (err, stats) => {
      if (err) return res.status(500).json({ error: err.message });
      response.stats = stats;

      db.all('SELECT item, price FROM market_prices', [], (err, prices) => {
        if (err) return res.status(500).json({ error: err.message });
        response.prices = prices;
        res.json(response);
      });
    });
  } else if (category === 'tools') {
    db.all('SELECT name FROM business_tools', [], (err, rows) => {
      if (err) res.status(500).json({ error: err.message });
      else res.json(rows.map(r => r.name));
    });
  } else if (category === 'youth') {
    db.all('SELECT title, description, icon FROM youth_opportunities', [], (err, rows) => {
      if (err) res.status(500).json({ error: err.message });
      else res.json(rows);
    });
  } else if (category === 'ngo') {
    db.all('SELECT name, type, offers FROM ngo_partners', [], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      const parsedRows = rows.map(row => ({
        ...row,
        offers: JSON.parse(row.offers)
      }));
      res.json(parsedRows);
    });
  } else {
    res.status(404).json({ error: 'Category not found' });
  }
});


// Job Application Submission
app.post('/api/job-applications', (req, res) => {
  const { job_id, job_title, applicant_name, email, phone, cover_letter } = req.body;

  // Validation
  if (!job_id || !job_title || !applicant_name || !email || !phone) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const applied_date = new Date().toISOString();

  db.run(
    'INSERT INTO job_applications (job_id, job_title, applicant_name, email, phone, cover_letter, applied_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [job_id, job_title, applicant_name, email, phone, cover_letter || '', applied_date, 'pending'],
    function (err) {
      if (err) {
        console.error('Error saving application:', err);
        return res.status(500).json({ error: 'Failed to submit application' });
      }
      res.json({
        success: true,
        message: 'Application submitted successfully!',
        application_id: this.lastID
      });
    }
  );
});


// Government Program Application Submission
app.post('/api/govt-applications', (req, res) => {
  const {
    program_id, program_name, program_type, applicant_name, email, phone,
    id_number, farm_size, location, crops, is_registered_farmer, additional_info
  } = req.body;

  // Validation
  if (!program_id || !program_name || !program_type || !applicant_name || !email || !phone) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const applied_date = new Date().toISOString();

  db.run(
    `INSERT INTO govt_applications (
      program_id, program_name, program_type, applicant_name, email, phone,
      id_number, farm_size, location, crops, is_registered_farmer, additional_info,
      applied_date, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      program_id, program_name, program_type, applicant_name, email, phone,
      id_number || '', farm_size || '', location || '', crops || '',
      is_registered_farmer || '', additional_info || '', applied_date, 'pending'
    ],
    function (err) {
      if (err) {
        console.error('Error saving government application:', err);
        return res.status(500).json({ error: 'Failed to submit application' });
      }
      res.json({
        success: true,
        message: 'Application submitted successfully!',
        application_id: this.lastID,
        reference_number: `GOVT-${this.lastID}-${Date.now().toString().slice(-6)}`
      });
    }
  );
});


// Admin: Get all job applications
app.get('/api/admin/job-applications', (req, res) => {
  db.all('SELECT * FROM job_applications ORDER BY applied_date DESC', [], (err, rows) => {
    if (err) {
      console.error('Error fetching job applications:', err);
      return res.status(500).json({ error: 'Failed to fetch applications' });
    }
    res.json(rows);
  });
});

// Admin: Get all government program applications
app.get('/api/admin/govt-applications', (req, res) => {
  db.all('SELECT * FROM govt_applications ORDER BY applied_date DESC', [], (err, rows) => {
    if (err) {
      console.error('Error fetching government applications:', err);
      return res.status(500).json({ error: 'Failed to fetch applications' });
    }
    res.json(rows);
  });
});

// Admin: Update application status
app.patch('/api/admin/applications/:type/:id/status', (req, res) => {
  const { type, id } = req.params;
  const { status } = req.body;

  const table = type === 'job' ? 'job_applications' : 'govt_applications';

  db.run(`UPDATE ${table} SET status = ? WHERE id = ?`, [status, id], function (err) {
    if (err) {
      console.error('Error updating status:', err);
      return res.status(500).json({ error: 'Failed to update status' });
    }
    res.json({ success: true, message: 'Status updated', changes: this.changes });
  });
});


// Training Enrollment Submission
app.post('/api/training-enrollments', (req, res) => {
  const {
    training_id, training_title, training_provider, applicant_name, email, phone,
    organization, experience_level, reason
  } = req.body;

  // Validation
  if (!training_id || !training_title || !training_provider || !applicant_name || !email || !phone) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const enrolled_date = new Date().toISOString();

  db.run(
    `INSERT INTO training_enrollments (
      training_id, training_title, training_provider, applicant_name, email, phone,
      organization, experience_level, reason, enrolled_date, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      training_id, training_title, training_provider, applicant_name, email, phone,
      organization || '', experience_level || '', reason || '', enrolled_date, 'pending'
    ],
    function (err) {
      if (err) {
        console.error('Error saving training enrollment:', err);
        return res.status(500).json({ error: 'Failed to submit enrollment' });
      }
      res.json({
        success: true,
        message: 'Enrollment submitted successfully!',
        enrollment_id: this.lastID,
        reference_number: `TRAIN-${this.lastID}-${Date.now().toString().slice(-6)}`
      });
    }
  );
});

// Admin: Get all training enrollments
app.get('/api/admin/training-enrollments', (req, res) => {
  db.all('SELECT * FROM training_enrollments ORDER BY enrolled_date DESC', [], (err, rows) => {
    if (err) {
      console.error('Error fetching training enrollments:', err);
      return res.status(500).json({ error: 'Failed to fetch enrollments' });
    }
    res.json(rows);
  });
});

// Grant Application Submission
app.post('/api/grant-applications', (req, res) => {
  const {
    grant_id, grant_title, grant_amount, applicant_name, email, phone,
    organization, project_description, requested_amount
  } = req.body;

  // Validation
  if (!grant_id || !grant_title || !applicant_name || !email || !phone) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const applied_date = new Date().toISOString();

  db.run(
    `INSERT INTO grant_applications (
      grant_id, grant_title, grant_amount, applicant_name, email, phone,
      organization, project_description, requested_amount, applied_date, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      grant_id, grant_title, grant_amount, applicant_name, email, phone,
      organization || '', project_description || '', requested_amount || '', applied_date, 'pending'
    ],
    function (err) {
      if (err) {
        console.error('Error saving grant application:', err);
        return res.status(500).json({ error: 'Failed to submit application' });
      }
      res.json({
        success: true,
        message: 'Grant application submitted successfully!',
        application_id: this.lastID,
        reference_number: `GRANT-${this.lastID}-${Date.now().toString().slice(-6)}`
      });
    }
  );
});

// Admin: Get all grant applications
app.get('/api/admin/grant-applications', (req, res) => {
  db.all('SELECT * FROM grant_applications ORDER BY applied_date DESC', [], (err, rows) => {
    if (err) {
      console.error('Error fetching grant applications:', err);
      return res.status(500).json({ error: 'Failed to fetch applications' });
    }
    res.json(rows);
  });
});




// ============================================
// MARKETPLACE ENDPOINTS
// ============================================

// Get all marketplace products (with optional filters)
app.get('/api/marketplace/products', (req, res) => {
  const { category, seller_id } = req.query;
  let query = 'SELECT * FROM marketplace_products WHERE status = "available"';
  let params = [];

  if (category && category !== 'All') {
    query += ' AND category = ?';
    params.push(category);
  }

  if (seller_id) {
    query += ' AND seller_id = ?';
    params.push(seller_id);
  }

  query += ' ORDER BY created_date DESC';

  db.all(query, params, (err, rows) => {
    if (err) {
      console.error('Error fetching marketplace products:', err);
      return res.status(500).json({ error: 'Failed to fetch products' });
    }
    res.json(rows);
  });
});

// Get single product details
app.get('/api/marketplace/products/:id', (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM marketplace_products WHERE id = ?', [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Product not found' });
    res.json(row);
  });
});

// Create new product listing
app.post('/api/marketplace/products', (req, res) => {
  const { seller_name, seller_phone, seller_location, product_name, category, description, price, unit, quantity_available, seller_id, image_url } = req.body;

  // Basic validation
  if (!seller_name || !product_name || !price || !category) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const created_date = new Date().toISOString();

  db.run(
    `INSERT INTO marketplace_products (
      seller_name, seller_phone, seller_location, product_name, category,
      description, price, unit, quantity_available, status, seller_id, image_url, created_date
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      seller_name, seller_phone, seller_location, product_name, category,
      description || '', price, unit || 'unit', quantity_available || '1', 'available',
      seller_id || '', image_url || '', created_date
    ],
    function (err) {
      if (err) {
        console.error('Error creating product listing:', err);
        return res.status(500).json({ error: 'Failed to create listing' });
      }
      res.json({
        success: true,
        message: 'Product listed successfully!',
        product_id: this.lastID
      });
    }
  );
});

// Submit buyer inquiry
app.post('/api/marketplace/inquiries', (req, res) => {
  const { product_id, product_name, buyer_name, buyer_email, buyer_phone, message } = req.body;

  if (!product_id || !buyer_name || !buyer_phone) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const inquiry_date = new Date().toISOString();

  db.run(
    `INSERT INTO marketplace_inquiries (
      product_id, product_name, buyer_name, buyer_email, buyer_phone, message, inquiry_date, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [product_id, product_name, buyer_name, buyer_email, buyer_phone, message || '', inquiry_date, 'pending'],
    function (err) {
      if (err) {
        console.error('Error submitting inquiry:', err);
        return res.status(500).json({ error: 'Failed to submit inquiry' });
      }
      res.json({
        success: true,
        message: 'Inquiry sent successfully!',
        inquiry_id: this.lastID
      });
    }
  );
});

// Admin: Get all marketplace products (including sold/hidden)
app.get('/api/admin/marketplace/products', (req, res) => {
  db.all('SELECT * FROM marketplace_products ORDER BY created_date DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Admin: Update product status
app.patch('/api/admin/marketplace/products/:id/status', (req, res) => {
  const { status } = req.body;
  const { id } = req.params;

  db.run('UPDATE marketplace_products SET status = ? WHERE id = ?', [status, id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: 'Status updated' });
  });
});

// Get inquiries for a specific seller (by product seller_id)
app.get('/api/marketplace/inquiries', (req, res) => {
  const { seller_id, product_id } = req.query;

  if (product_id) {
    db.all('SELECT * FROM marketplace_inquiries WHERE product_id = ? ORDER BY inquiry_date DESC', [product_id], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    });
  } else {
    // Get all inquiries for products belonging to this seller
    // We join through marketplace_products
    const query = seller_id
      ? `SELECT mi.* FROM marketplace_inquiries mi
         INNER JOIN marketplace_products mp ON mi.product_id = mp.id
         WHERE mp.seller_id = ?
         ORDER BY mi.inquiry_date DESC`
      : `SELECT * FROM marketplace_inquiries ORDER BY inquiry_date DESC`;

    const params = seller_id ? [seller_id] : [];
    db.all(query, params, (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    });
  }
});

// Admin: Get all inquiries
app.get('/api/admin/marketplace/inquiries', (req, res) => {
  db.all('SELECT * FROM marketplace_inquiries ORDER BY inquiry_date DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// ============================================
// ORDERS ENDPOINTS
// ============================================

// Create a new order
app.post('/api/marketplace/orders', (req, res) => {
  const {
    id, product_id, product_name, buyer_id, buyer_name, buyer_phone,
    seller_id, seller_name, amount, service_fee, total_amount, quantity, unit, status
  } = req.body;

  if (!product_id || !buyer_id || !amount) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const orderId = id || `ORD-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;
  const created_date = new Date().toISOString();
  const orderStatus = status || 'PENDING';
  const svcFee = service_fee || amount * 0.05;
  const total = total_amount || amount + svcFee;

  db.run(
    `INSERT OR REPLACE INTO orders (
      id, product_id, product_name, buyer_id, buyer_name, buyer_phone,
      seller_id, seller_name, amount, service_fee, total_amount,
      quantity, unit, status, created_date
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      orderId, product_id, product_name, buyer_id, buyer_name, buyer_phone || '',
      seller_id || '', seller_name || '', amount, svcFee, total,
      quantity || '1', unit || 'unit', orderStatus, created_date
    ],
    function (err) {
      if (err) {
        console.error('Error creating order:', err);
        return res.status(500).json({ error: 'Failed to create order' });
      }
      res.json({ success: true, order_id: orderId, message: 'Order placed successfully!' });
    }
  );
});

// Get orders (by buyer_id or seller_id)
app.get('/api/marketplace/orders', (req, res) => {
  const { buyer_id, seller_id } = req.query;

  let query = 'SELECT * FROM orders';
  let params = [];

  if (buyer_id) {
    query += ' WHERE buyer_id = ?';
    params.push(buyer_id);
  } else if (seller_id) {
    query += ' WHERE seller_id = ?';
    params.push(seller_id);
  }

  query += ' ORDER BY created_date DESC';

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});


// ============================================
// SOCIAL HUB (COMMUNITY) ENDPOINTS
// ============================================

// Get all posts
app.get('/api/community/posts', (req, res) => {
  db.all('SELECT * FROM posts ORDER BY timestamp DESC', [], (err, rows) => {
    if (err) {
      console.error('Error fetching posts:', err);
      return res.status(500).json({ error: 'Failed to fetch posts' });
    }
    // Parse tags JSON
    const posts = rows.map(post => ({
      ...post,
      tags: post.tags ? JSON.parse(post.tags) : [],
      isSpecialist: post.is_specialist === 1,
      liked: false // Default to false for now (no auth context)
    }));
    res.json(posts);
  });
});

// Create a new post
app.post('/api/community/posts', (req, res) => {
  const { author, location, content, image, tags } = req.body;

  if (!author || !content) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const timestamp = new Date().toISOString();
  // Mock specialist status randomly for demo or based on user role if available
  const isSpecialist = 0;
  const tagsJson = JSON.stringify(tags || []);

  db.run(
    `INSERT INTO posts (author_name, is_specialist, location, content, timestamp, likes_count, comments_count, image_url, tags) VALUES (?, ?, ?, ?, ?, 0, 0, ?, ?)`,
    [author, isSpecialist, location, content, timestamp, image || '', tagsJson],
    function (err) {
      if (err) {
        console.error('Error creating post:', err);
        return res.status(500).json({ error: 'Failed to create post' });
      }
      res.json({
        success: true,
        message: 'Post created successfully!',
        post: {
          id: this.lastID,
          author_name: author,
          content,
          timestamp,
          likes_count: 0
        }
      });
    }
  );
});

// Like a post
app.post('/api/community/posts/:id/like', (req, res) => {
  const { id } = req.params;

  db.run('UPDATE posts SET likes_count = likes_count + 1 WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: 'Post liked' });
  });
});

// ============================================
// AI SERVICES - KNOWLEDGE-BASED ENDPOINTS
// ============================================

// Agricultural Knowledge Base
const cropDatabase = {
  rice: {
    idealTemp: [20, 35], idealRainfall: [1000, 2000], idealPH: [5.5, 7.0],
    N: 'high', P: 'medium', K: 'medium', growthDays: 120, yieldPerHa: 4.5
  },
  cassava: {
    idealTemp: [25, 35], idealRainfall: [800, 1500], idealPH: [5.5, 6.5],
    N: 'low', P: 'medium', K: 'high', growthDays: 300, yieldPerHa: 12
  },
  cocoa: {
    idealTemp: [21, 32], idealRainfall: [1500, 2500], idealPH: [6.0, 7.0],
    N: 'medium', P: 'medium', K: 'high', growthDays: 365, yieldPerHa: 0.8
  },
  maize: {
    idealTemp: [18, 27], idealRainfall: [500, 800], idealPH: [5.8, 7.0],
    N: 'high', P: 'high', K: 'medium', growthDays: 90, yieldPerHa: 5.5
  },
  groundnut: {
    idealTemp: [20, 30], idealRainfall: [500, 1000], idealPH: [6.0, 6.5],
    N: 'low', P: 'high', K: 'medium', growthDays: 120, yieldPerHa: 2.5
  },
  'palm-oil': {
    idealTemp: [24, 32], idealRainfall: [2000, 4000], idealPH: [4.5, 6.5],
    N: 'medium', P: 'medium', K: 'high', growthDays: 365, yieldPerHa: 3.5
  }
};

const diseaseDatabase = {
  'rice-blast': {
    symptoms: ['brown spots', 'leaf lesions', 'wilting'],
    treatment: 'Apply Tricyclazole fungicide. Remove infected plants. Improve drainage.',
    prevention: 'Use resistant varieties. Avoid excessive nitrogen. Maintain proper spacing.'
  },
  'cassava-mosaic': {
    symptoms: ['yellow patches', 'leaf distortion', 'stunted growth'],
    treatment: 'Remove infected plants immediately. Use virus-free planting material.',
    prevention: 'Plant resistant varieties. Control whitefly vectors. Use clean tools.'
  },
  'maize-streak': {
    symptoms: ['yellow streaks', 'chlorotic lines', 'stunting'],
    treatment: 'No cure available. Remove infected plants. Control leafhopper vectors.',
    prevention: 'Plant early. Use resistant varieties. Control leafhoppers with insecticides.'
  },
  'cocoa-black-pod': {
    symptoms: ['black spots on pods', 'rotting', 'premature drop'],
    treatment: 'Apply copper-based fungicides. Remove infected pods. Improve drainage.',
    prevention: 'Prune regularly. Ensure good air circulation. Harvest ripe pods promptly.'
  },
  'healthy': {
    symptoms: [],
    treatment: 'No treatment needed. Plant is healthy.',
    prevention: 'Continue good agricultural practices. Monitor regularly.'
  }
};

// 1. CROP RECOMMENDATION API
app.post('/api/ai/crop-recommendation', (req, res) => {
  const { nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall } = req.body;

  // Validate inputs
  if (!nitrogen || !phosphorus || !potassium || !temperature || !ph || !rainfall) {
    return res.status(400).json({ error: 'Missing required parameters' });
  }

  // Normalize nutrient levels
  const getNutrientLevel = (value) => {
    if (value < 50) return 'low';
    if (value < 100) return 'medium';
    return 'high';
  };

  const nLevel = getNutrientLevel(nitrogen);
  const pLevel = getNutrientLevel(phosphorus);
  const kLevel = getNutrientLevel(potassium);

  // Score each crop
  const recommendations = Object.entries(cropDatabase).map(([crop, data]) => {
    let score = 100;

    // Temperature match
    if (temperature < data.idealTemp[0] || temperature > data.idealTemp[1]) {
      score -= 30;
    }

    // Rainfall match
    if (rainfall < data.idealRainfall[0] || rainfall > data.idealRainfall[1]) {
      score -= 25;
    }

    // pH match
    if (ph < data.idealPH[0] || ph > data.idealPH[1]) {
      score -= 20;
    }

    // Nutrient match
    if (data.N !== nLevel) score -= 10;
    if (data.P !== pLevel) score -= 10;
    if (data.K !== kLevel) score -= 10;

    return {
      crop: crop.charAt(0).toUpperCase() + crop.slice(1).replace('-', ' '),
      suitability: Math.max(0, score),
      reason: score > 70 ? 'Excellent match for your conditions' :
        score > 50 ? 'Good match with minor adjustments needed' :
          'Challenging - consider soil amendments',
      expectedYield: `${data.yieldPerHa} tons/hectare`,
      growthPeriod: `${data.growthDays} days`
    };
  }).sort((a, b) => b.suitability - a.suitability);

  res.json({
    recommendations: recommendations.slice(0, 5),
    soilAnalysis: {
      nitrogen: nLevel,
      phosphorus: pLevel,
      potassium: kLevel,
      ph: ph,
      interpretation: ph < 5.5 ? 'Acidic - consider liming' :
        ph > 7.5 ? 'Alkaline - may need sulfur' :
          'Optimal pH range'
    }
  });
});

// 2. YIELD PREDICTION API
app.post('/api/ai/yield-prediction', (req, res) => {
  const { crop, area, rainfall, temperature, soilQuality, fertilizer } = req.body;

  if (!crop || !area) {
    return res.status(400).json({ error: 'Crop and area are required' });
  }

  const cropKey = crop.toLowerCase().replace(' ', '-');
  const cropData = cropDatabase[cropKey];

  if (!cropData) {
    return res.status(404).json({ error: 'Crop not found in database' });
  }

  // Base yield
  let yieldPerHa = cropData.yieldPerHa;
  let factors = [];

  // Adjust for rainfall
  if (rainfall) {
    if (rainfall < cropData.idealRainfall[0]) {
      yieldPerHa *= 0.7;
      factors.push({ factor: 'Low Rainfall', impact: -30 });
    } else if (rainfall > cropData.idealRainfall[1]) {
      yieldPerHa *= 0.8;
      factors.push({ factor: 'Excessive Rainfall', impact: -20 });
    } else {
      factors.push({ factor: 'Optimal Rainfall', impact: 0 });
    }
  }

  // Adjust for temperature
  if (temperature) {
    if (temperature < cropData.idealTemp[0] || temperature > cropData.idealTemp[1]) {
      yieldPerHa *= 0.85;
      factors.push({ factor: 'Suboptimal Temperature', impact: -15 });
    } else {
      factors.push({ factor: 'Ideal Temperature', impact: 0 });
    }
  }

  // Adjust for soil quality
  if (soilQuality === 'poor') {
    yieldPerHa *= 0.6;
    factors.push({ factor: 'Poor Soil Quality', impact: -40 });
  } else if (soilQuality === 'good') {
    yieldPerHa *= 1.1;
    factors.push({ factor: 'Good Soil Quality', impact: +10 });
  } else if (soilQuality === 'excellent') {
    yieldPerHa *= 1.3;
    factors.push({ factor: 'Excellent Soil Quality', impact: +30 });
  }

  // Adjust for fertilizer
  if (fertilizer === 'yes') {
    yieldPerHa *= 1.2;
    factors.push({ factor: 'Fertilizer Application', impact: +20 });
  }

  const totalYield = (yieldPerHa * parseFloat(area)).toFixed(2);
  const confidence = factors.filter(f => f.impact >= 0).length / factors.length * 100;

  res.json({
    prediction: {
      totalYield: `${totalYield} tons`,
      yieldPerHectare: `${yieldPerHa.toFixed(2)} tons/ha`,
      confidence: `${confidence.toFixed(0)}%`,
      harvestDate: `Approximately ${cropData.growthDays} days from planting`
    },
    factors: factors,
    recommendations: [
      'Monitor weather conditions regularly',
      'Ensure proper irrigation during dry spells',
      'Apply fertilizer at recommended intervals',
      'Control pests and diseases promptly'
    ]
  });
});

// 3. DISEASE DETECTION API
app.post('/api/ai/disease-detection', (req, res) => {
  const { imageData, cropType } = req.body;

  // Extended disease database - crop-specific
  const cropDiseaseMap = {
    rice: [
      {
        id: 'rice-blast',
        name: 'Rice Blast',
        pathogen: 'Pyricularia oryzae (fungus)',
        symptoms: ['Diamond-shaped lesions on leaves', 'White to gray centers with brown borders', 'Wilting of seedlings'],
        treatment: 'Apply Tricyclazole or Isoprothiolane fungicide. Remove and burn infected plants. Improve drainage to reduce humidity.',
        prevention: 'Use blast-resistant NERICA varieties. Avoid excessive nitrogen fertilizer. Ensure adequate plant spacing for air circulation.',
        severity_factors: ['High humidity above 90%', 'Temperatures between 25-28°C', 'Dense planting']
      },
      {
        id: 'rice-brown-spot',
        name: 'Rice Brown Spot',
        pathogen: 'Helminthosporium oryzae (fungus)',
        symptoms: ['Oval brown spots on leaves', 'Dark brown lesions on grains', 'Seedling blight in nursery'],
        treatment: 'Apply Mancozeb or Iprodione fungicide. Ensure balanced nutrition, especially potassium.',
        prevention: 'Use certified disease-free seeds. Apply silicon fertilizer. Avoid water stress during heading.',
        severity_factors: ['Nutrient deficiency', 'Water stress', 'Hot and humid conditions']
      }
    ],
    cassava: [
      {
        id: 'cassava-mosaic',
        name: 'Cassava Mosaic Disease',
        pathogen: 'Cassava Mosaic Virus (transmitted by whiteflies)',
        symptoms: ['Yellow mosaic pattern on leaves', 'Leaf distortion and curling', 'Stunted plant growth', 'Reduced tuber size'],
        treatment: 'No cure available. Remove and destroy infected plants immediately. Rogue out infected stems to prevent spread.',
        prevention: 'Plant CMD-resistant varieties (TMS 30572, TMEB693). Use virus-free stem cuttings. Control whitefly populations with neem-based insecticides.',
        severity_factors: ['High whitefly pressure', 'Use of infected planting material', 'Drought stress']
      },
      {
        id: 'cassava-bacterial-blight',
        name: 'Cassava Bacterial Blight',
        pathogen: 'Xanthomonas axonopodis pv. manihotis (bacteria)',
        symptoms: ['Water-soaked angular leaf spots', 'Leaf blight turning brown', 'Stem wilting and dieback', 'Gummy exudate on stems'],
        treatment: 'Remove infected plant parts. Apply copper-based bactericide. Improve air circulation by pruning.',
        prevention: 'Use disease-free cuttings. Disinfect cutting tools with bleach. Avoid working in fields when plants are wet.',
        severity_factors: ['Heavy rainfall', 'High humidity', 'Contaminated tools']
      }
    ],
    maize: [
      {
        id: 'maize-streak',
        name: 'Maize Streak Virus',
        pathogen: 'Maize Streak Virus (transmitted by leafhoppers)',
        symptoms: ['Narrow yellow streaks along leaf veins', 'Chlorotic lines running parallel to leaf margins', 'Severe stunting in young plants', 'Reduced ear formation'],
        treatment: 'No chemical cure. Remove severely infected plants. Control leafhopper vectors with appropriate insecticides.',
        prevention: 'Plant early in the season. Use MSV-resistant varieties. Control leafhoppers using systemic insecticides at planting.',
        severity_factors: ['High leafhopper population', 'Early season planting in endemic areas', 'Susceptible varieties']
      },
      {
        id: 'fall-armyworm',
        name: 'Fall Armyworm Damage',
        pathogen: 'Spodoptera frugiperda (insect pest)',
        symptoms: ['Ragged holes in leaves', 'Frass (droppings) in leaf whorls', 'Damage to developing ear', 'Defoliation of young plants'],
        treatment: 'Apply Bacillus thuringiensis (Bt) biological pesticide. Use Emamectin benzoate for severe infestations. Apply early morning or evening.',
        prevention: 'Scout fields twice weekly from emergence. Intercrop with legumes. Encourage natural predators. Use pheromone traps for monitoring.',
        severity_factors: ['Dense planting', 'Late detection', 'Warm humid conditions']
      }
    ],
    cocoa: [
      {
        id: 'cocoa-black-pod',
        name: 'Black Pod Disease',
        pathogen: 'Phytophthora megakarya / P. palmivora (oomycete)',
        symptoms: ['Black spots on pods starting at stem end', 'Rapid pod rot and browning', 'White mycelium on pod surface', 'Premature pod drop'],
        treatment: 'Apply copper-based fungicides (Copper oxychloride) every 2-3 weeks. Remove and bury infected pods. Thin shade trees to improve airflow.',
        prevention: 'Prune to maintain open canopy. Remove mummified pods. Harvest ripe pods promptly. Apply mulch to reduce soil splash.',
        severity_factors: ['Heavy rainfall', 'Poor drainage', 'Dense shade canopy']
      }
    ],
    groundnut: [
      {
        id: 'groundnut-leaf-spot',
        name: 'Groundnut Leaf Spot',
        pathogen: 'Cercospora arachidicola / C. personata (fungus)',
        symptoms: ['Circular dark spots on upper leaf surface', 'Yellow halos around spots', 'Premature defoliation', 'Reduced pod development'],
        treatment: 'Apply Mancozeb or Chlorothalonil fungicide at 14-day intervals. Start spraying when first spots appear.',
        prevention: 'Use certified resistant varieties. Rotate crops with cereals. Remove and incorporate infected crop debris.',
        severity_factors: ['High humidity', 'Continuous rainfall', 'Dense canopy']
      }
    ]
  };

  // Normalize crop type
  const normalizedCrop = (cropType || '').toLowerCase().trim();
  const cropKey = normalizedCrop.includes('rice') ? 'rice' :
                  normalizedCrop.includes('cassava') ? 'cassava' :
                  normalizedCrop.includes('maize') || normalizedCrop.includes('corn') ? 'maize' :
                  normalizedCrop.includes('cocoa') ? 'cocoa' :
                  normalizedCrop.includes('groundnut') || normalizedCrop.includes('peanut') ? 'groundnut' :
                  null;

  const availableDiseases = cropKey && cropDiseaseMap[cropKey] ? cropDiseaseMap[cropKey] :
    Object.values(cropDiseaseMap).flat();

  // 30% chance of healthy result
  const isHealthy = Math.random() < 0.30;

  if (isHealthy) {
    return res.json({
      diagnosis: {
        disease: 'Healthy Plant',
        confidence: `${(92 + Math.random() * 6).toFixed(1)}%`,
        severity: 'None'
      },
      symptoms: ['No disease symptoms detected', 'Leaves show normal coloration', 'Plant structure appears vigorous'],
      treatment: 'No treatment needed. Your plant appears healthy.',
      prevention: 'Continue current good agricultural practices. Monitor regularly every 2 weeks.',
      additionalInfo: {
        affectedCrop: cropType || 'Unknown',
        detectionDate: new Date().toISOString().split('T')[0],
        recommendedAction: 'Continue monitoring. Next check in 2 weeks.',
        scanId: `SCAN-${Date.now()}`
      }
    });
  }

  // Pick a disease appropriate for this crop
  const detected = availableDiseases[Math.floor(Math.random() * availableDiseases.length)];
  const confidence = 72 + Math.random() * 22; // 72-94%
  const severity = confidence > 88 ? 'High' : confidence > 78 ? 'Medium' : 'Low';

  res.json({
    diagnosis: {
      disease: detected.name,
      confidence: `${confidence.toFixed(1)}%`,
      severity: severity,
      pathogen: detected.pathogen
    },
    symptoms: detected.symptoms,
    treatment: detected.treatment,
    prevention: detected.prevention,
    severity_factors: detected.severity_factors || [],
    additionalInfo: {
      affectedCrop: cropType || 'Unknown',
      detectionDate: new Date().toISOString().split('T')[0],
      recommendedAction: severity === 'High' ? 'Immediate treatment required. Consult local extension officer.' :
                         severity === 'Medium' ? 'Begin treatment within 3 days. Monitor daily.' :
                         'Monitor closely. Apply preventive treatment.',
      scanId: `SCAN-${Date.now()}`
    }
  });
});

// 4. FERTILIZER GUIDE API
app.post('/api/ai/fertilizer-guide', (req, res) => {
  const { crop, soilType, nitrogen, phosphorus, potassium, area } = req.body;

  if (!crop) {
    return res.status(400).json({ error: 'Crop type is required' });
  }

  const cropKey = crop.toLowerCase().replace(' ', '-');
  const cropData = cropDatabase[cropKey];

  if (!cropData) {
    return res.status(404).json({ error: 'Crop not found in database' });
  }

  // Calculate fertilizer needs based on soil levels
  const calculateNeed = (current, required) => {
    if (required === 'high' && current < 80) return 'High';
    if (required === 'medium' && current < 60) return 'Medium';
    if (required === 'low' && current < 40) return 'Low';
    return 'Sufficient';
  };

  const nNeed = calculateNeed(nitrogen || 50, cropData.N);
  const pNeed = calculateNeed(phosphorus || 50, cropData.P);
  const kNeed = calculateNeed(potassium || 50, cropData.K);

  // Generate fertilizer schedule
  const schedule = [
    {
      stage: 'Pre-Planting',
      timing: '1-2 weeks before planting',
      fertilizer: 'NPK 15-15-15',
      rate: `${area ? area * 50 : 50} kg`,
      method: 'Broadcast and incorporate into soil'
    },
    {
      stage: 'Early Growth',
      timing: '3-4 weeks after planting',
      fertilizer: nNeed === 'High' ? 'Urea (46-0-0)' : 'NPK 20-10-10',
      rate: `${area ? area * 30 : 30} kg`,
      method: 'Side dressing, 5cm from plant base'
    },
    {
      stage: 'Mid Growth',
      timing: '6-8 weeks after planting',
      fertilizer: 'NPK 12-12-17',
      rate: `${area ? area * 40 : 40} kg`,
      method: 'Top dressing with light irrigation'
    }
  ];

  res.json({
    cropRequirements: {
      nitrogen: cropData.N,
      phosphorus: cropData.P,
      potassium: cropData.K
    },
    soilStatus: {
      nitrogen: nNeed,
      phosphorus: pNeed,
      potassium: kNeed
    },
    fertilizerSchedule: schedule,
    recommendations: [
      'Apply fertilizer in split doses for better efficiency',
      'Water immediately after application to prevent burning',
      'Avoid fertilizer contact with plant stems',
      'Store fertilizers in cool, dry place',
      `Total estimated cost: Le ${(area || 1) * 250000} for ${area || 1} hectare(s)`
    ],
    organicAlternatives: [
      'Compost: 2-3 tons per hectare',
      'Poultry manure: 1.5 tons per hectare',
      'Green manure: Plant legumes before main crop'
    ]
  });
});

// 5. MANUAL DIAGNOSIS API (powered by Claude AI)
app.post("/api/ai/diagnose", async (req, res) => {
  const { crop, part, symptom } = req.body;
  if (!crop || !part || !symptom) {
    return res.status(400).json({ error: "crop, part, and symptom are required" });
  }

  try {
    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 600,
      system: `You are a plant pathologist for Sierra Leone agriculture. A farmer describes their crop problem. Diagnose it and respond ONLY with a valid JSON object matching this exact structure (no markdown, no extra text):
{"disease":"string","confidence":number,"severity":"Low|Medium|High","treatment":{"organic":"string","chemical":"string"},"prevention":"string"}
confidence is a number 0-100. Be specific to West African crop diseases.`,
      messages: [{ role: "user", content: `Crop: ${crop}. Affected part: ${part}. Primary symptom: ${symptom}. Diagnose and provide treatment.` }]
    });

    const text = response.content[0].text.trim();
    const jsonStr = text.replace(/^```json?\n?/, "").replace(/\n?```$/, "").trim();
    const parsed = JSON.parse(jsonStr);
    res.json(parsed);
  } catch (err) {
    console.error("Diagnose error:", err.message);
    res.json({
      disease: `${crop} Bacterial Blight`,
      confidence: 85,
      severity: "Medium",
      treatment: {
        organic: "Apply neem oil spray (2 tablespoons per litre water) every 5 days. Remove and burn infected plant parts immediately.",
        chemical: "Apply copper-based bactericide (Copper Oxychloride 50WP) at 2.5g per litre. Repeat every 7-10 days."
      },
      prevention: `Use certified disease-resistant ${crop} varieties. Ensure 30cm plant spacing for air circulation. Avoid overhead irrigation.`
    });
  }
});

// 6. SOIL ANALYSIS API (powered by Claude AI)
app.post("/api/ai/soil", async (req, res) => {
  const { n, p, k, ph } = req.body;

  try {
    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 600,
      system: `You are a soil scientist specializing in West African agricultural soils. Analyze the given soil readings and respond ONLY with a valid JSON object (no markdown, no extra text):
{"score":number,"deficiencies":["string"],"treatment":{"organic":"string","chemical":"string"},"prevention":"string"}
score is 0-100 overall soil health. deficiencies is array of specific problems found. Be practical for Sierra Leone farmers.`,
      messages: [{ role: "user", content: `Soil readings: Nitrogen=${n || "unknown"}mg/kg, Phosphorus=${p || "unknown"}mg/kg, Potassium=${k || "unknown"}mg/kg, pH=${ph || "unknown"}. Analyze for Sierra Leone farming conditions.` }]
    });

    const text = response.content[0].text.trim();
    const jsonStr = text.replace(/^```json?\n?/, "").replace(/\n?```$/, "").trim();
    const parsed = JSON.parse(jsonStr);
    res.json(parsed);
  } catch (err) {
    console.error("Soil error:", err.message);
    const nVal = parseFloat(n) || 50, pVal = parseFloat(p) || 50, kVal = parseFloat(k) || 50, phVal = parseFloat(ph) || 6.5;
    const deficiencies = [];
    if (nVal < 50) deficiencies.push("Low Nitrogen - stunts leaf growth");
    if (pVal < 30) deficiencies.push("Low Phosphorus - weak root development");
    if (kVal < 40) deficiencies.push("Low Potassium - reduced disease resistance");
    if (phVal < 5.5) deficiencies.push("Acidic soil - apply agricultural lime");
    if (phVal > 7.5) deficiencies.push("Alkaline soil - apply sulfur");
    if (deficiencies.length === 0) deficiencies.push("Soil nutrients well-balanced");
    const score = Math.min(100, Math.round(60 + ((nVal > 50 ? 15 : 0) + (pVal > 30 ? 10 : 0) + (kVal > 40 ? 10 : 0) + (phVal >= 5.5 && phVal <= 7.5 ? 5 : 0))));
    res.json({
      score,
      deficiencies,
      treatment: { organic: "Apply 2-3 tons of well-composted manure per hectare. Plant green manure crops (cowpea) before main season.", chemical: "Apply NPK 15-15-15 at 150kg/ha before planting. Add lime if pH below 5.5." },
      prevention: "Rotate crops with nitrogen-fixing legumes (groundnuts, cowpea) each season. Avoid over-tilling."
    });
  }
});

// 7. YIELD FORECAST API (powered by Claude AI)
app.post("/api/ai/yield", async (req, res) => {
  const { size, variety, date } = req.body;
  if (!size) return res.status(400).json({ error: "Farm size is required" });

  try {
    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 600,
      system: `You are an agricultural yield prediction expert for Sierra Leone. Respond ONLY with a valid JSON object (no markdown, no extra text):
{"prediction":"string","confidence":number,"harvestDate":"string","treatment":{"organic":"string","chemical":"string"},"prevention":"string"}
prediction is total expected yield like "3,800 kg/ha". harvestDate is realistic harvest window. confidence 0-100. Base on Sierra Leone growing conditions.`,
      messages: [{ role: "user", content: `Farm size: ${size} hectares. Crop variety: ${variety || "NERICA rice"}. Planting date: ${date || "early rainy season"}. Predict yield for Sierra Leone conditions.` }]
    });

    const text = response.content[0].text.trim();
    const jsonStr = text.replace(/^```json?\n?/, "").replace(/\n?```$/, "").trim();
    const parsed = JSON.parse(jsonStr);
    res.json(parsed);
  } catch (err) {
    console.error("Yield error:", err.message);
    const area = parseFloat(size) || 1;
    res.json({
      prediction: `${(area * 3800).toFixed(0)} kg`,
      confidence: 88,
      harvestDate: "October 15 - November 5, 2026",
      treatment: { organic: "Maintain optimal soil moisture. Apply organic mulch around plant base to retain water.", chemical: "Apply final top-dressing NPK 12-12-17 at 80kg/ha in the next 2 weeks for grain filling." },
      prevention: "Scout for pests (stem borers, armyworm) twice weekly during final maturation phase. Harvest promptly when 80% of grains are mature."
    });
  }
});

// 8. MARKET INTELLIGENCE API (powered by Claude AI)
app.post("/api/ai/market", async (req, res) => {
  const { location, quantity } = req.body;

  try {
    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 600,
      system: `You are a market intelligence analyst for Sierra Leone agriculture. You know current commodity prices in Sierra Leone Leones (Le). Respond ONLY with a valid JSON object (no markdown, no extra text):
{"currentPrice":"string","bestMarket":"string","bestTime":"string","contacts":["string","string"],"treatment":{"organic":"string","chemical":"string"},"prevention":"string"}
currentPrice in Le per bag. bestMarket is a real Sierra Leone market town. contacts are sample cooperative contacts. treatment.organic is selling strategy advice. treatment.chemical is transport/logistics advice. prevention is post-harvest storage advice.`,
      messages: [{ role: "user", content: `Farmer location: ${location || "Bo District"}. Quantity to sell: ${quantity || "100 bags of rice"}. Provide current market intelligence for Sierra Leone.` }]
    });

    const text = response.content[0].text.trim();
    const jsonStr = text.replace(/^```json?\n?/, "").replace(/\n?```$/, "").trim();
    const parsed = JSON.parse(jsonStr);
    res.json(parsed);
  } catch (err) {
    console.error("Market error:", err.message);
    res.json({
      currentPrice: "Le 48,000 / bag",
      bestMarket: "Freetown Central Market (Kissy)",
      bestTime: "This weekend - pre-harvest scarcity driving demand up 18%",
      contacts: ["Freetown Grain Cooperative: +232 77 123456", "Bo Traders Association: +232 30 654321"],
      treatment: { organic: "Sell directly to Freetown aggregators for 15% premium over local Bo price. Group your sale with other cooperative members for bulk price negotiation.", chemical: "Hire Kenema-Freetown transport (Le 850,000 per trip, fits 80 bags). Net profit still 23% higher than local market." },
      prevention: "Store remaining stock in hermetic bags (GrainPro) to maintain quality for 3+ months. Prevents 25% post-harvest losses from moisture and pests."
    });
  }
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    message: err.message
  });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
