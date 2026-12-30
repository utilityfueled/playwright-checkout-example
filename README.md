# Playwright visual regression testing for checkout

Both versions charge **$120.00** a year. One promises online cancellation. The other sends buyers to support. This example shows how a passing price check can miss a change a customer cares about.

| Before | After |
| --- | --- |
| ![Annual checkout showing online cancellation](docs/before.png) | ![Annual checkout directing buyers to support](docs/after.png) |
| Cancel anytime from billing settings. | Contact support to review cancellation eligibility before renewal. |

## Run the example

Use Node.js 22 or later with npm. After installation, the tests run offline in Chromium against two versions of one fictional checkout. No server, account, payment information or API key is needed.

```sh
git clone https://github.com/utilityfueled/playwright-checkout-example.git
cd playwright-checkout-example
npm ci
npx playwright install chromium
npm test
```

On Linux, use `npx playwright install --with-deps chromium` if the system libraries are missing.

To try the checkout yourself, open [checkout.html](checkout.html) locally and choose **Annual**. Append `?version=after` to the file URL and choose **Annual** again. **Review order** opens a summary. No purchase or cancellation happens.

## Read the evidence

[The tests](tests/checkout.spec.js) compare both versions in the same browser run, with matching viewport, locale and plan.

1. Playwright checks the annual total and renewal date on both pages.
2. It captures both screens, reads the cancellation text and uses [pixelmatch](https://github.com/mapbox/pixelmatch) to highlight changes in red. Then it hides the terms on a second pair of screenshots to check for unrelated changes.
3. At 320 pixels wide, it checks that the terms fit and appear again when the buyer reviews the order.

**Three passing tests mean the demo caught the intended change.** To see the price assertion fail, change the annual total in `checkout.html` and run the tests again. In your own app, assert the approved wording and test cancellation through to the subscription record.

![Visual diff with changed pixels in the cancellation text highlighted in red](docs/diff.png)

The images above are sample output. Open the `evidence/` folder after a run for your own `before.png`, `after.png`, `diff.png` and `review.json`. The JSON includes both totals, both messages, the screenshot dimensions and the changed pixel count. Fonts and operating systems affect the count. Use the screenshots to judge the change.

The [Playwright guide for GitHub Actions](https://releasenotary.com/blog/playwright-visual-regression-github-actions) walks through the diff and shows how to check the cancellation wording in your own app.

## Run on GitHub Actions

The [workflow](.github/workflows/visual-check.yml) runs on pull requests, pushes to main and manual dispatch. Open a [Checkout visual review run](https://github.com/utilityfueled/playwright-checkout-example/actions/workflows/visual-check.yml) to see the checks. Signed-in GitHub users can download **checkout-evidence** under **Artifacts** for seven days. The [before](docs/before.png), [after](docs/after.png) and [diff](docs/diff.png) images are also available here without an account. Use only fictional or redacted data in public artifacts.

## Bring the question to review

> Annual billing still costs $120. The proposed checkout asks buyers to contact support. Can Product confirm whether online cancellation is still available? We checked the wording. We still need to test a cancellation and verify that renewal stops.

- [Copy the GitHub PR template](.github/pull_request_template.md) into your repository’s `.github/` directory. If you already use a template, add only the sections you need. See the [completed checkout review](https://releasenotary.com/blog/github-pr-preview-checklist#checkout).
- [Use six acceptance criteria](acceptance-criteria.feature) in tickets or pull requests. Compare the [evidence and reviewer decisions](https://releasenotary.com/use-cases) for each example. To run them in Cucumber, add step definitions.
- [See how to review a similar cancellation change in a Product Changes report](https://releasenotary.com/product-behavior-proof).
