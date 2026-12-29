-- The tables CartPool needs. Run this file once on an empty "cartpool" database.

-- One row for each group of roommates who share a cart.
CREATE TABLE groups (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 50),
  -- The code roommates type to join. UNIQUE means no two groups share a code.
  invite_code TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- One row for each person in a group.
CREATE TABLE members (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  -- ON DELETE CASCADE: deleting a group also deletes its members.
  group_id INTEGER NOT NULL REFERENCES groups (id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 50),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Two people in one group can't use the same name. "Sam" and "sam" count as the same.
CREATE UNIQUE INDEX members_group_name ON members (group_id, lower(name));

-- One row for each product a member added to the cart.
-- There is no group_id here because the member already tells us the group.
CREATE TABLE cart_items (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  member_id INTEGER NOT NULL REFERENCES members (id) ON DELETE CASCADE,
  walmart_id TEXT NOT NULL,
  -- Name, size and price are copied from Walmart at the moment the item is added.
  name TEXT NOT NULL,
  size TEXT NOT NULL DEFAULT '',
  -- Money is stored in whole cents, so $3.49 is 349.
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  added_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- Adding the same product again raises the quantity instead of making a new row.
  UNIQUE (member_id, walmart_id)
);
