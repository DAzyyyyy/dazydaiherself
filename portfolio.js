const demo = document.querySelector('#demo');
const expenses = document.querySelector('#expenses');
const transfers = document.querySelector('#transfers');
const names = ['Alex', 'Sam', 'Jo'];
const dollar = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD'});

function calculateTransfers() {
  const balances = [0, 0, 0];
  Array.from(expenses.querySelectorAll('input')).forEach((input, payer) => {
    const amount = Math.round(input.valueAsNumber * 100);
    const each = Math.floor(amount / names.length);
    balances[payer] += amount;
    names.forEach((_, person) => {
      balances[person] -= each + Number(person < amount % names.length);
    });
  });
  const messages = [];
  while (balances.some(balance => balance < 0)) {
    const debtor = balances.indexOf(Math.min(...balances));
    const creditor = balances.indexOf(Math.max(...balances));
    const payment = Math.min(-balances[debtor], balances[creditor]);
    balances[debtor] += payment;
    balances[creditor] -= payment;
    messages.push(`${names[debtor]} pays ${names[creditor]} ${dollar.format(payment / 100)}.`);
  }
  transfers.replaceChildren(...(messages.length ? messages : ['Everyone is settled up.']).map(message => {
    const item = document.createElement('li');
    item.textContent = message;
    return item;
  }));
}

document.querySelector('#open-demo').addEventListener('click', () => {
  calculateTransfers();
  demo.showModal();
});
expenses.addEventListener('submit', event => {
  event.preventDefault();
  calculateTransfers();
});
