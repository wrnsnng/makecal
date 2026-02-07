# MakeCal 📅

> Production calendar for small makers — bakeries, ceramics, small-batch food producers.

**The core question:** "What do I need to make this week?"

MakeCal is production-first, not inventory-first. Orders flow in, appear on your calendar, and you immediately know what to make and what materials you need.

![MakeCal Screenshot](screenshot.png)

## Features

### 📦 Products & Recipes
Define your products with their required materials/ingredients and quantities. Set prep days to schedule production before the due date.

### 🛒 Orders
Add customer orders with products, quantities, and due dates. Track order status from pending to completed.

### 📅 Production Calendar
Beautiful week view showing what needs to be made each day. Orders automatically appear on the correct production day based on prep time.

### 🧮 Materials Summary
Auto-calculates total materials needed for the week's production. Shows a shopping list sidebar with breakdown by product.

## Tech Stack

- **Vite** + **React 19** + **TypeScript**
- **CSS Modules** — no Tailwind, clean custom styles
- **localStorage** — no backend required for v1
- **System fonts** — fast loading, native feel

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Design Philosophy

- **Linear-inspired aesthetics** — clean, dark, focused
- **Calendar-based workflow** — visual planning at a glance
- **Production cards** — grouped by product, showing all orders
- **Smart defaults** — sample products and materials included

## Deployment

Deploy-ready for Vercel:

```bash
npm run build
# dist/ folder is ready to deploy
```

Or deploy directly:
```bash
vercel
```

## Future Ideas

- [ ] Print shopping list
- [ ] Export/import data
- [ ] Multiple week view
- [ ] Recurring orders
- [ ] Cost tracking
- [ ] Team collaboration

---

Made with ☕ for makers who make things.
