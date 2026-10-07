// skrypt do dodania testowych użytkowników
//node database/seed.js

const bcrypt = require('bcrypt');
const User   = require('../models/User');

async function seed() {
  // lista użytkowników do dodania
  const users = [
    { name: 'Jan Kowalski', email: 'user@helpdesk.pl',  password: 'user123',  role: 'user'  },
    { name: 'Anna Nowak',   email: 'it@helpdesk.pl',    password: 'it123',    role: 'it'    },
    { name: 'Piotr Admin',  email: 'admin@helpdesk.pl', password: 'admin123', role: 'admin' },
  ];

  console.log('dodaję użytkowników testowych...\n');

  for (const u of users) {
    // hashujemy hasło przed wstawieniem do bazy (10 to tzw. salt rounds)
    const hash = await bcrypt.hash(u.password, 10);
    await User.create(u.name, u.email, hash, u.role);
    console.log(`✔ ${u.role} | ${u.email}  (hasło: ${u.password})`);
  }

  console.log('\ngotowe! możesz się teraz zalogować.');
  process.exit(0);
}

seed().catch((err) => {
  console.error('coś poszło nie tak:', err.message);
  process.exit(1);
});
