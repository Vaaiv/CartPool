import { randomInt } from 'node:crypto'
import pool from '../db/pool.js'

// No I, O, 0 or 1, because they are easy to mix up when reading a code aloud.
const CODE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const CODE_LENGTH = 6
const MAX_CODE_TRIES = 5

function createInviteCode() {
  let code = ''
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += CODE_LETTERS[randomInt(CODE_LETTERS.length)]
  }
  return code
}

// Two groups almost never get the same code. If they do, we try another one.
async function insertGroup(client, name) {
  for (let i = 0; i < MAX_CODE_TRIES; i++) {
    const result = await client.query(
      `INSERT INTO groups (name, invite_code)
       VALUES ($1, $2)
       ON CONFLICT (invite_code) DO NOTHING
       RETURNING id, name`,
      [name, createInviteCode()],
    )
    if (result.rows.length > 0) {
      return result.rows[0]
    }
  }
  throw new Error('Could not find a free invite code')
}

// Makes the group and its owner in one transaction: either both are saved or
// neither is. Without it, a crash in between would leave a group with no owner.
export async function createGroup(name, userId) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const group = await insertGroup(client, name)
    await client.query(
      `INSERT INTO members (group_id, user_id, role) VALUES ($1, $2, 'owner')`,
      [group.id, userId],
    )
    await client.query('COMMIT')
    return group
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    // Give the connection back to the pool.
    client.release()
  }
}

// Returns the group, or null if no group has this code.
export async function joinGroup(inviteCode, userId) {
  const result = await pool.query(
    'SELECT id, name FROM groups WHERE invite_code = $1',
    [inviteCode],
  )
  const group = result.rows[0]
  if (!group) {
    return null
  }

  // Joining again changes nothing, so an owner stays the owner.
  await pool.query(
    `INSERT INTO members (group_id, user_id)
     VALUES ($1, $2)
     ON CONFLICT (group_id, user_id) DO NOTHING`,
    [group.id, userId],
  )
  return group
}

// All groups this user is in, newest first.
export async function findGroups(userId) {
  const result = await pool.query(
    `SELECT groups.id, groups.name, mine.role,
       (SELECT count(*)::int FROM members WHERE group_id = groups.id) AS "memberCount"
     FROM members AS mine
     JOIN groups ON groups.id = mine.group_id
     WHERE mine.user_id = $1
     ORDER BY mine.joined_at DESC, groups.id DESC`,
    [userId],
  )
  return result.rows
}

// Returns null if the group doesn't exist or this user is not in it.
export async function findGroup(groupId, userId) {
  const groupResult = await pool.query(
    `SELECT groups.id, groups.name, groups.invite_code AS "inviteCode"
     FROM groups
     JOIN members ON members.group_id = groups.id
     WHERE groups.id = $1 AND members.user_id = $2`,
    [groupId, userId],
  )
  const group = groupResult.rows[0]
  if (!group) {
    return null
  }

  const memberResult = await pool.query(
    `SELECT members.id, users.display_name AS "displayName", members.role
     FROM members
     JOIN users ON users.id = members.user_id
     WHERE members.group_id = $1
     ORDER BY members.joined_at, members.id`,
    [groupId],
  )
  return { ...group, members: memberResult.rows }
}
