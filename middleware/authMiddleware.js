// middleware sprawdzający czy użytkownik jest zalogowany i czy ma odpowiednią rolę

const authMiddleware = {

  isLoggedIn(req, res, next) {
    if (req.session && req.session.user) return next();
    res.redirect('/auth/login');
  },

  // role są ułożone od najniższej do najwyższej
  // wyższy index w tablicy = więcej uprawnień
  hasRole(requiredRole) {
    const ROLES = ['user', 'it', 'admin'];

    return (req, res, next) => {
      if (!req.session || !req.session.user) return res.redirect('/auth/login');

      const userLevel     = ROLES.indexOf(req.session.user.role);
      const requiredLevel = ROLES.indexOf(requiredRole);

      if (userLevel >= requiredLevel) return next();

      res.status(403).render('error', {
        message: `Nie masz dostępu. Potrzebna rola: ${requiredRole}.`,
      });
    };
  },
};

module.exports = authMiddleware;

