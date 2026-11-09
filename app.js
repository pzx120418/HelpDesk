const express = require('express');
const session = require('express-session');
const path = require('path');
const Ticket = require('./models/Ticket');

const authRoutes = require('./routes/authRoutes');
const ticketRoutes = require('./routes/ticketRoutes');
const adminRoutes = require('./routes/adminRoutes');
const authMiddleware = require('./middleware/authMiddleware');

const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: false }));

app.use(session({
  secret: 'helpdesk-tajny-klucz',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 }, // sesja ważna 1h
}));

// udostępniamy zalogowanego usera we wszystkich widokach
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  next();
});

app.use('/auth', authRoutes);
app.use('/tickets', ticketRoutes);
app.use('/admin', adminRoutes);
app.get('/', (req, res) => {
  res.redirect(req.session.user ? '/dashboard' : '/auth/login');
});

app.get('/dashboard', authMiddleware.isLoggedIn, async (req, res) => {
  try {
    let stats = null;

    if (
      req.session.user.role === 'it' ||
      req.session.user.role === 'admin'
    ) {
      stats = await Ticket.getStats(req.session.user.id);

      if (req.session.user.role === 'it') {
        stats.my_active_count =
          await Ticket.getActiveAssignedCount(req.session.user.id);
      }
    }

    const recentTickets = req.session.user.role === 'user'
      ? await Ticket.getRecent(req.session.user.id)
      : await Ticket.getRecent();

    res.render('dashboard', {
      user: req.session.user,
      stats,
      recentTickets
    });

  } catch (err) {
    console.error('Błąd pobierania statystyk:', err);
    res.status(500).send('Błąd serwera');
  }
});

app.get('/it-panel', authMiddleware.hasRole('it'), (req, res) => {
  res.send('Panel IT');
});

app.get('/admin', authMiddleware.hasRole('admin'), (req, res) => {
  res.send('Panel admina');
});

app.listen(PORT, () => {
  console.log(`aplikacja działa na http://localhost:${PORT}`);
});

/*dodaje zeby CSS sie zaladowal*/

app.use(express.static(path.join(__dirname, 'public')));