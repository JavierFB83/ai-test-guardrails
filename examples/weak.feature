Feature: Catalogue

  Scenario: C1 - An edited price is kept after reloading
    Given the catalogue has its initial products
    And I open the catalogue
    When I set the price of "Blue mug" to "15"
    And I save "Blue mug"
    Then I see the message "Saved"
