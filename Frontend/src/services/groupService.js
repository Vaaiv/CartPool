import { getJson, postJson } from './api.js'

// The website says "cart", but the server calls it a group:
// the people who share one cart.

export async function getGroups() {
  const result = await getJson('/api/groups')
  return result.groups
}

export async function getGroup(groupId) {
  const result = await getJson('/api/groups/' + encodeURIComponent(groupId))
  return result.group
}

export async function createGroup(name, storeId) {
  const result = await postJson('/api/groups', { name, storeId })
  return result.group
}

export async function joinGroup(inviteCode) {
  const result = await postJson('/api/groups/join', { inviteCode })
  return result.group
}
