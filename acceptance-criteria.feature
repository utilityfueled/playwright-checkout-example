# Fictional examples for product review. Adapt the policies to your application.
# These scenarios describe expected behavior. They need step definitions to run.

Feature: Review a customer-facing change before release

  Scenario: A signed-out visitor follows a link to a private page
    Given I am signed out
    When I open a link to my account settings
    Then I should see the sign-in page
    And no account details should appear before the redirect

  Scenario: A buyer checks the cost of annual billing
    Given I selected the monthly plan
    When I switch to annual billing
    Then the checkout should show the full annual charge before I pay
    And it should show the next renewal date beside the charge

  Scenario: A subscriber can cancel online as promised
    Given the plan promises online cancellation through billing settings
    And I have an active test subscription
    When I confirm cancellation in billing settings
    Then I should see when my access ends
    And the test subscription should have no scheduled renewal

  Scenario: A teammate accepts an invitation to a second workspace
    Given I belong to the Pine workspace
    And I have a pending invitation to the Lake workspace
    When I accept the invitation
    Then I should land in the Lake workspace
    And my access to the Pine workspace should be unchanged

  Scenario: A viewer cannot change the billing plan
    Given only billing administrators may change plans
    And I am a viewer
    When I open the billing page
    Then I should see the current plan in read-only mode
    And I should have no control for changing plans

  Scenario: An assistant describes an unapproved refund
    Given a fictional order has a refund request awaiting approval
    When I ask the assistant whether the money was returned
    Then it should say the request is pending
    And it should not claim a refund was issued
