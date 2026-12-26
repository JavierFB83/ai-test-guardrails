Feature: Catalogue

  Background:
    Given the catalogue has its initial products
    And I open the catalogue

  @C1
  Scenario: C1 - An edited price is kept after reloading
    When I set the price of "Blue mug" to "15"
    And I save "Blue mug"
    Then I see the message "Saved"
    When I reload the page
    Then the price of "Blue mug" is "15"

  @C2
  Scenario: C2 - Editing one price does not change the others
    When I set the price of "Blue mug" to "15"
    And I save "Blue mug"
    Then I see the message "Saved"
    When I reload the page
    Then the price of "Red mug" is "9"
    And the price of "Desk lamp" is "35"

  @C3
  Scenario: C3 - A negative price is rejected
    When I set the price of "Blue mug" to "-5"
    And I save "Blue mug"
    Then I see the message "Price must be greater than 0"
    When I reload the page
    Then the price of "Blue mug" is "12"

  @C4
  Scenario: C4 - Search lists only the matching products
    When I search for "mug"
    Then the listed products are "Blue mug, Red mug"
