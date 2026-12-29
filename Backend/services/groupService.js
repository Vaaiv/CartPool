import { randomInt } from 'node:crypto'
import pool from '../db/pool.js'

// No I, O, 0 or 1, because they are easy to mix up when reading a code aloud.
const CODE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const CODE_LENGTH = 6
const MAX_CODE_TRIES = 5
export const MAX_MEMBERS = 4

function createInviteCode() {
  let code = ''
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += CODE_LETTERS[randomInt(CODE_LETTERS.length)]
  }
  return code
}

// Two groups almost never get the same code. If they do, we try another one.
async function insertGroup(client, name, storeId) {
  for (let i = 0; i < MAX_CODE_TRIES; i++) {
    const result = await client.query(
      `INSERT INTO groups (name, store_id, invite_code)
       VALUES ($1, $2, $3)
       ON CONFLICT (invite_code) DO NOTHING
       RETURNING id, name`,
      [name, storeId, createInviteCode()],
    )
    if (result.rows.length > 0) {
      return result.rows[0]
    }
  }
  throw new Error('Could not find a free invite code')
}

// Makes the group and its owner in one transaction: either both are saved or
// neither is. Without it, a crash in between would leave a group with no owner.
export async function createGroup(name, storeId, userId) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const group = await insertGroup(client, name, storeId)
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

// Returns { group, isFull }. group is null if no group has this code.
export async function joinGroup(inviteCode, userId) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    // FOR UPDATE locks this group until COMMIT, so people who join at the same
    // moment go one by one. Otherwise two could both take the last place.
    const groupResult = await client.query(
      'SELECT id, name FROM groups WHERE invite_code = $1 FOR UPDATE',
      [inviteCode],
    )
    const group = groupResult.rows[0] ?? null
    let isFull = false

    if (group) {
      const memberResult = await client.query(
        'SELECT user_id FROM members WHERE group_id = $1',
        [group.id],
      )
      const members = memberResult.rows
      const isMember = members.some((member) => member.user_id === userId)

      // Joining again changes nothing, even when the group is full.
      if (!isMember && members.length >= MAX_MEMBERS) {
        isFull = true
      } else if (!isMember) {
        await client.query('INSERT INTO members (group_id, user_id) VALUES ($1, $2)', [
          group.id,
          userId,
        ])
      }
    }

    await client.query('COMMIT')
    return { group, isFull }
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

// Returns null if the group doesn't exist or this user is not in it.
export async function findStoreId(groupId, userId) {
  const result = await pool.query(
    `SELECT groups.store_id AS "storeId"
     FROM groups
     JOIN members ON members.group_id = groups.id
     WHERE groups.id = $1 AND members.user_id = $2`,
    [groupId, userId],
  )
  return result.rows[0]?.storeId ?? null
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
    `SELECT groups.id, groups.name, groups.invite_code AS "inviteCode",
       groups.store_id AS "storeId"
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
  return { ...group, maxMembers: MAX_MEMBERS, members: memberResult.rows }
}
