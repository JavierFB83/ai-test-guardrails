const product = (name: string) => cy.get(`[data-test=product][data-name="${name}"]`);

export const cataloguePage = {
  open: () => cy.visit('/'),
  price: (name: string) => product(name).find('[data-test=price]'),
  save: (name: string) => product(name).find('[data-test=save]'),
  search: () => cy.get('[data-test=search]'),
  message: () => cy.get('[data-test=message]'),
  rows: () => cy.get('[data-test=product]'),
};
