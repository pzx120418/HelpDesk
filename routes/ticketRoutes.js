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

// Formularz edycji zgłoszenia
router.get(
  '/:id/edit',
  authMiddleware.isLoggedIn,
  ticketController.showEditForm
);
// Zapisanie edycji zgłoszenia
router.post(
  '/:id/edit',
  authMiddleware.isLoggedIn,
  ticketController.updateByUser
);
// Usunięcie własnego zgłoszenia
router.post(
  '/:id/delete',
  authMiddleware.isLoggedIn,
  ticketController.deleteByUser
);
// Usunięcie zgłoszenia przez IT
router.post(
  '/:id/delete-it',
  authMiddleware.hasRole('it'),
  ticketController.deleteByIT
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

// Edycja własnego komentarza
router.post(
  '/:id/comments/:commentId/edit',
  authMiddleware.isLoggedIn,
  ticketController.updateComment
);
// Usuwanie własnego komentarza
router.post(
  '/:id/comments/:commentId/delete',
  authMiddleware.isLoggedIn,
  ticketController.deleteComment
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