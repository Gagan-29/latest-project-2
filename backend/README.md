# Hospital Backend (Express + MongoDB)

## Setup

1. Create a `.env` file in `backend/`:

```
PORT=4000
MONGO_URI=mongodb://localhost:27017/hospital
JWT_SECRET=change-me
```

2. Install + run:

```
npm install
npm run dev
```

## Notes
- Register endpoints create `profileRef` for **patient** and **doctor** roles.
- IDs used in most domain collections are **profile IDs** (`Patient._id`, `Doctor._id`).


