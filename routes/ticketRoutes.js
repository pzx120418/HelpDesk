const express = require('express');
const router = express.Router();

const ticketController = require('../controllers/ticketController');
const authMiddleware = require('../middleware/authMiddleware');

// Lista zgłoszeń
router.get(
  '/',
  authMiddleware.isLoggedIn,
  ticketController.list
);

// Formularz nowego zgłoszenia
router.get(
  '/new',
  authMiddleware.isLoggedIn,
  ticketController.showCreateForm
);

// Utworzenie zgłoszenia
router.post(
  '/',
  authMiddleware.isLoggedIn,
  ticketController.create
);

// Szczegóły zgłoszenia
router.get(
  '/:id',
  authMiddleware.isLoggedIn,
  ticketController.details
);

// Dodanie komentarza
router.post(
  '/:id/comments',
  authMiddleware.isLoggedIn,
  ticketController.addComment
);

// Zmiana statusu
router.post(
  '/:id/status',
  authMiddleware.hasRole('it'),
  ticketController.updateStatus
);

// Przypisanie zgłoszenia
router.post(
  '/:id/assign',
  authMiddleware.hasRole('it'),
  ticketController.assign
);

module.exports = router;