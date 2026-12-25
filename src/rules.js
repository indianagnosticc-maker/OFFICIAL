// firestore.rules ka JS roop. get(path) = current doc ya null.
const ADMIN = "i2mKbJUdnSSWTCVsIxIbg8Bg1q22";
const BOTS = ["__yuki_ai__", "__coco_ai__"];
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const changed = (a = {}, b = {}) => Object.keys({ ...a, ...b }).filter(k => !eq(a[k], b[k]));

async function canChat(id, me, get) {
  if (!id.startsWith("grp_")) return id.startsWith(me + "__") || id.endsWith("__" + me);
  return !!(await get("groups/" + id.slice(4)))?.members?.includes(me);
}

// op: get | list | create | update | delete
export async function allow(op, path, user, old, next, get) {
  const me = user.uid, admin = me === ADMIN, read = op === "get" || op === "list";
  const [col, id, sub, mid, extra] = path.split("/");
  if (extra) return false;
  if (!me) return op === "get" && col === "appSettings";
  if (col === "chats") {
    if (id === "updates_channel") return (!sub || sub === "messages") && (read || admin);
    if (!sub) {
      if (op === "list") return !!old?.users?.includes(me);
      if (!(await canChat(id, me, get))) return false;
      if (op === "get") return true;
      if (op === "delete") return !id.startsWith("grp_");
      const u = next.users;
      return u === undefined || (u.length === 2 && (id === u[0] + "__" + u[1] || id === u[1] + "__" + u[0]));
    }
    if (sub !== "messages" || !(await canChat(id, me, get))) return false;
    if (read || op === "delete") return true;
    const bot = BOTS.includes(next.by) && id.includes(next.by);
    if (op === "create") return next.by === me || bot;
    // apne message par reaction lagana mana (hatana allowed)
    if (old.by === me && next.reactions?.[me] && next.reactions[me] !== old.reactions?.[me]) return false;
    return next.by === old.by && (old.by === me || bot || changed(old, next).every(k => k === "seen" || (k === "reactions" && changed(old.reactions, next.reactions).every(u => u === me))));
  }
  if (sub) return false;
  if (col === "users") {
    if (read) return true;
    return id === me && (op !== "create" || user.provider === "google.com");
  }
  if (col === "usernames") {
    if (op === "get") return true;
    if (op === "list") return admin;
    if (op === "create") return next.uid === me;
    if (op === "update") return old.uid === me && next.uid === me;
    if (old.uid === me || admin) return true;
    if (old.group !== true) return false;
    const g = await get("groups/" + old.gid);
    return !g || g.ownerUid === me;
  }
  if (col === "groups") {
    if (read) return true;
    if (op === "create") return next.ownerUid === me && eq(next.members, [me]);
    if (op === "delete" || old.ownerUid === me) return old.ownerUid === me;
    if (!eq(changed(old, next), ["members"])) return false;
    const a = old.members, b = next.members;
    const join = b.length === a.length + 1 && b.includes(me) && a.every(x => b.includes(x));
    const leave = b.length === a.length - 1 && !b.includes(me) && b.every(x => a.includes(x));
    return join || leave;
  }
  if (col === "feedback") return admin || (op === "create" && next.uid === me);
  if (col === "appSettings") return read || admin;
  if (col === "userMeta") return admin || ((op === "create" || op === "update") && id === me);
  if (col === "bans") return admin || (read && id === me);
  return false;
}
