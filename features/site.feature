Feature: Cinderpath website
  As someone responsible for an AI feature
  I want to see what Cinderpath offers and how to get in touch
  So that I can decide whether to start a conversation

  # Tests: tests/site.spec.ts

  Scenario: The home page leads with AI implementation, backed by quality
    When a visitor opens the home page
    Then the headline is about AI features that can be trusted
    And what Cinderpath can build comes before the example of testing an answer
    And the services are "AI Implementation" then "AI Quality Implementation"

  Scenario: A visitor checks an AI answer against its source
    When a visitor opens the home page
    Then the example is labeled as made up
    And the first sentence of the answer is open and marked as contradicted by the policy
    When the visitor selects another sentence
    Then its verdict and matching policy passage are shown
    And the previous verdict is closed

  Scenario: The example works without JavaScript
    Given JavaScript is off
    When a visitor opens the home page
    Then every verdict is visible

  Scenario: A visitor can get in touch
    When a visitor opens the home page
    Then an email link to "dan@cinderpath.ai" is available
    And the address is readable without opening a mail client
    And a phone link to "(262) 278-0559" is available

  Scenario: Links stay within the site, email and LinkedIn
    When a visitor opens any page
    Then every link goes to a page on this site, "dan@cinderpath.ai", the listed phone number, or the Cinderpath LinkedIn page
    And the footer names Cinderpath AI

  Scenario: The site is accessible and private
    When a visitor opens any page on a phone or a desktop
    Then it has no WCAG A or AA violations
    And it does not scroll sideways
    And it loads nothing from another host
