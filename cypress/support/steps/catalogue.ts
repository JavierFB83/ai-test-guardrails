import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';
import { cataloguePage } from '../cataloguePage';

Given('the catalogue has its initial products', () => {
  cy.request('POST', '/api/reset');
});

Given('I open the catalogue', () => {
  cataloguePage.open();
});

When('I set the price of {string} to {string}', (name: string, price: string) => {
  cataloguePage.price(name).clear();
  cataloguePage.price(name).type(price);
});

When('I save {string}', (name: string) => {
  cataloguePage.save(name).click();
});

When('I reload the page', () => {
  cy.reload();
});

When('I search for {string}', (text: string) => {
  cataloguePage.search().type(text);
});

Then('I see the message {string}', (text: string) => {
  cataloguePage.message().should('have.text', text);
});

Then('the price of {string} is {string}', (name: string, price: string) => {
  cataloguePage.price(name).should('have.value', price);
});

Then('the listed products are {string}', (names: string) => {
  cataloguePage.rows().should(($rows) => {
    const listed = $rows.toArray().map((row) => row.dataset.name);
    expect(listed).to.deep.equal(names.split(', '));
  });
});
