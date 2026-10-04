const bcrypt = require('bcrypt');
const User   = require('../models/User');

const authController = {

  showLogin(req, res) {
    if (req.session.user) return res.redirect('/dashboard');
    res.render('auth/login', { error: null });
  },

  async handleLogin(req, res) {
    const { email, password } = req.body;

    try {
      const user = await User.findByEmail(email);

      if (!user) {
        return res.render('auth/login', { error: 'Nieprawidłowy email lub hasło.' });
      }

      const passwordMatch = await bcrypt.compare(password, user.password);

      if (!passwordMatch) {
        return res.render('auth/login', { error: 'Nieprawidłowy email lub hasło.' });
      }

      // do sesji nie trafia hasło - tylko to co potrzebne
      req.session.user = {
        id:    user.id,
        name:  user.name,
        email: user.email,
        role:  user.role,
      };

      res.redirect('/dashboard');

    } catch (err) {
      console.error('błąd przy logowaniu:', err);
      res.render('auth/login', { error: 'Coś poszło nie tak. Spróbuj jeszcze raz.' });
    }
  },

  handleLogout(req, res) {
    req.session.destroy(() => res.redirect('/auth/login'));
  },
};

module.exports = authController;
