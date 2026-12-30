-- The tables CartPool needs. Run this file once on an empty "cartpool" database.

-- One row for each person with an account.
CREATE TABLE users (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  display_name TEXT NOT NULL CHECK (length(trim(display_name)) BETWEEN 1 AND 50),
  email TEXT NOT NULL,
  -- Never the real password, only a scrambled version that can't be turned back.
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- One account per email. "Sam@x.com" and "sam@x.com" count as the same.
CREATE UNIQUE INDEX users_email ON users (lower(email));

-- One row for each browser that is logged in. Logging out deletes the row.
CREATE TABLE sessions (
  -- A hash of the random token in the browser's cookie. If this table ever
  -- leaked, the hashes could not be used to log in.
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL
);

-- Makes it quick to find all sessions of one user.
CREATE INDEX sessions_user_id ON sessions (user_id);

-- One row for each group of roommates who share a cart.
CREATE TABLE groups (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 50),
  -- The code roommates type to join. UNIQUE means no two groups share a code.
  invite_code TEXT NOT NULL UNIQUE,
  -- The Walmart store this cart orders from. Prices and stock differ by store.
  store_id TEXT NOT NULL CHECK (store_id ~ '^[0-9]{1,5}$'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Links a user to a group. One user can be in many groups, and one group has many users.
CREATE TABLE members (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  -- ON DELETE CASCADE: deleting a group also deletes its members.
  group_id INTEGER NOT NULL REFERENCES groups (id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  -- What this person is allowed to do in the group.
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'member')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- Nobody can join the same group twice.
  UNIQUE (group_id, user_id)
);

-- Makes it quick to find all groups of one user.
CREATE INDEX members_user_id ON members (user_id);

-- A group can't have two owners.
CREATE UNIQUE INDEX members_one_owner ON members (group_id) WHERE role = 'owner';

-- One row for each order that someone starts in a group.
CREATE TABLE orders (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  group_id INTEGER NOT NULL REFERENCES groups (id) ON DELETE CASCADE,
  started_by INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 50),
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- Empty (NULL) until the starter sends the items to Walmart to check them.
  -- Cancelling empties it again, so a finished order with sent_at was really ordered.
  sent_at TIMESTAMPTZ,
  -- Until when people can add something instead of a missing item.
  deadline_at TIMESTAMPTZ,
  -- Empty (NULL) while the order is still open. Ordering or cancelling fills it in.
  finished_at TIMESTAMPTZ,
  -- From the Walmart receipt. Empty (NULL) until the starter saves it on the bill.
  -- 0 means there was no tax.
  tax_cents INTEGER CHECK (tax_cents BETWEEN 0 AND 999999)
);

-- A group can have many finished orders, but only one open order.
CREATE UNIQUE INDEX orders_one_open ON orders (group_id) WHERE finished_at IS NULL;

-- One row for each product that a user added to an order.
-- There is no group_id here because the order already tells us the group.
CREATE TABLE cart_items (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  walmart_id TEXT NOT NULL,
  -- Name, size and price are copied from Walmart at the moment the item is added.
  name TEXT NOT NULL,
  size TEXT NOT NULL DEFAULT '',
  -- Money is stored in whole cents, so $3.49 is 349.
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  added_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- How many of these were already sent to Walmart. The rest is new.
  sent_quantity INTEGER NOT NULL DEFAULT 0 CHECK (sent_quantity >= 0),
  -- Filled in when the starter could not find this item in their Walmart cart.
  missing_at TIMESTAMPTZ,
  -- What this row really cost on the receipt, for all of them together.
  -- Empty (NULL) means the price did not change.
  final_cents INTEGER CHECK (final_cents BETWEEN 0 AND 999999),
  -- Adding the same product again raises the quantity instead of making a new row.
  UNIQUE (order_id, user_id, walmart_id)
);

-- Tells one user about something that happened in an order.
CREATE TABLE notifications (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  order_id INTEGER NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  kind TEXT NOT NULL DEFAULT 'started'
    CHECK (kind IN (
      'started', 'cancelled', 'missing', 'more_time', 'time_added', 'not_received', 'all_done'
    )),
  -- Who asked for more time, and which item is missing. Empty for the other kinds.
  from_user_id INTEGER REFERENCES users (id) ON DELETE CASCADE,
  cart_item_id INTEGER REFERENCES cart_items (id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- Empty (NULL) until the user has seen it.
  read_at TIMESTAMPTZ
);

-- Makes it quick to find the newest notifications of one user.
CREATE INDEX notifications_user_id ON notifications (user_id, id);

-- People who asked for more time to replace a missing item.
CREATE TABLE time_requests (
  order_id INTEGER NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  -- One open request per person, so nobody can flood the starter.
  PRIMARY KEY (order_id, user_id)
);

-- People who pressed "I'm done adding". Adding another item removes the row.
-- Someone in here without any items said "Nothing for me, thanks".
CREATE TABLE done_adding (
  order_id INTEGER NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  PRIMARY KEY (order_id, user_id)
);
