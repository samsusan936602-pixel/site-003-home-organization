# Organize Home Design System

Organize Home uses a warm editorial system for practical home organization. The interface should feel restrained, useful, ordered, and specific rather than decorative or aspirational.

## Foundations

- Display type: Space Grotesk, loaded with `next/font/google` as a CSS variable.
- Body type: Inter, loaded with `next/font/google` as a CSS variable.
- Primary action: terracotta `#9A5C45`; hover `#7D4633`.
- Supporting accent: muted sage `#5F765D`.
- Paper, surface, border, ink, semantic colors, radii, shadows, and motion tokens live in `app/globals.css`.
- Motion is progressive enhancement and respects `prefers-reduced-motion`.

## Components

CVA primitives live in `components/ui`; layout, product, cart, and animation components have separate directories. Product imagery keeps natural source photography prominent, while copy prioritizes dimensions, materials, fit, and traceable evidence.

## Responsive behavior

The system is checked at 375px, 768px, and 1440px. Horizontal rails are limited to intentional category and thumbnail scrollers; page-level horizontal overflow is not allowed.
