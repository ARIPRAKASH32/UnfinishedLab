# Half-Finished Projects Museum

Users post unfinished projects, ideas and drawings with the reason they stopped.
Others can continue or remix them. The original creator always gets credit.

## Stack (strict)
HTML, CSS, Bootstrap 5, vanilla JS, Python Flask, SQLite. No React, no Tailwind.
Folders: frontend/ and backend/. Flask serves both on http://127.0.0.1:5000.

## Design
Navy #14213D, cream #FFF6E9, coral #FF6B5E, white #FFFFFF.
Fraunces (headings), Plus Jakarta Sans (body), Caveat (small notes).

## Data shapes
User: {id, name, username, avatarUrl, bio}
Project: {id, title, description, category: code|idea|drawing|other,
 reason: no_time|got_stuck|lost_interest|no_money|no_team|other,
 reasonStory, progress 0-100, images[], link, tags[], creator: User,
 parentId, rootId, originalCreator: User, remixType: null|continue|remix,
 likeCount, remixCount, commentCount, likedByMe, isDeleted, createdAt}
Comment: {id, text, author: User, createdAt}

## API contract (do not rename)
POST /api/auth/register {name, username, email, password}
POST /api/auth/login {email, password} -> {token, user}
GET /api/auth/me
GET /api/projects?search=&category=&reason=&sort=new|popular&page=1&limit=12
  -> {items, page, totalPages, total}
POST /api/projects (multipart)
GET|PUT|DELETE /api/projects/:id
POST /api/projects/:id/remix (multipart, includes remixType)
GET /api/projects/:id/lineage
POST /api/projects/:id/like -> {liked, likeCount}
GET|POST /api/projects/:id/comments
DELETE /api/comments/:id
GET /api/users/:username
PUT /api/users/me
Success: {"success": true, "data": ...}
Error: {"success": false, "error": {"code", "message", "fields"}}
Auth header: Authorization: Bearer <token>

## Rules
- Server sets credit; it can never be edited or removed.
- A remix of a remix shows the original creator and the direct parent.
- Delete is a soft delete. Only the owner can edit or delete.
- Posting requires ticking permission to remix with credit.
- Images: jpg/png/webp, max 5 MB each, max 4.
