Baluster Spacing Calculator
===========================

A simple UI for calculating how many balusters you need and how to space them evenly — including the gaps between the outer balusters and the posts.

How it works
------------

Given:

- Section length (in)
- Baluster width (in)
- Minimum acceptable gap (in)
- Maximum acceptable gap (in)

It finds all integer baluster counts `n` such that the even gap

```
gap = (sectionLength − n × balusterWidth) ÷ (n + 1)
```

falls within your specified range, and highlights a recommended option (closest to the midpoint of the gap range).
