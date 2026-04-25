# Design Brief — Instagram Clone Social Platform

## Purpose & Tone
Mobile-first social platform for visual discovery and personal connection. Clean, modern aesthetic with warm, energetic accents. Photo-centric design philosophy prioritizes imagery and user interaction.

## Color Palette
| Token | Light | Dark | Purpose |
|-------|-------|------|---------|
| Primary | oklch(0.52 0.21 342) | oklch(0.68 0.22 342) | Actions, likes, interactive elements (vibrant magenta) |
| Background | oklch(0.99 0 0) | oklch(0.13 0 0) | Page background, infinite scroll |
| Card | oklch(0.97 0 0) | oklch(0.17 0 0) | Post containers, profile cards |
| Border | oklch(0.92 0 0) | oklch(0.25 0 0) | Subtle divisions between cards |
| Muted | oklch(0.93 0 0) | oklch(0.22 0 0) | Secondary metadata, timestamps |
| Foreground | oklch(0.12 0 0) | oklch(0.93 0 0) | Body text, primary copy |

## Typography
| Font | Usage | Notes |
|------|-------|-------|
| Space Grotesk | Display, headers, UI labels | Geometric sans-serif, warm personality, strong hierarchy |
| DM Sans | Body, post metadata, comments | Clean, modern, highly legible on mobile (14-16px) |
| Monospace | Timestamps, @mentions | System monospace for technical consistency |

## Elevation & Depth
- **Header/Navigation**: Minimal shadow (`shadow-xs`), card background with `border-b`
- **Post Cards**: Subtle `shadow-sm` on hover, `bg-card` with `border` separator
- **Profile Headers**: Accent-colored background gradient, avatar ring effect
- **Bottom Tab Nav**: Fixed sticky positioning, `border-t`, elevated on scroll

## Structural Zones
| Zone | Background | Treatment |
|------|-----------|-----------|
| Header/App Bar | `bg-card` | Minimal border-bottom divider, sticky top |
| Feed Content | `bg-background` | Stacked cards with vertical spacing (gap-3) |
| Post Card | `bg-card` | Border-radius 12px, border-bottom subtle separator |
| Profile Header | Accent gradient | Dark overlay on image with text contrast |
| Bottom Tab Nav | `bg-card` | Fixed bottom, border-top, safe-area padding |
| Empty States | `bg-muted/20` | Centered, muted foreground text |

## Component Patterns
- **Post Card**: Image container, metadata header (avatar + name + timestamp), action row (like + comment + share), comment preview
- **Like Button**: Heart icon, magenta fill on active, spring animation on click (scale 0.8→1.15→1)
- **Avatar**: Circle, 8px border-radius, optional story-ring (accent color, 2px stroke)
- **Input Fields**: `bg-input`, `border-border`, focus-ring with accent color
- **Buttons**: Primary = magenta fill, Secondary = muted background, Destructive = red

## Spacing & Rhythm
- Gap between posts: `gap-3` (12px)
- Card padding: `p-4` (16px)
- Header/nav padding: `p-3` (12px)
- Icon size: 24px (mobile), 28px (desktop hover)
- Text size: 14px (metadata), 16px (body), 20px (headers)

## Motion & Interaction
- **Default Transition**: `transition-smooth` (0.3s cubic-bezier(0.4, 0, 0.2, 1))
- **Like Animation**: `like-animation` (0.6s elastic bounce: scale 0.8→1.15→1)
- **Modal/Sheet**: Slide from bottom `slide-in-from-bottom` (0.3s ease-out)
- **Fade Transitions**: `fade-in` (0.2s ease-in) for async content
- **Notification Badge**: `notification-pulse` (2s subtle opacity pulse for unread indicator)
- **Carousel Scroll**: Smooth horizontal scroll with left/right gradient overlays for scroll-hint affordance

## Differentiation
**Signature Detail**: Heart-shaped like button with magenta fill and spring animation on click, paired with post metadata stacking (image → metadata header → action row). Story-ring avatars signal recent activity. Fast, snappy feedback on all interactive elements—no delay between click and visual response.

## Dark Mode
Inverted lightness values maintain contrast and hierarchy. Primary accent brightens slightly (L: 0.52→0.68) to preserve saturation. Card backgrounds lighten from near-black to maintain visual separation. All text contrast ratios remain AA+.

## Constraints
- Mobile-first breakpoints: `sm` (640px), `md` (768px), `lg` (1024px)
- No full-page gradients or decorative blur orbs
- All interactive elements have focus-ring with accent color
- Radius scale: 0 (none), 8px (small), 12px (default lg), 20px (full)
- Maximum 3 actions per card (like, comment, share)

## New Features (Stories, Notifications, Trending, Vine Carousel)

### Stories Carousel
- Horizontal scroll container at feed top, fixed height (80px), snaps to avatar
- Avatar circles (48px) with 2px accent-color story-ring indicator
- Story-viewed state: muted-foreground color ring instead of accent
- Scroll-hint gradients at edges fade card background in smoothly
- Tap to expand story viewer overlay (full-screen, video/image modal)

### Notification Badge & Bell Icon
- Bell icon (24px) in header, uses accent color
- Badge: small red destructive background, white foreground, right-top position (8px offset)
- Badge pulses (`notification-pulse`) when unread count > 0
- Tap opens notification panel (sheet from right, list of likes + new followers)

### Trending Explore Page
- Feed layout extended with trending algorithm emphasis
- "Trending" badge: small pill, accent background, displayed top-right on post card
- View count: secondary metadata below like/comment counts
- Sort by engagement score (likes + comments + shares, weighted 1:1:2)

### Vine Meme Carousel
- Inline on explore page during feed scroll (per user instruction)
- Horizontal scroll carousel: 6–8 video tiles (160×160px mobile, 200×200px tablet)
- Video tile: `.video-card` with muted/80 background, play-button overlay
- Play overlay: centered play icon (32px), appears on hover/tap, semi-transparent black backdrop
- Smooth carousel scroll, scroll-hint gradients at edges
- Tap tile → opens video player modal (full-screen, looping, sound toggle)
