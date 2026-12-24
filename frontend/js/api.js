/* ==========================================================================
   Half-Finished Projects Museum — API Client & Mock Store
   Toggle USE_MOCK = false when connecting to the Flask backend on :5000.
   ========================================================================== */

(function (global) {
  'use strict';

  const USE_MOCK = true;
  const API_BASE = ''; // Same origin when served by Flask at http://127.0.0.1:5000
  const MOCK_DB_KEY = 'hfpm_mock_db_v1';

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function makeCover(label, bg, accent) {
    const safeLabel = String(label).replace(/[<>&"]/g, '');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="${bg}"/>
      <rect x="44" y="44" width="712" height="512" rx="18" fill="none" stroke="${accent}" stroke-width="4" stroke-dasharray="12 10" opacity="0.55"/>
      <circle cx="650" cy="140" r="64" fill="${accent}" opacity="0.22"/>
      <rect x="88" y="390" width="220" height="16" rx="8" fill="${accent}" opacity="0.5"/>
      <rect x="88" y="422" width="140" height="12" rx="6" fill="${accent}" opacity="0.28"/>
      <text x="88" y="290" font-family="Georgia, serif" font-size="44" font-weight="700" fill="${accent}">${safeLabel}</text>
      <text x="88" y="340" font-family="sans-serif" font-size="22" fill="${accent}" opacity="0.72">Museum Exhibit</text>
    </svg>`;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  function makeAvatar(initials, bg) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
      <rect width="128" height="128" rx="64" fill="${bg}"/>
      <text x="64" y="76" text-anchor="middle" font-family="Georgia, serif" font-size="46" font-weight="700" fill="#FFF6E9">${initials}</text>
    </svg>`;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  function publicUser(u) {
    if (!u) return null;
    return {
      id: u.id,
      name: u.name,
      username: u.username,
      avatarUrl: u.avatarUrl || makeAvatar((u.name || u.username || '?').slice(0, 2).toUpperCase(), '#14213D'),
      bio: u.bio || ''
    };
  }

  function createSeedDb() {
    const users = [
      {
        id: 1,
        name: 'Maya Patel',
        username: 'maya',
        email: 'maya@museum.local',
        password: 'password123',
        avatarUrl: makeAvatar('MP', '#14213D'),
        bio: 'Product tinkerer collecting half-built browser tools and weekend sketches.'
      },
      {
        id: 2,
        name: 'Arjun Rao',
        username: 'arjun',
        email: 'arjun@museum.local',
        password: 'password123',
        avatarUrl: makeAvatar('AR', '#FF6B5E'),
        bio: 'Hardware hobbyist & indie coder. Great at starting v0.3, terrible at v1.0.'
      },
      {
        id: 3,
        name: 'Lin Chen',
        username: 'lin',
        email: 'lin@museum.local',
        password: 'password123',
        avatarUrl: makeAvatar('LC', '#2C4270'),
        bio: 'Illustrator and creative coder who loves finishing other people’s strange ideas.'
      }
    ];

    const u1 = users[0], u2 = users[1], u3 = users[2];
    const now = Date.now();
    const day = 86400000;

    const projects = [
      // --- 3-level remix chain: #1 -> #2 -> #3 ---
      {
        id: 1,
        title: 'Pocket Plant Whisperer',
        description: 'A tiny web app that tracks houseplant watering using emoji mood journals and local weather cues.',
        category: 'code',
        reason: 'no_time',
        reasonStory: 'Final exams hit right after I finished the mood slider and localStorage prototype.',
        progress: 42,
        images: [makeCover('Plant Whisperer', '#F4E9D8', '#14213D')],
        link: 'https://example.com/plant-whisperer',
        tags: ['plants', 'pwa', 'vanilla-js'],
        creatorId: u1.id,
        parentId: null,
        rootId: 1,
        originalCreatorId: u1.id,
        remixType: null,
        likes: [2, 3],
        isDeleted: false,
        createdAt: new Date(now - 24 * day).toISOString()
      },
      {
        id: 2,
        title: 'Pocket Plant Whisperer v2 (Notifications)',
        description: 'Continued Maya’s plant tracker with browser reminder scheduling and a sunlit balcony preset.',
        category: 'code',
        reason: 'got_stuck',
        reasonStory: 'Got tangled up with timezone daylight-saving math for recurring watering streaks.',
        progress: 68,
        images: [makeCover('Plant Reminders', '#FFF6E9', '#FF6B5E')],
        link: 'https://example.com/plant-v2',
        tags: ['plants', 'notifications', 'continuation'],
        creatorId: u2.id,
        parentId: 1,
        rootId: 1,
        originalCreatorId: u1.id,
        remixType: 'continue',
        likes: [1, 3],
        isDeleted: false,
        createdAt: new Date(now - 18 * day).toISOString()
      },
      {
        id: 3,
        title: 'Illustrated Field Guide: Sad Plants',
        description: 'Remixed the plant tracker into a cozy visual field guide showing watercolor-style leaf droop stages.',
        category: 'drawing',
        reason: 'lost_interest',
        reasonStory: 'Drew 14 leaf illustrations before drifting off to start a comic zine.',
        progress: 55,
        images: [makeCover('Sad Plants Guide', '#14213D', '#FFF6E9')],
        link: '',
        tags: ['illustration', 'botanical', 'remix'],
        creatorId: u3.id,
        parentId: 2,
        rootId: 1,
        originalCreatorId: u1.id,
        remixType: 'remix',
        likes: [1, 2],
        isDeleted: false,
        createdAt: new Date(now - 10 * day).toISOString()
      },

      // --- Soft-deleted parent (#4) with living child (#5) ---
      {
        id: 4,
        title: 'Bus Stop Poetry Printer',
        description: 'Thermal printer concept that prints a 4-line poem based on how long the bus is delayed.',
        category: 'idea',
        reason: 'no_money',
        reasonStory: 'Thermal paper rolls and solar battery enclosures added up faster than expected.',
        progress: 20,
        images: [],
        link: '',
        tags: ['hardware', 'poetry', 'public-art'],
        creatorId: u2.id,
        parentId: null,
        rootId: 4,
        originalCreatorId: u2.id,
        remixType: null,
        likes: [1],
        isDeleted: true,
        createdAt: new Date(now - 22 * day).toISOString()
      },
      {
        id: 5,
        title: 'Web-Based Bus Delay Haiku',
        description: 'A browser version of Arjun’s archived bus stop printer idea—works on phones via QR code.',
        category: 'code',
        reason: 'no_team',
        reasonStory: 'I built the haiku generator but need someone who knows transit GTFS APIs.',
        progress: 60,
        images: [makeCover('Delay Haiku', '#FFE9E6', '#14213D')],
        link: 'https://example.com/delay-haiku',
        tags: ['poetry', 'transit', 'haiku'],
        creatorId: u3.id,
        parentId: 4,
        rootId: 4,
        originalCreatorId: u2.id,
        remixType: 'remix',
        likes: [1, 2, 3],
        isDeleted: false,
        createdAt: new Date(now - 14 * day).toISOString()
      },

      // --- Remaining exhibits (total 12) ---
      {
        id: 6,
        title: 'Tiny Recipe Fraction Scaler',
        description: 'Paste any baking recipe and slide a serving dial to scale cups, grams, and oven times cleanly.',
        category: 'code',
        reason: 'no_time',
        reasonStory: 'Metric conversion works, fraction rounding for 1/3 cups still needs love.',
        progress: 75,
        images: [makeCover('Recipe Scaler', '#FFF6E9', '#14213D')],
        link: '',
        tags: ['cooking', 'utility', 'math'],
        creatorId: u1.id,
        parentId: null,
        rootId: 6,
        originalCreatorId: u1.id,
        remixType: null,
        likes: [2],
        isDeleted: false,
        createdAt: new Date(now - 12 * day).toISOString()
      },
      {
        id: 7,
        title: 'Isometric Bookstore Floorplan',
        description: 'Hand-inked isometric sketch of a rainy-day bookshop with hidden spiral reading nooks.',
        category: 'drawing',
        reason: 'got_stuck',
        reasonStory: 'Couldn’t solve the perspective of the second-floor railing without erasing the stairs.',
        progress: 48,
        images: [makeCover('Bookstore Sketch', '#E9DAC4', '#14213D')],
        link: '',
        tags: ['isometric', 'architecture', 'ink'],
        creatorId: u3.id,
        parentId: null,
        rootId: 7,
        originalCreatorId: u3.id,
        remixType: null,
        likes: [1, 2, 3],
        isDeleted: false,
        createdAt: new Date(now - 9 * day).toISOString()
      },
      {
        id: 8,
        title: 'Silent Movie Subtitle Game',
        description: 'Multiplayer party game where players write dramatic intertitles for public-domain silent clips.',
        category: 'idea',
        reason: 'no_team',
        reasonStory: 'Needs a backend socket engineer and a curator for short, funny clip loops.',
        progress: 15,
        images: [makeCover('Silent Game', '#14213D', '#FF6B5E')],
        link: '',
        tags: ['games', 'cinema', 'party'],
        creatorId: u2.id,
        parentId: null,
        rootId: 8,
        originalCreatorId: u2.id,
        remixType: null,
        likes: [3],
        isDeleted: false,
        createdAt: new Date(now - 8 * day).toISOString()
      },
      {
        id: 9,
        title: 'Ambient Café Sound Mixer',
        description: 'Three-slider lo-fi desk mixer: rain on awning, distant espresso steam, and turning pages.',
        category: 'code',
        reason: 'no_money',
        reasonStory: 'Web Audio engine is solid, but licensing clean foley recordings cost too much.',
        progress: 82,
        images: [makeCover('Cafe Mixer', '#F4E9D8', '#FF6B5E')],
        link: '',
        tags: ['audio', 'focus', 'web-audio'],
        creatorId: u1.id,
        parentId: null,
        rootId: 9,
        originalCreatorId: u1.id,
        remixType: null,
        likes: [2, 3],
        isDeleted: false,
        createdAt: new Date(now - 6 * day).toISOString()
      },
      {
        id: 10,
        title: 'Origami Modular Lampshade',
        description: 'Paper-folding pattern for a collapsible desk lampshade that casts star-shaped shadows.',
        category: 'other',
        reason: 'lost_interest',
        reasonStory: 'The prototype collapsed twice under a warm bulb and I moved on to ceramics.',
        progress: 35,
        images: [makeCover('Paper Lamp', '#FFF6E9', '#2C4270')],
        link: '',
        tags: ['origami', 'lighting', 'craft'],
        creatorId: u3.id,
        parentId: null,
        rootId: 10,
        originalCreatorId: u3.id,
        remixType: null,
        likes: [1],
        isDeleted: false,
        createdAt: new Date(now - 5 * day).toISOString()
      },
      {
        id: 11,
        title: 'Neighborhood Tool Library Map',
        description: 'Simple directory for lending drills, ladders, and sewing machines to people on your block.',
        category: 'idea',
        reason: 'other',
        reasonStory: 'Our apartment HOA paused the bulletin board pilot until spring.',
        progress: 28,
        images: [makeCover('Tool Library', '#E9DAC4', '#14213D')],
        link: '',
        tags: ['community', 'sharing', 'maps'],
        creatorId: u1.id,
        parentId: null,
        rootId: 11,
        originalCreatorId: u1.id,
        remixType: null,
        likes: [2],
        isDeleted: false,
        createdAt: new Date(now - 3 * day).toISOString()
      },
      {
        id: 12,
        title: 'Retro Ticket Stub CSS Kit',
        description: 'A tiny stylesheet library for serrated-edge event tickets, museum passes, and stamped dates.',
        category: 'code',
        reason: 'no_time',
        reasonStory: 'Finished the horizontal stub variant; vertical boarding pass is still half-coded.',
        progress: 64,
        images: [makeCover('Ticket CSS Kit', '#FF6B5E', '#14213D')],
        link: 'https://example.com/ticket-css',
        tags: ['css', 'ui-kit', 'print'],
        creatorId: u2.id,
        parentId: null,
        rootId: 12,
        originalCreatorId: u2.id,
        remixType: null,
        likes: [1, 3],
        isDeleted: false,
        createdAt: new Date(now - 1 * day).toISOString()
      }
    ];

    const comments = [
      {
        id: 1,
        projectId: 1,
        authorId: u2.id,
        text: 'Love the mood slider! I might fork this to add simple browser notifications.',
        createdAt: new Date(now - 20 * day).toISOString()
      },
      {
        id: 2,
        projectId: 3,
        authorId: u1.id,
        text: 'Seeing my tiny plant tracker turned into an illustrated guide made my week!',
        createdAt: new Date(now - 7 * day).toISOString()
      },
      {
        id: 3,
        projectId: 5,
        authorId: u2.id,
        text: 'Even though I archived the hardware draft, this web version is actually way more practical.',
        createdAt: new Date(now - 4 * day).toISOString()
      }
    ];

    return {
      users,
      projects,
      comments,
      nextUserId: 4,
      nextProjectId: 13,
      nextCommentId: 4
    };
  }

  function loadDb() {
    try {
      const raw = localStorage.getItem(MOCK_DB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.projects)) {
          return parsed;
        }
      }
    } catch {
      // Fallback to fresh seed
    }
    const seed = createSeedDb();
    saveDb(seed);
    return seed;
  }

  function saveDb(db) {
    try {
      localStorage.setItem(MOCK_DB_KEY, JSON.stringify(db));
    } catch {
      // Ignore quota errors
    }
  }

  function getCurrentUserFromDb(db) {
    const token = global.Auth ? global.Auth.getToken() : null;
    if (!token) return null;
    const match = String(token).match(/^mock-token-(\d+)$/);
    if (match) {
      return db.users.find(u => u.id === Number(match[1])) || null;
    }
    const stored = global.Auth ? global.Auth.getUser() : null;
    return stored ? db.users.find(u => u.id === stored.id) || null : null;
  }

  function hydrateProject(db, p, meId) {
    const creator = publicUser(db.users.find(u => u.id === p.creatorId));
    const originalCreator = publicUser(db.users.find(u => u.id === p.originalCreatorId)) || creator;
    const likes = Array.isArray(p.likes) ? p.likes : [];
    const remixCount = db.projects.filter(x => x.parentId === p.id && !x.isDeleted).length;
    const commentCount = db.comments.filter(c => c.projectId === p.id).length;

    return {
      id: p.id,
      title: p.isDeleted ? '[Archived Exhibit]' : p.title,
      description: p.isDeleted ? 'This exhibit was removed by its creator, but its credit chain remains preserved.' : p.description,
      category: p.category,
      reason: p.reason,
      reasonStory: p.isDeleted ? '' : (p.reasonStory || ''),
      progress: p.progress,
      images: p.isDeleted ? [] : (Array.isArray(p.images) ? p.images : []),
      link: p.isDeleted ? '' : (p.link || ''),
      tags: p.isDeleted ? [] : (Array.isArray(p.tags) ? p.tags : []),
      creator,
      parentId: p.parentId,
      rootId: p.rootId,
      originalCreator,
      remixType: p.remixType,
      likeCount: likes.length,
      remixCount,
      commentCount,
      likedByMe: Boolean(meId && likes.includes(meId)),
      isDeleted: Boolean(p.isDeleted),
      createdAt: p.createdAt
    };
  }

  function hydrateComment(db, c) {
    return {
      id: c.id,
      text: c.text,
      author: publicUser(db.users.find(u => u.id === c.authorId)),
      createdAt: c.createdAt
    };
  }

  function delay(ms = 140) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  function apiError(code, message, fields = {}, status = 400) {
    const err = new Error(message);
    err.code = code;
    err.fields = fields;
    err.status = status;
    return err;
  }

  function parseFormOrObject(body) {
    if (body instanceof FormData) {
      const obj = {};
      const files = [];
      for (const [k, v] of body.entries()) {
        if (k === 'images' && v instanceof File && v.size > 0) {
          files.push(v);
        } else {
          obj[k] = v;
        }
      }
      obj._files = files;
      return obj;
    }
    return Object.assign({ _files: [] }, body || {});
  }

  function filesToDataUrls(files) {
    return Promise.all(
      (files || []).slice(0, 4).map(file => new Promise(resolve => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => resolve('');
        reader.readAsDataURL(file);
      }))
    ).then(list => list.filter(Boolean));
  }

  function parseTags(raw) {
    if (Array.isArray(raw)) return raw.map(t => String(t).trim()).filter(Boolean).slice(0, 8);
    return String(raw || '')
      .split(',')
      .map(t => t.trim().replace(/^#/, ''))
      .filter(Boolean)
      .slice(0, 8);
  }

  /* ------------------------------------------------------------------------
     Real HTTP Fetch Wrapper
     ------------------------------------------------------------------------ */
  async function request(path, options = {}) {
    const headers = new Headers(options.headers || {});
    const token = global.Auth ? global.Auth.getToken() : null;
    if (token) headers.set('Authorization', `Bearer ${token}`);

    let body = options.body;
    if (body && !(body instanceof FormData) && typeof body !== 'string') {
      headers.set('Content-Type', 'application/json');
      body = JSON.stringify(body);
    }

    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      body
    });

    let json = null;
    try {
      json = await res.json();
    } catch {
      throw apiError('NETWORK_ERROR', 'Unexpected server response.', {}, res.status);
    }

    if (!res.ok || !json.success) {
      const e = (json && json.error) || {};
      throw apiError(e.code || 'REQUEST_FAILED', e.message || 'Something went wrong.', e.fields || {}, res.status);
    }

    return json.data;
  }

  /* ------------------------------------------------------------------------
     API Surface (matches AGENTS.md contract strictly)
     ------------------------------------------------------------------------ */
  const API = {
    USE_MOCK,

    /* --- Auth --- */
    async register({ name, username, email, password }) {
      if (!USE_MOCK) {
        return request('/api/auth/register', { method: 'POST', body: { name, username, email, password } });
      }
      await delay();
      const db = loadDb();
      const fields = {};
      if (!name || !name.trim()) fields.name = 'Name is required.';
      if (!username || !/^[a-zA-Z0-9_]{3,24}$/.test(username.trim())) {
        fields.username = 'Username must be 3-24 letters, numbers, or underscores.';
      }
      if (!email || !email.includes('@')) fields.email = 'Valid email is required.';
      if (!password || password.length < 6) fields.password = 'Password must be at least 6 characters.';
      if (db.users.some(u => u.username.toLowerCase() === String(username).trim().toLowerCase())) {
        fields.username = 'That username is already taken.';
      }
      if (db.users.some(u => u.email.toLowerCase() === String(email).trim().toLowerCase())) {
        fields.email = 'That email is already registered.';
      }
      if (Object.keys(fields).length) throw apiError('VALIDATION_ERROR', 'Please check the form fields.', fields, 422);

      const newUser = {
        id: db.nextUserId++,
        name: name.trim(),
        username: username.trim().toLowerCase(),
        email: email.trim().toLowerCase(),
        password,
        avatarUrl: makeAvatar(name.trim().slice(0, 2).toUpperCase(), '#14213D'),
        bio: ''
      };
      db.users.push(newUser);
      saveDb(db);
      const token = `mock-token-${newUser.id}`;
      return { token, user: publicUser(newUser) };
    },

    async login({ email, password }) {
      if (!USE_MOCK) {
        return request('/api/auth/login', { method: 'POST', body: { email, password } });
      }
      await delay();
      const db = loadDb();
      const user = db.users.find(
        u => u.email.toLowerCase() === String(email || '').trim().toLowerCase()
      );
      if (!user || user.password !== password) {
        throw apiError('INVALID_CREDENTIALS', 'Invalid email or password.', {}, 401);
      }
      return { token: `mock-token-${user.id}`, user: publicUser(user) };
    },

    async getMe() {
      if (!USE_MOCK) return request('/api/auth/me');
      await delay(80);
      const db = loadDb();
      const me = getCurrentUserFromDb(db);
      if (!me) throw apiError('UNAUTHORIZED', 'Please sign in first.', {}, 401);
      return publicUser(me);
    },

    /* --- Projects --- */
    async listProjects(params = {}) {
      const search = params.search || '';
      const category = params.category || '';
      const reason = params.reason || '';
      const sort = params.sort || 'new';
      const page = Math.max(1, Number(params.page) || 1);
      const limit = Math.max(1, Number(params.limit) || 12);

      if (!USE_MOCK) {
        const qs = new URLSearchParams({ search, category, reason, sort, page: String(page), limit: String(limit) });
        return request(`/api/projects?${qs.toString()}`);
      }
      await delay();
      const db = loadDb();
      const me = getCurrentUserFromDb(db);
      const q = search.trim().toLowerCase();

      let items = db.projects.filter(p => !p.isDeleted);
      if (category) items = items.filter(p => p.category === category);
      if (reason) items = items.filter(p => p.reason === reason);
      if (q) {
        items = items.filter(p =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.tags || []).some(t => t.toLowerCase().includes(q))
        );
      }

      if (sort === 'popular') {
        items.sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0) || new Date(b.createdAt) - new Date(a.createdAt));
      } else {
        items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      }

      const total = items.length;
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const safePage = Math.min(page, totalPages);
      const start = (safePage - 1) * limit;
      const sliced = items.slice(start, start + limit).map(p => hydrateProject(db, p, me?.id));

      return { items: sliced, page: safePage, totalPages, total };
    },

    async getProject(id) {
      if (!USE_MOCK) return request(`/api/projects/${encodeURIComponent(id)}`);
      await delay();
      const db = loadDb();
      const me = getCurrentUserFromDb(db);
      const p = db.projects.find(x => x.id === Number(id));
      if (!p) throw apiError('NOT_FOUND', 'Exhibit not found.', {}, 404);
      return hydrateProject(db, p, me?.id);
    },

    async createProject(formDataOrObj) {
      if (!USE_MOCK) return request('/api/projects', { method: 'POST', body: formDataOrObj });
      await delay(200);
      const db = loadDb();
      const me = getCurrentUserFromDb(db);
      if (!me) throw apiError('UNAUTHORIZED', 'Please sign in to post an exhibit.', {}, 401);

      const data = parseFormOrObject(formDataOrObj);
      const fields = {};
      if (!data.title || !data.title.trim()) fields.title = 'Title is required.';
      if (!data.description || !data.description.trim()) fields.description = 'Description is required.';
      if (data.allowRemix !== 'true' && data.allowRemix !== true && data.allowRemix !== 'on') {
        fields.allowRemix = 'You must allow others to continue or remix with credit.';
      }
      if (Object.keys(fields).length) throw apiError('VALIDATION_ERROR', 'Please complete all required fields.', fields, 422);

      const uploadedImages = await filesToDataUrls(data._files);
      const newId = db.nextProjectId++;
      const proj = {
        id: newId,
        title: data.title.trim(),
        description: data.description.trim(),
        category: data.category || 'idea',
        reason: data.reason || 'no_time',
        reasonStory: (data.reasonStory || '').trim(),
        progress: Math.min(100, Math.max(0, Number(data.progress) || 0)),
        images: uploadedImages,
        link: (data.link || '').trim(),
        tags: parseTags(data.tags),
        creatorId: me.id,
        parentId: null,
        rootId: newId,
        originalCreatorId: me.id,
        remixType: null,
        likes: [],
        isDeleted: false,
        createdAt: new Date().toISOString()
      };
      db.projects.push(proj);
      saveDb(db);
      return hydrateProject(db, proj, me.id);
    },

    async updateProject(id, body) {
      if (!USE_MOCK) return request(`/api/projects/${encodeURIComponent(id)}`, { method: 'PUT', body });
      await delay();
      const db = loadDb();
      const me = getCurrentUserFromDb(db);
      if (!me) throw apiError('UNAUTHORIZED', 'Please sign in first.', {}, 401);
      const proj = db.projects.find(x => x.id === Number(id) && !x.isDeleted);
      if (!proj) throw apiError('NOT_FOUND', 'Exhibit not found.', {}, 404);
      if (proj.creatorId !== me.id) throw apiError('FORBIDDEN', 'Only the owner can edit this exhibit.', {}, 403);

      const data = parseFormOrObject(body);
      if (data.title !== undefined) proj.title = String(data.title).trim();
      if (data.description !== undefined) proj.description = String(data.description).trim();
      if (data.category !== undefined) proj.category = data.category;
      if (data.reason !== undefined) proj.reason = data.reason;
      if (data.reasonStory !== undefined) proj.reasonStory = String(data.reasonStory).trim();
      if (data.progress !== undefined) proj.progress = Math.min(100, Math.max(0, Number(data.progress) || 0));
      if (data.link !== undefined) proj.link = String(data.link).trim();
      if (data.tags !== undefined) proj.tags = parseTags(data.tags);

      saveDb(db);
      return hydrateProject(db, proj, me.id);
    },

    async deleteProject(id) {
      if (!USE_MOCK) return request(`/api/projects/${encodeURIComponent(id)}`, { method: 'DELETE' });
      await delay();
      const db = loadDb();
      const me = getCurrentUserFromDb(db);
      if (!me) throw apiError('UNAUTHORIZED', 'Please sign in first.', {}, 401);
      const proj = db.projects.find(x => x.id === Number(id));
      if (!proj) throw apiError('NOT_FOUND', 'Exhibit not found.', {}, 404);
      if (proj.creatorId !== me.id) throw apiError('FORBIDDEN', 'Only the owner can delete this exhibit.', {}, 403);

      // Soft delete preserves credit chain
      proj.isDeleted = true;
      saveDb(db);
      return { id: proj.id, isDeleted: true };
    },

    async remixProject(id, formDataOrObj) {
      if (!USE_MOCK) return request(`/api/projects/${encodeURIComponent(id)}/remix`, { method: 'POST', body: formDataOrObj });
      await delay(200);
      const db = loadDb();
      const me = getCurrentUserFromDb(db);
      if (!me) throw apiError('UNAUTHORIZED', 'Please sign in to continue or remix.', {}, 401);

      const parent = db.projects.find(x => x.id === Number(id));
      if (!parent) throw apiError('NOT_FOUND', 'Original exhibit not found.', {}, 404);

      const data = parseFormOrObject(formDataOrObj);
      const fields = {};
      if (!data.title || !data.title.trim()) fields.title = 'Title is required.';
      if (!data.description || !data.description.trim()) fields.description = 'Description is required.';
      if (data.allowRemix !== 'true' && data.allowRemix !== true && data.allowRemix !== 'on') {
        fields.allowRemix = 'You must allow others to continue or remix with credit.';
      }
      if (Object.keys(fields).length) throw apiError('VALIDATION_ERROR', 'Please complete all required fields.', fields, 422);

      const uploadedImages = await filesToDataUrls(data._files);
      const newId = db.nextProjectId++;
      // Server sets credit permanently: rootId & originalCreatorId never change
      const proj = {
        id: newId,
        title: data.title.trim(),
        description: data.description.trim(),
        category: data.category || parent.category,
        reason: data.reason || 'no_time',
        reasonStory: (data.reasonStory || '').trim(),
        progress: Math.min(100, Math.max(0, Number(data.progress) || 0)),
        images: uploadedImages,
        link: (data.link || '').trim(),
        tags: parseTags(data.tags),
        creatorId: me.id,
        parentId: parent.id,
        rootId: parent.rootId || parent.id,
        originalCreatorId: parent.originalCreatorId || parent.creatorId,
        remixType: data.remixType === 'continue' ? 'continue' : 'remix',
        likes: [],
        isDeleted: false,
        createdAt: new Date().toISOString()
      };
      db.projects.push(proj);
      saveDb(db);
      return hydrateProject(db, proj, me.id);
    },

    async getLineage(id) {
      if (!USE_MOCK) return request(`/api/projects/${encodeURIComponent(id)}/lineage`);
      await delay(100);
      const db = loadDb();
      const me = getCurrentUserFromDb(db);
      const current = db.projects.find(x => x.id === Number(id));
      if (!current) throw apiError('NOT_FOUND', 'Exhibit not found.', {}, 404);

      const rootId = current.rootId || current.id;
      const family = db.projects
        .filter(p => (p.rootId || p.id) === rootId)
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        .map(p => hydrateProject(db, p, me?.id));

      const parent = current.parentId ? family.find(p => p.id === current.parentId) || null : null;
      const root = family.find(p => p.id === rootId) || family[0] || null;
      const children = family.filter(p => p.parentId === current.id);

      return { root, parent, current: hydrateProject(db, current, me?.id), children, items: family };
    },

    async toggleLike(id) {
      if (!USE_MOCK) return request(`/api/projects/${encodeURIComponent(id)}/like`, { method: 'POST' });
      await delay(90);
      const db = loadDb();
      const me = getCurrentUserFromDb(db);
      if (!me) throw apiError('UNAUTHORIZED', 'Please sign in to like exhibits.', {}, 401);
      const proj = db.projects.find(x => x.id === Number(id) && !x.isDeleted);
      if (!proj) throw apiError('NOT_FOUND', 'Exhibit not found.', {}, 404);

      proj.likes = Array.isArray(proj.likes) ? proj.likes : [];
      const idx = proj.likes.indexOf(me.id);
      let liked = false;
      if (idx >= 0) {
        proj.likes.splice(idx, 1);
      } else {
        proj.likes.push(me.id);
        liked = true;
      }
      saveDb(db);
      return { liked, likeCount: proj.likes.length };
    },

    /* --- Comments --- */
    async getComments(projectId) {
      if (!USE_MOCK) return request(`/api/projects/${encodeURIComponent(projectId)}/comments`);
      await delay(90);
      const db = loadDb();
      return db.comments
        .filter(c => c.projectId === Number(projectId))
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        .map(c => hydrateComment(db, c));
    },

    async addComment(projectId, text) {
      if (!USE_MOCK) {
        return request(`/api/projects/${encodeURIComponent(projectId)}/comments`, {
          method: 'POST',
          body: { text }
        });
      }
      await delay(100);
      const db = loadDb();
      const me = getCurrentUserFromDb(db);
      if (!me) throw apiError('UNAUTHORIZED', 'Please sign in to comment.', {}, 401);
      const clean = String(text || '').trim();
      if (!clean) throw apiError('VALIDATION_ERROR', 'Comment cannot be empty.', { text: 'Please write a comment.' }, 422);

      const comment = {
        id: db.nextCommentId++,
        projectId: Number(projectId),
        authorId: me.id,
        text: clean,
        createdAt: new Date().toISOString()
      };
      db.comments.push(comment);
      saveDb(db);
      return hydrateComment(db, comment);
    },

    async deleteComment(commentId) {
      if (!USE_MOCK) return request(`/api/comments/${encodeURIComponent(commentId)}`, { method: 'DELETE' });
      await delay(90);
      const db = loadDb();
      const me = getCurrentUserFromDb(db);
      if (!me) throw apiError('UNAUTHORIZED', 'Please sign in first.', {}, 401);
      const idx = db.comments.findIndex(c => c.id === Number(commentId));
      if (idx === -1) throw apiError('NOT_FOUND', 'Comment not found.', {}, 404);
      if (db.comments[idx].authorId !== me.id) {
        throw apiError('FORBIDDEN', 'You can only delete your own comments.', {}, 403);
      }
      db.comments.splice(idx, 1);
      saveDb(db);
      return { id: Number(commentId), deleted: true };
    },

    /* --- Users --- */
    async getUserProfile(username) {
      if (!USE_MOCK) return request(`/api/users/${encodeURIComponent(username)}`);
      await delay();
      const db = loadDb();
      const me = getCurrentUserFromDb(db);
      const u = db.users.find(x => x.username.toLowerCase() === String(username).toLowerCase());
      if (!u) throw apiError('NOT_FOUND', 'Curator not found.', {}, 404);

      const projects = db.projects
        .filter(p => p.creatorId === u.id && !p.isDeleted)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .map(p => hydrateProject(db, p, me?.id));

      return { user: publicUser(u), projects };
    },

    async updateMe({ name, bio, avatarUrl }) {
      if (!USE_MOCK) return request('/api/users/me', { method: 'PUT', body: { name, bio, avatarUrl } });
      await delay(140);
      const db = loadDb();
      const me = getCurrentUserFromDb(db);
      if (!me) throw apiError('UNAUTHORIZED', 'Please sign in first.', {}, 401);
      if (name !== undefined && String(name).trim()) me.name = String(name).trim();
      if (bio !== undefined) me.bio = String(bio).trim();
      if (avatarUrl !== undefined) me.avatarUrl = String(avatarUrl).trim();
      saveDb(db);
      return publicUser(me);
    },

    /* Reset mock store for testing */
    resetMockDb() {
      const seed = createSeedDb();
      saveDb(seed);
      return seed;
    }
  };

  global.API = API;
})(window);
