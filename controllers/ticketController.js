const Ticket = require('../models/Ticket');
const Comment = require('../models/Comment');
const User   = require('../models/User');

const ticketController = {

    // Lista zgłoszeń
    async list(req, res) {
        try {
            const user = req.session.user;

            const filters = {
                search: req.query.search || '',
                status: req.query.status || '',
                priority: req.query.priority || '',
                assignment: req.query.assignment || ''
            };

            let tickets;

            if (user.role === 'user') {
                tickets = await Ticket.getByUser(user.id, filters);
            } else if (user.role === 'it') {
                tickets = await Ticket.getAssignedTo(user.id, filters);
            } else {
                tickets = await Ticket.getAll(filters);
            }

            res.render('tickets', {
                tickets,
                filters
            });

        } catch (err) {
            console.error('Błąd pobierania zgłoszeń:', err);
            res.status(500).send('Błąd serwera');
        }
    },

    // Formularz nowego zgłoszenia
    showCreateForm(req, res) {
        res.render('newTicket');
    },

    // Tworzenie zgłoszenia
    async create(req, res) {
        try {
            const { title, description, category, type, priority } = req.body;
            const createdBy = req.session.user.id;

            if (
                !title ||
                !title.trim() ||
                !description ||
                !description.trim() ||
                !category
            ) {
                return res.status(400).send('Tytuł, opis i kategoria są wymagane');
            }

            if (!['Incydent', 'Żądanie usługi', 'Problem', 'Zmiana'].includes(type)) {
                return res.status(400).send('Wybierz poprawny typ zgłoszenia');
            }

            await Ticket.create(
                title.trim(),
                description.trim(),
                category,
                type,
                priority,
                createdBy
            );

            res.redirect('/tickets');

        } catch (err) {
            console.error('Błąd tworzenia zgłoszenia:', err);
            res.status(500).send('Błąd serwera');
        }
    },
    // Formularz edycji zgłoszenia
    async showEditForm(req, res) {
        try {
            const ticket = await Ticket.findById(req.params.id);

            if (!ticket) {
                return res.status(404).send('Nie znaleziono zgłoszenia');
            }

            if (req.session.user.role !== 'user') {
                return res.status(403).send('Brak dostępu');
            }

            if (ticket.created_by !== req.session.user.id) {
                return res.status(403).send('Możesz edytować tylko swoje zgłoszenia');
            }

            if (ticket.status !== 'Nowe') {
                return res.status(400).send('Można edytować tylko nowe zgłoszenia');
            }

            res.render('editTicket', { ticket });

        } catch (err) {
            console.error('Błąd formularza edycji:', err);
            res.status(500).send('Błąd serwera');
        }
    },
    // Zapisanie edycji zgłoszenia
    async updateByUser(req, res) {
        try {
            const ticketId = req.params.id;
            const userId = req.session.user.id;
            const { title, description } = req.body;

            const ticket = await Ticket.findById(ticketId);

            if (!ticket) {
                return res.status(404).send('Nie znaleziono zgłoszenia');
            }

            if (req.session.user.role !== 'user') {
                return res.status(403).send('Brak dostępu');
            }

            if (ticket.created_by !== userId) {
                return res.status(403).send('Możesz edytować tylko swoje zgłoszenia');
            }

            if (ticket.status !== 'Nowe') {
                return res.status(400).send('Można edytować tylko nowe zgłoszenia');
            }

            if (
                !title ||
                !title.trim() ||
                !description ||
                !description.trim()
            ) {
                return res.status(400).send('Tytuł i opis są wymagane');
            }

            const result = await Ticket.updateByUser(
                ticketId,
                title.trim(),
                description.trim()
            );

            if (result.changes === 0) {
                return res.status(400).send('Nie udało się zmienić zgłoszenia');
            }

            res.redirect(`/tickets/${ticketId}`);

        } catch (err) {
            console.error('Błąd edycji zgłoszenia:', err);
            res.status(500).send('Błąd serwera');
        }
    },
    // Usuwanie własnego zgłoszenia
    async deleteByUser(req, res) {
        try {
            const ticketId = req.params.id;
            const userId = req.session.user.id;

            const ticket = await Ticket.findById(ticketId);

            if (!ticket) {
                return res.status(404).send('Nie znaleziono zgłoszenia');
            }

            if (req.session.user.role !== 'user') {
                return res.status(403).send('Brak dostępu');
            }

            if (ticket.created_by !== userId) {
                return res.status(403).send('Możesz usuwać tylko swoje zgłoszenia');
            }

            if (ticket.status !== 'Nowe') {
                return res.status(400).send('Można usuwać tylko nowe zgłoszenia');
            }

            const result = await Ticket.deleteByUser(ticketId);

            if (result.changes === 0) {
                return res.status(400).send('Nie udało się usunąć zgłoszenia');
            }

            res.redirect('/tickets');

        } catch (err) {
            console.error('Błąd usuwania zgłoszenia:', err);
            res.status(500).send('Błąd serwera');
        }
    },
    // Usuwanie zgłoszenia przez IT
    async deleteByIT(req, res) {
        try {
            const ticketId = req.params.id;

            const role = req.session.user.role;
            if (role !== 'it' && role !== 'admin') {
                return res.status(403).send('Brak dostępu');
            }

            const ticket = await Ticket.findById(ticketId);

            if (!ticket) {
                return res.status(404).send('Nie znaleziono zgłoszenia');
            }

            const result = await Ticket.deleteByIT(ticketId);

            if (result.changes === 0) {
                return res.status(400).send('Nie udało się usunąć zgłoszenia');
            }

            res.redirect('/tickets');

        } catch (err) {
            console.error('Błąd usuwania zgłoszenia przez IT:', err);
            res.status(500).send('Błąd serwera');
        }
    },
    // Szczegóły zgłoszenia
    async details(req, res) {
        try {
            const ticket = await Ticket.findById(req.params.id);

            if (!ticket) {
                return res.status(404).send('Nie znaleziono zgłoszenia');
            }

            if (
                req.session.user.role === 'user' &&
                ticket.created_by !== req.session.user.id
            ) {
                return res.status(403).send('Brak dostępu do tego zgłoszenia');
            }

            const comments = await Comment.getByTicket(ticket.id);

            // dla admina pobieramy listę pracowników IT żeby mógł wybrać komu przypisać
            let itUsers = [];
            if (req.session.user.role === 'admin') {
                const allUsers = await User.getAll();
                itUsers = allUsers.filter(u => u.role === 'it');
            }

            res.render('ticketDetails', {
                ticket,
                comments,
                itUsers
            });

        } catch (err) {
            console.error('Błąd pobierania zgłoszenia:', err);
            res.status(500).send('Błąd serwera');
        }
    },

    // Dodawanie komentarza
    async addComment(req, res) {
        try {
            const ticketId = req.params.id;
            const userId = req.session.user.id;

            const ticket = await Ticket.findById(ticketId);

            if (!ticket) {
                return res.status(404).send('Nie znaleziono zgłoszenia');
            }

            if (ticket.status === 'Zamknięte') {
                return res.status(400).send('Nie można komentować zamkniętego zgłoszenia');
            }

            if (
                req.session.user.role === 'user' &&
                ticket.created_by !== userId
            ) {
                return res.status(403).send('Brak dostępu do tego zgłoszenia');
            }

            if (
                req.session.user.role === 'it' &&
                ticket.assigned_to !== userId
            ) {
                return res.status(403).send('To zgłoszenie nie jest przypisane do Ciebie');
            }

            const { content } = req.body;

            if (!content || !content.trim()) {
                return res.status(400).send('Komentarz nie może być pusty');
            }

            await Comment.create(ticketId, userId, content.trim());

            res.redirect(`/tickets/${ticketId}`);

        } catch (err) {
            console.error('Błąd dodawania komentarza:', err);
            res.status(500).send('Błąd serwera');
        }
    },
    // Edycja własnego komentarza
    async updateComment(req, res) {
        try {
            const commentId = req.params.commentId;
            const userId = req.session.user.id;
            const { content } = req.body;

            if (!content || !content.trim()) {
                return res.status(400).send('Komentarz nie może być pusty');
            }

            const result = await Comment.update(
                commentId,
                userId,
                content.trim()
            );

            if (result.changes === 0) {
                return res.status(403).send('Możesz edytować tylko swoje komentarze');
            }

            res.redirect(`/tickets/${req.params.id}`);

        } catch (err) {
            console.error('Błąd edycji komentarza:', err);
            res.status(500).send('Błąd serwera');
        }
    },
    // Usuwanie własnego komentarza
    async deleteComment(req, res) {
        try {
            const commentId = req.params.commentId;
            const userId = req.session.user.id;

            const result = await Comment.delete(
                commentId,
                userId
            );

            if (result.changes === 0) {
                return res.status(403).send('Możesz usuwać tylko swoje komentarze');
            }

            res.redirect(`/tickets/${req.params.id}`);

        } catch (err) {
            console.error('Błąd usuwania komentarza:', err);
            res.status(500).send('Błąd serwera');
        }
    },
    // Zmiana statusu
    async updateStatus(req, res) {
        try {
            const ticketId = req.params.id;
            const { status } = req.body;

            const ticket = await Ticket.findById(ticketId);

            if (!ticket) {
                return res.status(404).send('Nie znaleziono zgłoszenia');
            }

            if (
                req.session.user.role === 'it' &&
                ticket.assigned_to !== req.session.user.id
            ) {
                return res.status(403).send('To zgłoszenie nie jest przypisane do Ciebie');
            }

            const allowedTransitions = {
                'Nowe': ['Oczekujące'],
                'Oczekujące': ['W trakcie'],
                'W trakcie': ['Zamknięte'],
                'Zamknięte': []
            };

            if (!allowedTransitions[ticket.status]?.includes(status)) {
                return res.status(400).send('Niedozwolona zmiana statusu');
            }

            await Ticket.updateStatus(ticketId, status);

            res.redirect(`/tickets/${ticketId}`);

        } catch (err) {
            console.error('Błąd zmiany statusu:', err);
            res.status(500).send('Błąd serwera');
        }
    },

    // Przypisanie zgłoszenia do IT
    async assign(req, res) {
        try {
            const ticketId = req.params.id;
            const user = req.session.user;
            let assignedTo = user.id;
            if (user.role === 'admin') {
                const employee = await User.findById(Number(req.body.assignedTo));
                if (employee?.role !== 'it') {
                    return res.status(400).send('Wybierz pracownika IT');
                }
                assignedTo = employee.id;
            }

            const ticket = await Ticket.findById(ticketId);

            if (!ticket) {
                return res.status(404).send('Nie znaleziono zgłoszenia');
            }

            if (ticket.assigned_to) {
                return res.status(400).send('Zgłoszenie jest już przypisane');
            }

            await Ticket.assign(ticketId, assignedTo);

            await Ticket.updateStatus(ticketId, 'Oczekujące');

            res.redirect(`/tickets/${ticketId}`);

        } catch (err) {
            console.error('Błąd przypisywania zgłoszenia:', err);
            res.status(500).send('Błąd serwera');
        }
    },

};

module.exports = ticketController;