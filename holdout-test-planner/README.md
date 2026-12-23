# Holdout Test Planner for CRM Marketers

Shows what your emails, SMS or push messages really add. You leave a random group of people out, send to everyone else, and compare how many in each group buy.

Sending tools often credit a message with every purchase that follows an open or a click, including purchases that would have happened anyway. A holdout test separates the two.

## Use it

Download `holdout-test-planner.html` and open it in your browser. It works in English and French. Your numbers stay in the page: it makes no network requests.

**Plan a test.** Enter your audience (or how many people enter a flow each week), the conversion rate you expect without the message, and the smallest lift worth finding. You get:

- how many people you need, and how many to hold out
- the smallest lift your audience can reliably show, or how many weeks a flow must run
- roughly how many orders the holdout could cost you
- a comparison of holdout sizes

**Read a result.** Enter the totals for both groups. You get the difference, a plausible range for the conversions the message caused, and a warning if the groups are too small or not split as planned. You can also compare this with the number your sending tool reports.

## Example, with invented numbers

You have 50,000 people, a 2% conversion rate without the message, and you want to find a 10% lift with a 10% holdout. You would need 454,760 people. With your 50,000, the smallest lift you can reliably find is about 32%.

## How it calculates

- **Size:** two-sided z-test for two proportions with groups of unequal size, without continuity correction.
- **Range:** Newcombe's score interval for the difference between two proportions.
- **Split check:** warns when the holdout differs from the planned share by more than chance would explain (p < 0.001).

The tests check the size formula, a published Newcombe example, and thousands of simulated tests: a test of the planned size finds a real lift about 80% of the time, and one with no effect gives a false alarm about 5% of the time.

## Limits

- It counts people who converted, not revenue per person.
- It assumes a random split, one result per person and an end date fixed in advance. Checking every day and stopping at a good result gives false wins.
- For flows it assumes a steady number of new people each week.
- It measures one message or flow. It does not show how several programmes affect each other.
- It is a learning project. Ask an analyst to check the plan before a costly decision.

## Develop

Needs Node 22 or later and no packages.

```
npm test
npm run build
```

MIT licence.
