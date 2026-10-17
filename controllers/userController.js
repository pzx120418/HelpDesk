const bcrypt = require('bcrypt');
const User = require('../models/User');

const userController = {

  async listUsers(req, res) {
    try {
      const users = await User.getAll();
      res.render('admin/users', { users, success: req.query.success || null });
    } catch (err) {
      console.error('błąd przy pobieraniu użytkowników:', err);
      res.status(500).render('error', { message: 'Nie udało się pobrać użytkowników.' });
    }
  },

  showAddUser(req, res) {
    res.render('admin/addUser', { error: null });
  },

  async handleAddUser(req, res) {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.render('admin/addUser', { error: 'Wszystkie pola są wymagane.' });
    }

    try {
      const existing = await User.findByEmail(email);
      if (existing) {
        return res.render('admin/addUser', { error: 'Użytkownik z tym emailem już istnieje.' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      await User.create(name, email, hashedPassword, role);
      res.redirect('/admin/users?success=Użytkownik dodany.');
    } catch (err) {
      console.error('błąd przy dodawaniu użytkownika:', err);
      res.render('admin/addUser', { error: 'Coś poszło nie tak.' });
    }
  },
};

module.exports = userController;

