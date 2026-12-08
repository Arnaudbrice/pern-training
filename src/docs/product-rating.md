# Product Rating Strategy – BE-015

## Architecture Decision

Product ratings are calculated dynamically from the Reviews table.

## Business Rules

- Individual ratings must be integers between 1 and 5.
- Each user can review a product only once.
- `averageRating` is calculated using `ROUND(AVG(rating), 2)`.
- `reviewCount` is calculated using `COUNT(reviews.id)`.
- Products without reviews return `averageRating: null` and `reviewCount: 0`.

## Data Consistency

The Reviews table remains the single source of truth. No redundant averageRating or reviewCount columns are stored in the Products table.

## API Contract

- `averageRating`: `number | null`
- `reviewCount`: `number`

Database aggregation results are converted to the corresponding API types while preserving null values.

## Performance

Dynamic aggregation is preferred initially. Stored aggregates may be considered later if performance measurements demonstrate a need for optimization.
