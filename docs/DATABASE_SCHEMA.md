# Database schema

## Collections

### users

`name`, unique lowercase `email`, `passwordHash`, `role` (`tenant|owner|admin`), `avatarUrl`, `isActive`, `refreshTokenHash`, timestamps.

### tenantprofiles

One-to-one with a tenant through unique `tenant`. Stores `bio`, budget range, preferred locations, move-in date, room types, lifestyle preferences, occupation, and optional age.

### listings

Many-to-one with owner through `owner`. Stores title, description, structured address, coordinates, rent, deposit, room type, furnishing, amenities, rules, availability date, images, capacity, and moderation status.

### compatibilityscores

Unique compound key `(tenant, listing)`. Stores the normalized score, component breakdown, explanation, algorithm (`gemini|rules`), and the source profile/listing update timestamps used to detect stale scores.

### interestrequests

Unique compound key `(tenant, listing)`. References `owner`, stores status (`pending|accepted|rejected|withdrawn`), tenant message, and decision time.

### messages

Many-to-one with an accepted interest request through `request`. References `sender` and `receiver`; stores trimmed text, read state, and timestamps. Indexed by `(request, createdAt)`.

### notifications

Many-to-one with a user through `recipient`. Stores type, title, body, optional link, read state, and timestamps. Indexed by `(recipient, isRead, createdAt)`.

Deleting a listing cascades its scores and pending request records in the listing service. User deactivation is preferred to destructive deletion so audit relationships remain intact.
