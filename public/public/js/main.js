// Pyta o potwierdzenie przed wysłaniem każdego formularza,
// który ma atrybut data-potwierdz="tekst pytania"
document.addEventListener('submit', function (e) {
  const pytanie = e.target.dataset.potwierdz;

  if (pytanie && !confirm(pytanie)) {
    e.preventDefault();
  }
});