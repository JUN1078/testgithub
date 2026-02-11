const nowIso = () => new Date().toISOString();

export const db = {
  users: [
    {
      id: "demo-user",
      email: "demo@fuelai.app",
      name: "Demo Athlete",
      mode: "maintenance",
      weightKg: 70
    }
  ],
  foodLogs: [],
  inbodyRecords: [],
  corosRecords: [],
  dailySnapshots: []
};

export function upsertInbody(userId, payload) {
  const record = {
    id: `inbody-${Date.now()}`,
    userId,
    createdAt: nowIso(),
    ...payload
  };
  db.inbodyRecords.push(record);
  return record;
}

export function addFoodLog(userId, payload) {
  const record = {
    id: `food-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    userId,
    createdAt: nowIso(),
    ...payload
  };
  db.foodLogs.push(record);
  return record;
}

export function addCorosRecord(userId, payload) {
  const record = {
    id: `coros-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    userId,
    createdAt: nowIso(),
    ...payload
  };
  db.corosRecords.push(record);
  return record;
}

export function getUser(userId) {
  return db.users.find((u) => u.id === userId) || null;
}

export function getLatestInbody(userId) {
  const records = db.inbodyRecords.filter((r) => r.userId === userId);
  return records[records.length - 1] || null;
}

export function getFoodLogsForDate(userId, dateStr) {
  return db.foodLogs.filter((r) => r.userId === userId && r.createdAt.startsWith(dateStr));
}

export function getCorosForDate(userId, dateStr) {
  return db.corosRecords.filter((r) => r.userId === userId && r.createdAt.startsWith(dateStr));
}

export function getLastDaysCoros(userId, days) {
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  return db.corosRecords.filter((r) => r.userId === userId && Date.parse(r.createdAt) >= cutoff);
}

